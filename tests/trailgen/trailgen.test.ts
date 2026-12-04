import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getZoneMeta, isZoneId, ZONES } from '../../src/data/zones';
import { codeFromSeed, formatCustomId, idFromUserText, MAX_GEN_ID_LENGTH, packPieces, parseGenId, seedFromCode } from '../../src/world/gen/codec';
import { checkLayout, compileTrail, MAX_PIECES, Piece, PIECE_ORDER, PIECE_SPECS, THEME_IDS } from '../../src/world/gen/pieces';
import { builderWarnings } from '../../src/world/gen/warnings';
import { THEMES } from '../../src/world/Themes';
import { compileGen, dailyZoneId, genSeedCode, genToCustomId, genTrailInfo, genZoneDesign, genZoneMeta, isGenZoneId, isLegacyGenId, randomZoneId } from '../../src/world/TrailGen';
import { compileTrail2 } from '../../src/world/gen/compile2';
import { getZoneDesign } from '../../src/world/Zones';

const VALID = [
  'gen:1.d20261203', 'gen:1.sK7MQXP.m3x0', 'gen:1.sAAAAAA.l5j9', 'gen:1.c310.S43A2L2', 'gen:1.c922.S96R4G5J3D5K33T3M3W41B31O63C',
  // Version 2 (the realism overhaul): the same three kinds, and the chute (H) in builder trails.
  'gen:2.d20261203', 'gen:2.sK7MQXP.m3x0', 'gen:2.sAAAAAA.l5j9', 'gen:2.c310.S43A2L2', 'gen:2.c922.S96R4G5J3D5H3K33T3M3W41B31O63C',
];
const INVALID = [
  '', 'gen:', 'gen:1', 'gen:1.', 'gen:1.d', 'gen:1.d2026120', 'gen:1.d20261340', 'gen:1.d20260230', 'gen:1.d19991231',
  'gen:3.d20261203', 'gen:02.d20261203', 'gen:1.c310.S43H1', 'gen:2.c310.H4', 'gen:10.sK7MQXP.m3x0', 'gen:01.d20261203', 'gen:1.sK7MQX.m3x0', 'gen:1.sK7MQXO.m3x0', 'gen:1.sk7mqxp.m3x0',
  'gen:1.sK7MQXP.m6x0', 'gen:1.sK7MQXP.x3x0', 'gen:1.sK7MQXP.m3q0', 'gen:1.sK7MQXP.m3x', 'gen:1.c010.S43', 'gen:1.c330.S43',
  'gen:1.c310.', 'gen:1.c310.S4', 'gen:1.c310.S47', 'gen:1.c310.S07', 'gen:1.c310.Z1', 'gen:1.c310.L5', 'gen:1.c310.C1',
  'gen:1.c310.s43', 'GEN:1.d20261203', ' gen:1.d20261203', 'gen:1.d20261203 ', 'honey_run', 'gen:1.c310.' + 'S43'.repeat(MAX_PIECES + 1),
  'gen:1.c310.S43' + 'x'.repeat(MAX_GEN_ID_LENGTH), 'gen:1.d20261203\u0000', 'gen:1.c310.S43<script>',
];

test('valid ids are accepted', () => {
  for (const id of VALID) assert.equal(isGenZoneId(id), true, id);
});

test('malformed, oversized and newer-version ids are rejected without throwing', () => {
  for (const id of INVALID) assert.equal(isGenZoneId(id), false, JSON.stringify(id.slice(0, 60)));
  for (const v of [null, undefined, 3, {}, [], Symbol.iterator]) {
    assert.equal(isGenZoneId(v as unknown as string), false);
    assert.equal(parseGenId(v), null);
  }
  // Fuzz: random strings built from the id alphabet never throw.
  let x = 12345;
  const alphabet = 'gen:1.dscSLRAOGDKTMWBJC0123456789xyz-_%';
  for (let i = 0; i < 20000; i++) {
    let s = 'gen:1.';
    const n = (x = (Math.imul(x, 1103515245) + 12345) >>> 0) % 40;
    for (let j = 0; j < n; j++) s += alphabet[(x = (Math.imul(x, 1103515245) + 12345) >>> 0) % alphabet.length];
    const ok = isGenZoneId(s);
    if (ok) assert.ok(genZoneDesign(s as `gen:${string}`)?.build().length);
  }
});

