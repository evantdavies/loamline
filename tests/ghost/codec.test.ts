import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES } from '../../src/data/bikes';
import { isZoneId } from '../../src/data/zones';
import {
  canCompress,
  crc32,
  decodeRun,
  encodeRun,
  fromBase64Url,
  packRun,
  sanitizeName,
  SHARE_FORMAT_VERSION,
  SharedRun,
  toBase64Url,
  unpackRun,
} from '../../src/share/codec';
import { isSampleArray, resampleFrames, STRIDE } from '../../src/share/frames';
import { dailyZoneId } from '../../src/world/TrailGen';
import { rideTrail, SimRun } from './sim';

// ---- helpers -------------------------------------------------------------------------------------

let seed = 0x1234567;
function rnd(): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const ri = (n: number): number => Math.floor(rnd() * n);

const NOW = Date.UTC(2026, 11, 3);

function runFrom(sim: SimRun, overrides: Partial<SharedRun> = {}): SharedRun {
  return {
    zoneId: sim.zoneId,
    sig: sim.world.trail.signature(),
    time: Math.round(sim.time * 100) / 100,
    score: 12345,
    name: 'Mia',
    bikeId: 'enduro_170',
    upgrades: { fork: 2, shock: 3, tires: 1, brakes: 2 },
    livery: { primaryColor: '#c2452d', accentColor: '#f4f1ea', forkColor: '#1b1d21', rimColor: '#1b1d21', pattern: 'racing' },
    date: Date.UTC(2026, 10, 20),
    hz: 10,
    f: resampleFrames(sim.frames, 10, sim.time),
    ...overrides,
  };
}

