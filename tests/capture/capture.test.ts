import assert from 'node:assert/strict';
import { test } from 'node:test';
import { highlightWindow, rankMoment } from '../../src/ui/CaptureUI';
import { captureSize, captionMetrics, LOOKS } from '../../src/replay/PhotoMode';
import { clampSection, MAX_CLIP_SECONDS } from '../../src/replay/ClipExport';
import { fixWebmDuration, pickRecorderFormat } from '../../src/replay/captureShared';

test('capture size: screen and 2x, clamped to the GPU and a pixel budget', () => {
  assert.deepEqual(captureSize(1120, 630, 1, 1, 8192), { w: 1120, h: 630, clamped: false });
  assert.deepEqual(captureSize(1120, 630, 1, 2, 8192), { w: 2240, h: 1260, clamped: false });
  // Max side 2048: keeps the aspect.
  const a = captureSize(1600, 900, 1, 2, 2048);
  assert.equal(a.clamped, true);
  assert.ok(a.w <= 2048 && a.h <= 2048);
  assert.ok(Math.abs(a.w / a.h - 16 / 9) < 0.01);
  // A phone at 3x, doubled: over the 4K budget, scaled down.
  const p = captureSize(390, 844, 3, 2, 16384);
  assert.equal(p.clamped, true);
  assert.ok(p.w * p.h <= 3840 * 2160);
  assert.ok(Math.abs(p.w / p.h - 390 / 844) < 0.01);
  // Nonsense in, still a real size out.
  const z = captureSize(0, 0, 1, 1, 4096);
  assert.ok(z.w >= 1 && z.h >= 1);
});

test('caption strip scales with the frame (preview and PNG match)', () => {
  const s = captionMetrics(1120, 630);
  const d = captionMetrics(2240, 1260);
  assert.ok(Math.abs(d.strip / s.strip - 2) < 0.05);
  assert.ok(Math.abs(d.font / s.font - 2) < 0.1);
});

test('looks are all defined with sane numbers', () => {
  for (const [id, l] of Object.entries(LOOKS)) {
    assert.ok(l.label, id);
    assert.equal(l.post.tint?.length, 3, id);
    assert.ok((l.post.saturation ?? 1) >= 0 && (l.post.contrast ?? 1) > 0, id);
  }
  assert.equal(LOOKS.mono.post.saturation, 0);
});

test('clip section stays inside the replay, 0.5 to 20 s long', () => {
  assert.deepEqual(clampSection(2, 5, 0, 60, 'start'), { start: 2, end: 5 });
  const long = clampSection(1, 40, 0, 60, 'start');
  assert.equal(long.end - long.start, MAX_CLIP_SECONDS);
  assert.equal(long.start, 1);
  const longEnd = clampSection(1, 40, 0, 60, 'end');
  assert.equal(longEnd.end, 40);
  assert.equal(longEnd.end - longEnd.start, MAX_CLIP_SECONDS);
  const crossed = clampSection(10, 9, 0, 60, 'start');
  assert.ok(crossed.end - crossed.start >= 0.5 - 1e-9);
  const atEnd = clampSection(59.9, 60, 0, 60, 'start');
  assert.ok(atEnd.end <= 60 && atEnd.end - atEnd.start >= 0.5 - 1e-9);
  const junk = clampSection(NaN, Infinity, 0, 10, 'start');
  assert.ok(junk.start >= 0 && junk.end <= 10 && junk.end > junk.start);
  // A replay shorter than the minimum: the whole thing.
  assert.deepEqual(clampSection(0, 0.3, 0, 0.3, 'start'), { start: 0, end: 0.3 });
});