test('the same id builds exactly the same trail every time', () => {
  for (const id of VALID) {
    const a = genZoneDesign(id as `gen:${string}`)!.build();
    const b = genZoneDesign(id as `gen:${string}`)!.build();
    assert.equal(a.pts.length, b.pts.length);
    for (let i = 0; i < a.pts.length; i += 7) {
      assert.equal(a.pts[i].x, b.pts[i].x);
      assert.equal(a.pts[i].y, b.pts[i].y);
    }
  }
});

test('known trails do not drift between builds (cross-device determinism pin)', () => {
  // If these change, generated ids no longer mean the same trail: bump GEN_VERSION instead.
  const pins: Record<string, string> = {
    'gen:1.d20261203': 'S42S33A2R2S22S33P11CL3S22S22O42S12R2S22L2S12R2S12S32W20CL3S22S12O52S12R2S12S12T2W31S22',
    'gen:1.sK7MQXP.m3x0': 'S32S32D2R2S22S12O32S12L3S12S32D2CR3S22S43A3L1S12S12O52S12CL3S22B20R4S22S44G1L2S22',
    'gen:1.sAAAAAA.l5j0': 'S32S34A4S32G3S32G3CL2S22S44G4R2S22S32P51CL2S12S22D4R2S12S44G3CR2S12S33A4L3S12S22O43S12R1S22',
  };
  for (const [id, pieces] of Object.entries(pins)) assert.equal(packPieces(genTrailInfo(id)!.plan.pieces), pieces, id);
  assert.equal(getZoneMeta('gen:1.d20261203').name, 'TANSY SWEEP');
});

test('daily id follows the UTC date, whatever the local time zone (and is version 2 now)', () => {
  assert.equal(dailyZoneId(Date.UTC(2026, 11, 3, 0, 0, 1)), 'gen:2.d20261203');
  assert.equal(dailyZoneId(Date.UTC(2026, 11, 3, 23, 59, 59)), 'gen:2.d20261203');
  assert.equal(dailyZoneId(Date.UTC(2026, 11, 4, 0, 0, 0)), 'gen:2.d20261204');
  assert.equal(dailyZoneId(Date.UTC(2028, 1, 29, 12)), 'gen:2.d20280229');
  assert.ok(isGenZoneId(dailyZoneId()));
});

test('random ids work with no arguments and with odd random sources', () => {
  for (let i = 0; i < 50; i++) assert.ok(isGenZoneId(randomZoneId()));
  for (const r of [0, 0.999999999, 1, -1, NaN, Infinity]) assert.ok(isGenZoneId(randomZoneId(() => r)), String(r));
  const id = randomZoneId(() => 0.5, { length: 'l', difficulty: 5, style: 't', theme: 8 });
  assert.match(id, /^gen:2\.s[A-Z2-9]{6}\.l5t8$/);
});

test('seed codes round-trip, by code, lowercase, link or id', () => {
  for (const seed of [0, 1, 31, 32, 123456, 2 ** 30 - 1]) assert.equal(seedFromCode(codeFromSeed(seed)), seed);
  const id = 'gen:2.sK7MQXP.m3x0';
  const code = genSeedCode(id)!;
  assert.equal(code, 'K7MQXP-M3X0');
  assert.equal(idFromUserText(code), id);
  assert.equal(idFromUserText(' k7mqxp m3x0 '), id);
  assert.equal(idFromUserText('K7MQXPM3X'), id);
  assert.equal(idFromUserText(`https://example.org/game/?trail=${encodeURIComponent(id)}`), id);
  assert.equal(idFromUserText('https://example.org/?trail=gen%3A1.c310.S43A2L2'), 'gen:1.c310.S43A2L2');
  // A whole old link still opens the old trail; a typed code always means a trail of this version.
  assert.equal(idFromUserText('https://example.org/?trail=gen%3A1.sK7MQXP.m3x0'), 'gen:1.sK7MQXP.m3x0');
  assert.equal(genSeedCode('gen:1.sK7MQXP.m3x0'), 'K7MQXP-M3X0');
  for (const bad of ['', 'hello', 'K7MQX', 'K7MQXO-M3X0', '?trail=%E0%A4%A', '?trail=gen%3A9.d20261203']) assert.equal(idFromUserText(bad), null, bad);
  // The day's trail can be shared as a code and builds the same layout.
  const dcode = genSeedCode('gen:2.d20261203')!;
  const did = idFromUserText(dcode)!;
  assert.equal(packPieces(genTrailInfo(did)!.plan.pieces), packPieces(genTrailInfo('gen:2.d20261203')!.plan.pieces));
});