/** Independent check that a decoded run is sane, whatever went into the decoder. */
function assertSane(run: SharedRun): void {
  assert.ok(isZoneId(run.zoneId), 'zone');
  assert.match(run.sig, /^([0-9a-z]{1,7})?$/, 'signature');
  assert.ok(Number.isFinite(run.time) && run.time >= 1 && run.time <= 3600, 'time');
  assert.ok(Number.isFinite(run.score) && run.score >= 0 && run.score <= 1e8, 'score');
  assert.equal(run.name, sanitizeName(run.name), 'name is clean');
  assert.ok(run.name.length > 0 && Array.from(run.name).length <= 16, 'name length');
  assert.ok(!/[<>&"'`\\\u0000-\u001f‪-‮⁦-⁩]/.test(run.name), 'name chars');
  assert.ok(BIKES.some((b) => b.id === run.bikeId), 'bike');
  for (const v of Object.values(run.upgrades)) assert.ok(v >= 1 && v <= 3, 'upgrade');
  for (const c of [run.livery.primaryColor, run.livery.accentColor, run.livery.forkColor, run.livery.rimColor]) assert.match(c, /^#[0-9a-f]{6}$/);
  assert.ok(['solid', 'stripes', 'splatter', 'camo', 'racing'].includes(run.livery.pattern));
  assert.ok(run.date <= NOW + 3 * 86400000, 'date');
  assert.ok(Number.isInteger(run.hz) && run.hz >= 1 && run.hz <= 20);
  assert.ok(isSampleArray(run.f), 'samples');
  const n = run.f.length / STRIDE;
  assert.ok(Math.abs(n - 1 - run.time * run.hz) <= run.hz * 1.5, 'count matches time');
  for (let i = 0; i < n; i++) {
    const o = i * STRIDE;
    assert.ok(Math.abs(run.f[o]) <= 20000 && Math.abs(run.f[o + 2]) <= 20000 && Math.abs(run.f[o + 1]) <= 6000);
    for (let a = 3; a < 6; a++) assert.ok(Math.abs(run.f[o + a]) <= Math.PI + 1e-4);
    assert.ok([0, 1, 2, 3, 4, 5].includes(run.f[o + 6]));
  }
}

function assertClose(a: SharedRun, b: SharedRun): void {
  assert.equal(b.zoneId, a.zoneId);
  assert.equal(b.sig, a.sig);
  assert.equal(b.time, Math.round(a.time * 100) / 100);
  assert.equal(b.score, Math.round(a.score));
  assert.equal(b.name, sanitizeName(a.name));
  assert.equal(b.bikeId, a.bikeId);
  assert.deepEqual(b.upgrades, a.upgrades);
  assert.deepEqual(b.livery, a.livery);
  assert.equal(b.date, Math.floor(a.date / 86400000) * 86400000);
  const step = a.time > 120 && a.hz === 10 ? 2 : 1;
  assert.equal(b.hz, a.hz / step);
  const n = b.f.length / STRIDE;
  assert.equal(n, Math.ceil(a.f.length / STRIDE / step));
  let maxPos = 0;
  let maxAng = 0;
  for (let i = 0; i < n; i++) {
    const oa = i * step * STRIDE;
    const ob = i * STRIDE;
    for (let k = 0; k < 3; k++) maxPos = Math.max(maxPos, Math.abs(a.f[oa + k] - b.f[ob + k]));
    for (let k = 3; k < 6; k++) {
      let d = Math.abs(a.f[oa + k] - b.f[ob + k]) % (Math.PI * 2);
      if (d > Math.PI) d = Math.PI * 2 - d;
      maxAng = Math.max(maxAng, d);
    }
    assert.equal(b.f[ob + 6], a.f[oa + 6] & 2 && a.f[oa + 6] & 4 ? a.f[oa + 6] & 3 : a.f[oa + 6]);
  }
  assert.ok(maxPos <= 0.0101, `position error ${maxPos}`);
  assert.ok(maxAng <= Math.PI / 1024 + 1e-3, `angle error ${maxAng}`);
}

// Real rides on three trails (built world + physics + autopilot), shared by the tests below.
const TRAILS = ['honey_run', 'red_mesa', 'first_light'] as const;
const sims = new Map<string, SimRun>();
function sim(z: (typeof TRAILS)[number]): SimRun {
  let s = sims.get(z);
  if (!s) {
    s = rideTrail(z);
    sims.set(z, s);
  }
  return s;
}

// ---- tests ---------------------------------------------------------------------------------------

test('base64url round trip and strictness', () => {
  for (let len = 0; len < 40; len++) {
    const b = new Uint8Array(len).map(() => ri(256));
    const s = toBase64Url(b);
    assert.match(s, /^[A-Za-z0-9_-]*$/);
    assert.deepEqual(fromBase64Url(s), b);
  }
  assert.equal(fromBase64Url('abc$'), null);
  assert.equal(fromBase64Url('abcde'), null); // length % 4 == 1
  assert.equal(fromBase64Url('AB'), null); // non-zero leftover bits
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('sanitizeName strips control characters, markup and bidi tricks', () => {
  assert.equal(sanitizeName('<img src=x onerror=alert(1)>'), 'img src=x onerro');
  assert.equal(sanitizeName('  Mia\u0000\u0007 \n\t Q  '), 'Mia Q');
  assert.equal(sanitizeName('‮evil​'), 'evil');
  assert.equal(sanitizeName('A'.repeat(40)), 'A'.repeat(16));
  assert.equal(Array.from(sanitizeName('🚵'.repeat(20))).length, 16);
  assert.equal(sanitizeName(42), '');
  assert.equal(sanitizeName('"quoted" & \'single\''), 'quoted single');
});

for (const z of TRAILS) {
  test(`round trip + size on a real ${z} run`, async () => {
    const s = sim(z);
    assert.ok(s.finished, `${z} autopilot finished`);
    const run = runFrom(s);
    const plain = await encodeRun(run, { compress: false });
    const packed = await encodeRun(run);
    for (const code of [plain, packed]) {
      const res = await decodeRun(code, NOW);
      assert.ok(res.ok, res.ok ? '' : res.reason);
      if (res.ok) {
        assertSane(res.run);
        assertClose(run, res.run);
      }
    }
    console.log(
      `# ${z}: ${run.time.toFixed(2)} s, ${run.f.length / STRIDE} samples at 10 Hz -> plain ${plain.length} chars, compressed ${packed.length} chars` +
        ` (link ~${packed.length + 40} chars)`
    );
    assert.ok(packed.length < 8000);
  });
}

test('a 90-second run fits well under 8000 characters, plain and compressed', async () => {
  // Ride honey_run, then stretch it to exactly 90 s by riding the frames back and forth.
  const s = sim('honey_run');
  const base = resampleFrames(s.frames, 10, s.time);
  const n = 901;
  const f: number[] = [];
  const m = base.length / STRIDE;
  for (let i = 0; i < n; i++) {
    const cycle = Math.floor(i / m);
    const j = cycle % 2 === 0 ? i % m : m - 1 - (i % m);
    f.push(...base.slice(j * STRIDE, j * STRIDE + STRIDE));
  }
  const run = runFrom(s, { time: 90, f });
  const plain = await encodeRun(run, { compress: false });
  const packed = await encodeRun(run);
  console.log(`# 90 s run: plain ${plain.length} chars, compressed ${packed.length} chars`);
  assert.ok(plain.length < 8000);
  assert.ok(packed.length < 6000);
  const res = await decodeRun(packed, NOW);
  assert.ok(res.ok);
});

test('long runs drop to 5 Hz; very long runs still decode', async () => {
  const s = sim('first_light');
  const base = resampleFrames(s.frames, 10, s.time);
  const m = base.length / STRIDE;
  const n = 3001; // 300 s
  const f: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = Math.floor(i / m) % 2 === 0 ? i % m : m - 1 - (i % m);
    f.push(...base.slice(j * STRIDE, j * STRIDE + STRIDE));
  }
  const run = runFrom(s, { time: 300, f });
  const code = await encodeRun(run);
  const res = await decodeRun(code, NOW);
  assert.ok(res.ok, res.ok ? '' : res.reason);
  if (res.ok) {
    assert.equal(res.run.hz, 5);
    assertClose(run, res.run);
  }
  console.log(`# 300 s run at 5 Hz: ${code.length} chars`);
});

test('generated-trail ids travel whole', async () => {
  const id = dailyZoneId(NOW);
  const s = sim('honey_run');
  const run = runFrom(s, { zoneId: id });
  const code = await encodeRun(run);
  const res = await decodeRun(code, NOW);
  if (isZoneId(id)) {
    assert.ok(res.ok, res.ok ? '' : res.reason);
    if (res.ok) assert.equal(res.run.zoneId, id);
  } else {
    // The generator is not in this build yet: the id is carried but refused as unknown, cleanly.
    assert.ok(!res.ok && res.reason === 'unknown zone');
  }
  // A long id (up to 1024 bytes) packs, and is refused cleanly if this build cannot read it.
  const long = `gen:9.${'x'.repeat(1000)}` as SharedRun['zoneId'];
  const res2 = await decodeRun(await encodeRun(runFrom(s, { zoneId: long })), NOW);
  assert.ok(!res2.ok);
  assert.throws(() => packRun(runFrom(s, { zoneId: `gen:${'x'.repeat(1100)}` as SharedRun['zoneId'] })));
});

test('validation: names, colours, dates, unknown versions', async () => {
  const s = sim('first_light');
  const evil = runFrom(s, { name: '<script>x</script>‮\u0000Zed', livery: { primaryColor: 'red;}', accentColor: '#12345', forkColor: '#ABCDEF', rimColor: '#000000', pattern: 'nope' as never } });
  const res = await decodeRun(await encodeRun(evil), NOW);
  assert.ok(res.ok);
  if (res.ok) {
    assertSane(res.run);
    assert.equal(res.run.name, 'scriptx/scriptZe');
    assert.equal(res.run.livery.forkColor, '#abcdef');
  }
  // Ridden in the future: refused.
  const future = await decodeRun(await encodeRun(runFrom(s, { date: NOW + 10 * 86400000 })), NOW);
  assert.ok(!future.ok && future.reason === 'date');
  // A newer format version says so.
  const code = await encodeRun(runFrom(s), { compress: false });
  const bytes = fromBase64Url(code)!;
  bytes[0] = ((SHARE_FORMAT_VERSION + 1) << 1) | 0;
  const newer = await decodeRun(toBase64Url(bytes), NOW);
  assert.ok(!newer.ok && newer.reason === 'newer version' && /newer version/.test(newer.error));
  // Not a string, empty, a whole URL pasted in.
  for (const v of [undefined, null, 12, {}, '', 'g=', 'https://example.com/#g=AAAA']) {
    const r = await decodeRun(v, NOW);
    assert.ok(!r.ok);
  }
});

test('layout signature: carried exactly, old links decode as unknown, bad ones are refused', async () => {
  const s = sim('red_mesa');
  const sig = s.world.trail.signature();
  assert.match(sig, /^[0-9a-z]{1,7}$/);
  for (const v of [sig, 'zzzzzz', '1', '']) {
    const r = await decodeRun(await encodeRun(runFrom(s, { sig: v })), NOW);
    assert.ok(r.ok);
    if (r.ok) assert.equal(r.run.sig, v);
  }
  // Something that is not a signature (too long, wrong alphabet) is carried as unknown.
  const odd = await decodeRun(await encodeRun(runFrom(s, { sig: 'NOT-A-SIG' })), NOW);
  assert.ok(odd.ok && odd.run.sig === '');
  // Version-1 links (before signatures) still decode, as "unknown layout".
  const v1 = await encodeRun(runFrom(s), { version: 1 });
  assert.equal(fromBase64Url(v1)![0] >> 1, 1);
  const r1 = await decodeRun(v1, NOW);
  assert.ok(r1.ok, r1.ok ? '' : r1.reason);
  if (r1.ok) {
    assert.equal(r1.run.sig, '');
    assertClose({ ...runFrom(s), sig: '' }, r1.run);
  }
  // The signature costs 4 bytes.
  assert.equal(packRun(runFrom(s)).length - packRun(runFrom(s), 1).length, 4);
});

test('compression flag: compressed links need DecompressionStream, plain ones never do', async () => {
  assert.ok(canCompress(), 'Node has CompressionStream');
  const s = sim('honey_run');
  const plain = await encodeRun(runFrom(s), { compress: false });
  assert.equal(fromBase64Url(plain)![0] & 1, 0);
  const g = globalThis as { DecompressionStream?: unknown; CompressionStream?: unknown };
  const saved = [g.DecompressionStream, g.CompressionStream];
  const packed = await encodeRun(runFrom(s));
  try {
    g.DecompressionStream = undefined;
    g.CompressionStream = undefined;
    assert.ok((await decodeRun(plain, NOW)).ok);
    const r = await decodeRun(packed, NOW);
    assert.ok(!r.ok && r.reason === 'no inflate');
    // Encoding without compression support produces a plain link.
    const p2 = await encodeRun(runFrom(s));
    assert.equal(p2, plain);
  } finally {
    [g.DecompressionStream, g.CompressionStream] = saved;
  }
});

test('fuzz: truncated, bit-flipped, spliced and random input never throws and never yields nonsense', async () => {
  const runs = TRAILS.map((z) => runFrom(sim(z)));
  const codes: string[] = [];
  for (const r of runs) {
    codes.push(await encodeRun(r, { compress: false }));
    codes.push(await encodeRun(r));
  }
  let total = 0;
  let accepted = 0;
  const check = async (input: unknown, original?: SharedRun): Promise<void> => {
    total++;
    let res;
    try {
      res = await decodeRun(input, NOW);
    } catch (err) {
      assert.fail(`decodeRun threw on ${String(input).slice(0, 60)}: ${err}`);
    }
    if (res.ok) {
      accepted++;
      assertSane(res.run);
      if (original) assertClose(original, res.run);
    } else {
      assert.equal(typeof res.error, 'string');
      assert.ok(res.error.length > 0 && !/[<>]/.test(res.error));
    }
  };

  for (let c = 0; c < codes.length; c++) {
    const code = codes[c];
    const orig = runs[c >> 1];
    // Every truncation point near the ends, and a spread through the middle.
    const cuts = new Set<number>();
    for (let i = 0; i < 64; i++) {
      cuts.add(i);
      cuts.add(code.length - 1 - i);
    }
    for (let i = 0; i < 150; i++) cuts.add(ri(code.length));
    for (const k of cuts) if (k >= 0 && k < code.length) await check(code.slice(0, k));
    // Single bit flips in the decoded bytes (re-encoded so they reach the parser).
    const bytes = fromBase64Url(code)!;
    for (let i = 0; i < 400; i++) {
      const b = bytes.slice();
      const at = i < 64 ? i : ri(b.length);
      b[at] ^= 1 << ri(8);
      await check(toBase64Url(b), orig);
    }
    // Character substitutions, insertions and deletions in the text.
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_+/=%#.';
    for (let i = 0; i < 300; i++) {
      const at = ri(code.length);
      const op = ri(3);
      const ch = alpha[ri(alpha.length)];
      const m = op === 0 ? code.slice(0, at) + ch + code.slice(at + 1) : op === 1 ? code.slice(0, at) + ch + code.slice(at) : code.slice(0, at) + code.slice(at + 1);
      await check(m, m === code ? orig : undefined);
    }
    // Splices of two different runs.
    for (let i = 0; i < 40; i++) {
      const other = codes[ri(codes.length)];
      const at = ri(Math.min(code.length, other.length));
      await check(code.slice(0, at) + other.slice(at));
    }
  }
  // Random strings of every length class.
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  for (let i = 0; i < 1500; i++) {
    const len = i < 500 ? ri(16) : i < 1200 ? ri(400) : ri(9000);
    let s = '';
    for (let k = 0; k < len; k++) s += alpha[ri(64)];
    // Half of them get a valid version byte so they reach the payload decoder.
    if (i % 2 === 0 && s.length > 4) s = ['A', 'B', 'C'][ri(3)] + s.slice(1);
    await check(s);
  }
  // Random bodies with a correct checksum: these get all the way into the field parser.
  for (let i = 0; i < 3000; i++) {
    const base = fromBase64Url(codes[(i % 3) * 2])!.subarray(1);
    const body = base.slice();
    const flips = 1 + ri(6);
    for (let k = 0; k < flips; k++) {
      const at = ri(body.length - 4);
      if (ri(2)) body[at] = ri(256);
      else body[at] ^= 1 << ri(8);
    }
    const len = ri(4) === 0 ? 8 + ri(body.length - 8) : body.length;
    const cut = body.slice(0, len);
    const crc = crc32(cut.subarray(0, len - 4));
    cut[len - 4] = crc & 255;
    cut[len - 3] = (crc >>> 8) & 255;
    cut[len - 2] = (crc >>> 16) & 255;
    cut[len - 1] = (crc >>> 24) & 255;
    total++;
    const res = unpackRun(cut, NOW);
    if (res.ok) {
      accepted++;
      assertSane(res.run);
    }
  }
  // Decompression bombs: a tiny compressed payload that inflates past the limit is refused.
  const zeros = new Uint8Array(2_000_000);
  const z = await new Response(new Blob([zeros]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  const bomb = new Uint8Array(z.byteLength + 1);
  bomb[0] = (1 << 1) | 1;
  bomb.set(new Uint8Array(z), 1);
  const bombRes = await decodeRun(toBase64Url(bomb), NOW);
  assert.ok(!bombRes.ok && bombRes.reason === 'inflate');
  total++;
  console.log(`# fuzz: ${total} inputs, ${accepted} accepted (all sane), none threw`);
});

test('riding conditions: a wet run carries its condition (v3), standard runs stay v2, old links ride standard', async () => {
  const s = sim('red_mesa');
  const wet = await encodeRun(runFrom(s, { cond: '122200' }), { compress: false });
  assert.equal(fromBase64Url(wet)![0] >> 1, 3);
  const r = await decodeRun(wet, NOW);
  assert.ok(r.ok, r.ok ? '' : r.reason);
  if (r.ok) {
    assert.equal(r.run.cond, '122200');
    assertClose({ ...runFrom(s), cond: '122200' }, r.run);
  }
  // Standard (explicit or absent) is written as version 2, which older pages can read.
  for (const cond of [undefined, '100000']) {
    const code = await encodeRun(runFrom(s, { cond }), { compress: false });
    assert.equal(fromBase64Url(code)![0] >> 1, 2);
    const d = await decodeRun(code, NOW);
    assert.ok(d.ok && d.run.cond === '100000');
  }
  // Version 1 and 2 links decode as standard.
  const v1 = await decodeRun(await encodeRun(runFrom(s), { version: 1 }), NOW);
  assert.ok(v1.ok && v1.run.cond === '100000');
  // A condition this build does not know is refused with a plain message, not trusted.
  const bad = packRun(runFrom(s, { cond: '122200' }), 3);
  const text = new TextDecoder().decode(bad);
  const at = text.indexOf('122200');
  assert.ok(at > 0);
  const evil = bad.slice();
  evil[at + 1] = '9'.charCodeAt(0);
  const len = evil.length - 4;
  const crc = crc32(evil.subarray(0, len));
  evil[len] = crc & 255;
  evil[len + 1] = (crc >>> 8) & 255;
  evil[len + 2] = (crc >>> 16) & 255;
  evil[len + 3] = (crc >>> 24) & 255;
  const res = unpackRun(evil, NOW, 3);
  assert.ok(!res.ok && res.reason === 'condition');
  // The condition costs a few bytes only.
  assert.ok(packRun(runFrom(s, { cond: '122200' }), 3).length - packRun(runFrom(s), 2).length <= 8);
  assert.equal(SHARE_FORMAT_VERSION, 4, 'rider levels added format 4');
});

test('rider levels: a Normal or Expert run carries its level (v4) with its condition; Easy runs are written as before', async () => {
  const s = sim('red_mesa');
  for (const level of ['normal', 'expert'] as const) {
    for (const cond of [undefined, '122200']) {
      const code = await encodeRun(runFrom(s, { level, cond }), { compress: false });
      assert.equal(fromBase64Url(code)![0] >> 1, 4);
      const r = await decodeRun(code, NOW);
      assert.ok(r.ok, r.ok ? '' : r.reason);
      if (r.ok) {
        assert.equal(r.run.level, level);
        assert.equal(r.run.cond, cond ?? '100000');
        assertClose({ ...runFrom(s), cond: cond ?? '100000' }, r.run);
      }
    }
  }
  // Easy (explicit or absent) is byte for byte what it was: version 2, or 3 with a condition.
  for (const level of [undefined, 'easy'] as const) {
    assert.equal(await encodeRun(runFrom(s, { level }), { compress: false }), await encodeRun(runFrom(s), { compress: false, version: 2 }));
    assert.equal(await encodeRun(runFrom(s, { level, cond: '122200' }), { compress: false }), await encodeRun(runFrom(s, { cond: '122200' }), { compress: false, version: 3 }));
    const d = await decodeRun(await encodeRun(runFrom(s, { level }), { compress: false }), NOW);
    assert.ok(d.ok && d.run.level === undefined, 'decodes as Easy');
  }
  // An unknown level byte is refused with a plain message, not trusted.
  const body = packRun(runFrom(s, { level: 'expert' }), 4);
  const v3 = packRun(runFrom(s), 3);
  // The level byte sits right after the condition string: find where the two bodies first differ.
  let i = 0;
  while (i < v3.length && body[i] === v3[i]) i++;
  assert.equal(body[i], 2, 'expert byte');
  const evil = body.slice();
  evil[i] = 7;
  const len = evil.length - 4;
  const crc = crc32(evil.subarray(0, len));
  evil[len] = crc & 255;
  evil[len + 1] = (crc >>> 8) & 255;
  evil[len + 2] = (crc >>> 16) & 255;
  evil[len + 3] = (crc >>> 24) & 255;
  const res = unpackRun(evil, NOW, 4);
  assert.ok(!res.ok && res.reason === 'level' && /Reload/.test(res.error));
  assert.equal(body.length - v3.length, 1, 'the level costs one byte');
});