test('highlights: biggest air wins over small ones, crash ranks, combos rank by points', () => {
  const land = (airHeight: number, airTime: number, banked: number) =>
    ({ type: 'landing', quality: 'clean', impactSpeed: 3, airHeight, airTime, isDrop: false, banked }) as const;
  assert.equal(rankMoment(land(0.2, 0.2, 0), 10, 'honey_run'), null);
  const air = rankMoment(land(2.4, 1.2, 100), 30, 'honey_run')!;
  assert.equal(air.kind, 'air');
  assert.ok(Math.abs(air.t - 29.4) < 1e-9, 'air moment is the top of the jump');
  const combo = rankMoment(land(0.5, 0.4, 2500), 40, 'honey_run')!;
  assert.equal(combo.kind, 'combo');
  assert.ok(combo.rank > air.rank);
  const crash = rankMoment({ type: 'crash', reason: 'x' }, 12, 'honey_run')!;
  assert.equal(crash.kind, 'crash');
  assert.equal(rankMoment({ type: 'hop', charge: 1 }, 5, 'honey_run'), null);
  // Junk numbers never produce NaN ranks.
  const bad = rankMoment(land(NaN, Infinity, -5), 5, 'honey_run');
  assert.ok(bad === null || Number.isFinite(bad.rank));

  const w = highlightWindow(air, 0, 100);
  assert.ok(w.start < air.t && w.end > air.t && w.end - w.start <= 20);
  const edge = highlightWindow({ ...crash, t: 0.2 }, 0, 100);
  assert.equal(edge.start, 0);
  assert.ok(edge.end - edge.start >= 1);
});

// ---- WebM duration patch -------------------------------------------------------------------
function vint(n: number, len: number): number[] {
  const out: number[] = [];
  let v = n;
  for (let i = len - 1; i >= 0; i--) {
    out[i] = v & 0xff;
    v = Math.floor(v / 256);
  }
  out[0] |= 0x80 >> (len - 1);
  return out;
}

function fakeWebm(withDuration = false): Uint8Array {
  const ebml = [0x1a, 0x45, 0xdf, 0xa3, ...vint(4, 1), 0x42, 0x86, 0x81, 0x01];
  const tcs = [0x2a, 0xd7, 0xb1, 0x83, 0x0f, 0x42, 0x40]; // TimecodeScale 1e6
  const dur = withDuration ? [0x44, 0x89, 0x88, 0, 0, 0, 0, 0, 0, 0, 0] : [];
  const infoBody = [...tcs, ...dur];
  const info = [0x15, 0x49, 0xa9, 0x66, ...vint(infoBody.length, 8), ...infoBody];
  const cluster = [0x1f, 0x43, 0xb6, 0x75, 0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xe7, 0x81, 0x00];
  const segment = [0x18, 0x53, 0x80, 0x67, 0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, ...info, ...cluster];
  return new Uint8Array([...ebml, ...segment]);
}

test('webm duration patch writes Duration into Info and keeps the rest', () => {
  const src = fakeWebm();
  const out = fixWebmDuration(src, 3210);
  assert.equal(out.length, src.length + 11);
  const i = out.findIndex((_, k) => out[k] === 0x44 && out[k + 1] === 0x89 && out[k + 2] === 0x88);
  assert.ok(i > 0);
  const ms = new DataView(out.buffer, out.byteOffset + i + 3, 8).getFloat64(0);
  assert.equal(ms, 3210);
  // The cluster still follows intact.
  assert.deepEqual([...out.subarray(out.length - 15)], [...src.subarray(src.length - 15)]);
  // Already has one, garbage, zero length: unchanged.
  const has = fakeWebm(true);
  assert.equal(fixWebmDuration(has, 1000), has);
  const junk = new Uint8Array([1, 2, 3, 4, 5]);
  assert.equal(fixWebmDuration(junk, 1000), junk);
  assert.equal(fixWebmDuration(src, 0), src);
  assert.equal(fixWebmDuration(new Uint8Array(0), 1000).length, 0);
});

test('recorder format: says plainly when the browser cannot record', () => {
  const r = pickRecorderFormat(null);
  assert.ok('error' in r && r.error.length > 0);
});