test('builder ids pack and unpack every piece', () => {
  let x = 99;
  const rnd = (n: number): number => (x = (Math.imul(x, 1103515245) + 12345) >>> 0) % n;
  for (let t = 0; t < 300; t++) {
    const pieces: Piece[] = [];
    const n = 1 + rnd(MAX_PIECES);
    for (let i = 0; i < n; i++) {
      const k = PIECE_ORDER[rnd(PIECE_ORDER.length)];
      const s = PIECE_SPECS[k];
      pieces.push({ k, a: s.a ? s.a.min + rnd(s.a.max - s.a.min + 1) : 0, b: s.b ? s.b.min + rnd(s.b.max - s.b.min + 1) : 0 });
    }
    const header = { theme: rnd(9), width: rnd(3), slope: rnd(3) };
    const id = formatCustomId(header, pieces);
    assert.ok(id.length <= MAX_GEN_ID_LENGTH);
    const p = parseGenId(id);
    assert.ok(p && p.kind === 'custom', id);
    assert.deepEqual(p.pieces, pieces);
    assert.deepEqual(p.header, header);
    // Any builder trail compiles, finishes, and never throws.
    const c = compileTrail(header, pieces);
    assert.ok(c.finishS > 50 && c.trail.markers.some((m) => m.kind === 'finish'));
  }
});

test('generated trails: no self-crossing, 2-3 checkpoints, cowbells, sane medals, cached meta', () => {
  const lens = ['s', 'm', 'l'] as const;
  const styles = ['f', 'j', 't', 'x'] as const;
  let splitCount = 0;
  for (let i = 0; i < 400; i++) {
    const o = { length: lens[i % 3], difficulty: 1 + (i % 5), style: styles[(i >> 2) % 4], theme: i % 10 };
    const id = randomZoneId(() => ((i * 2654435761) >>> 0) / 2 ** 32, o);
    const c = compileGen(id)!;
    assert.equal(checkLayout(c.trail, 30).clashes.length, 0, id);
    assert.ok(c.checkpoints >= 2 && c.checkpoints <= 3, `${id} checkpoints ${c.checkpoints}`);
    assert.ok(c.tokens >= 1 && c.tokens <= 5, `${id} tokens ${c.tokens}`);
    const m = genZoneMeta(id)!;
    assert.equal(genZoneMeta(id), m, 'meta is cached');
    assert.ok(m.medals.gold < m.medals.silver && m.medals.silver < m.medals.bronze, id);
    assert.equal(m.cargoTagCount, c.tokens);
    assert.ok(m.challenges.length === 3 && m.challenges.every((ch) => ch.id.startsWith(`${id}#`)));
    assert.match(m.name, /^[A-Z]+ [A-Z]+$/);
    assert.ok(!ZONES.some((z) => z.name === m.name));
    assert.equal(m.difficulty, o.difficulty);
    // Fairness: easy trails never get gaps, kickers, big drops or rock gardens.
    const pieces = genTrailInfo(id)!.plan.pieces;
    if (o.difficulty === 1) {
      assert.ok(!pieces.some((p) => p.k === 'G' || p.k === 'J' || p.k === 'K' || (p.k === 'D' && p.a > 1) || (p.k === 'W' && p.a > 2)), id);
    }
    // Split lines: gentle on difficulty 1, never too near the start, no checkpoint inside one.
    for (const p of pieces) if (p.k === 'P' && o.difficulty === 1) assert.equal(p.a, 1, `${id} easy split`);
    for (const sp of c.trail.splits) {
      assert.ok(sp.s0 >= 40, `${id} split near start`);
      for (const m of c.trail.markers) if (m.kind === 'checkpoint' || m.kind === 'finish') assert.ok(m.s < sp.s0 || m.s > sp.end, `${id} gate inside split`);
    }
    splitCount += c.trail.splits.length;
    // Every jump has a straight, steady-or-steeper run-in.
    pieces.forEach((p, j) => {
      if (p.k === 'A' || p.k === 'G' || p.k === 'J' || (p.k === 'P' && (p.a === 1 || p.a === 4))) {
        const prev = pieces[j - 1];
        assert.ok(prev && prev.k === 'S' && prev.a >= 2 && prev.b >= 2, `${id} jump ${j} run-in`);
      }
    });
  }
  assert.ok(splitCount > 150, `generated trails use split lines (${splitCount})`);
});

test('the rest of the game reads generated ids, old and new', () => {
  for (const id of ['gen:1.sK7MQXP.m3x0', 'gen:2.sK7MQXP.m3x0'] as const) readsId(id);
  // Version 1 is the old layout on flat ground; version 2 is benched into a hillside.
  assert.equal(genZoneDesign('gen:1.sK7MQXP.m3x0')!.hill, undefined);
  assert.equal(genZoneDesign('gen:2.sK7MQXP.m3x0')!.hill, true);
  assert.equal(isLegacyGenId('gen:1.d20261203'), true);
  assert.equal(isLegacyGenId('gen:2.d20261203'), false);
  assert.equal(isLegacyGenId('honey_run'), false);
});

function readsId(id: `gen:${string}`): void {
  assert.equal(isZoneId(id), true);
  assert.equal(isZoneId('gen:1.nope'), false);
  assert.equal(getZoneMeta(id).id, id);
  assert.equal(getZoneMeta('gen:1.nope' as `gen:${string}`).id, ZONES[0].id);
  assert.ok(getZoneDesign(id).build().length > 300);
  for (const t of THEME_IDS) assert.ok(THEMES[t], t);
  assert.ok(THEMES[genZoneDesign(id)!.theme]);
  // Edit-a-copy gives a builder id for exactly the same trail, of the same version.
  const copy = genToCustomId(id)!;
  assert.equal(copy.slice(0, 6), id.slice(0, 6));
  assert.deepEqual(genTrailInfo(copy)!.plan.pieces, genTrailInfo(id)!.plan.pieces);
  const a = genZoneDesign(id)!.build();
  const b = genZoneDesign(copy)!.build();
  assert.equal(a.signature(), b.signature());
}

test('builder warnings', () => {
  const header = { theme: 2, width: 1, slope: 0 };
  const good: Piece[] = [{ k: 'S', a: 4, b: 3 }, { k: 'A', a: 2, b: 0 }, { k: 'L', a: 2, b: 0 }];
  assert.equal(builderWarnings(header, good).filter((w) => w.level === 'error').length, 0);
  const noRunIn: Piece[] = [{ k: 'S', a: 4, b: 3 }, { k: 'L', a: 2, b: 0 }, { k: 'G', a: 2, b: 0 }];
  assert.ok(builderWarnings(header, noRunIn).some((w) => w.piece === 2 && /run-in/.test(w.text)));
  const spiral: Piece[] = [];
  for (let i = 0; i < 12; i++) spiral.push({ k: 'S', a: 3, b: 2 }, { k: 'L', a: 4, b: 0 });
  assert.ok(builderWarnings(header, spiral).some((w) => /crosses/.test(w.text)));
  assert.ok(builderWarnings(header, []).length > 0);
  // A split with a jump lane straight out of a corner warns about the run-in.
  const splitNoRunIn: Piece[] = [{ k: 'S', a: 4, b: 3 }, { k: 'L', a: 2, b: 0 }, { k: 'P', a: 4, b: 1 }];
  assert.ok(builderWarnings(header, splitNoRunIn).some((w) => w.piece === 2 && /run-in/.test(w.text)));
  const c = compileTrail(header, [{ k: 'S', a: 4, b: 3 }, { k: 'P', a: 3, b: 2 }, { k: 'C', a: 0, b: 0 }, { k: 'S', a: 4, b: 3 }, { k: 'P', a: 4, b: 1 }]);
  assert.equal(c.trail.splits.length, 2);
  assert.notEqual(c.trail.splits[0].hard, c.trail.splits[1].hard, 'hard lanes alternate sides');
  const c2 = compileTrail2(header, [{ k: 'S', a: 4, b: 3 }, { k: 'P', a: 3, b: 2 }, { k: 'C', a: 0, b: 0 }, { k: 'S', a: 4, b: 3 }, { k: 'P', a: 4, b: 1 }]);
  assert.equal(c2.trail.splits.length, 2);
  assert.notEqual(c2.trail.splits[0].hard, c2.trail.splits[1].hard, 'hard lanes alternate sides (version 2)');
  // Version 2: a long gentle straight warns that riders will slow down.
  assert.ok(builderWarnings(header, [{ k: 'S', a: 5, b: 0 }, { k: 'L', a: 2, b: 0 }]).some((w) => w.piece === 0 && /gentle/.test(w.text)));
});
