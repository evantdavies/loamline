// The stuck rule (src/engine/StuckWatch.ts): a rider stopped in a gap's floor gets the rewind hint,
// then an automatic rewind in solo runs (never in multiplayer); moving on clears it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STUCK_TIMES, StuckWatch } from '../../src/engine/StuckWatch';

const frame = (trailS: number, o: Partial<Parameters<StuckWatch['update']>[0]> = {}) => ({ dt: 1 / 60, trailS, crashed: false, live: true, level: 'expert' as const, multiplayer: false, ...o });

function sit(w: StuckWatch, seconds: number, at: number, o: Partial<Parameters<StuckWatch['update']>[0]> = {}): number {
  let rewinds = 0;
  for (let i = 0; i < Math.round(seconds * 60); i++) if (w.update(frame(at + Math.sin(i / 9) * 0.8, o))) rewinds++;
  return rewinds;
}

test('stuck in a gap floor: hint, then an automatic rewind (solo)', () => {
  const w = new StuckWatch();
  w.update(frame(150));
  assert.equal(sit(w, STUCK_TIMES.expert.hint - 0.2, 150), 0);
  assert.equal(w.hint, false);
  assert.equal(sit(w, 0.4, 150), 0);
  assert.equal(w.hint, true);
  assert.ok(w.rewindIn !== null && w.rewindIn > 0);
  assert.equal(sit(w, STUCK_TIMES.expert.rewind - STUCK_TIMES.expert.hint, 150), 1);
  assert.equal(w.hint, false, 'cleared after the rewind');
});

test('Easy is gentler: the hint and the rewind come sooner', () => {
  assert.ok(STUCK_TIMES.easy.hint < STUCK_TIMES.expert.hint && STUCK_TIMES.easy.rewind < STUCK_TIMES.expert.rewind);
  const w = new StuckWatch();
  w.update(frame(80, { level: 'easy' }));
  assert.equal(sit(w, STUCK_TIMES.easy.rewind + 0.1, 80, { level: 'easy' }), 1);
});

test('multiplayer: the hint only, never an automatic rewind', () => {
  const w = new StuckWatch();
  w.update(frame(200, { multiplayer: true }));
  assert.equal(sit(w, 30, 200, { multiplayer: true }), 0);
  assert.equal(w.hint, true);
  assert.equal(w.rewindIn, null);
});

test('riding on, a slow climb, crashes, pauses and finished runs never trigger it', () => {
  const w = new StuckWatch();
  let s = 10;
  for (let i = 0; i < 60 * 30; i++) assert.equal(w.update(frame((s += 1.2 / 60))), null, 'creeping on at 1.2 m/s');
  assert.equal(w.hint, false);
  for (const o of [{ crashed: true }, { live: false }]) {
    const v = new StuckWatch();
    assert.equal(sit(v, 30, 50, o), 0);
    assert.equal(v.hint, false);
  }
});

test('stuck again in the same hole after an automatic rewind: carried past it', () => {
  const w = new StuckWatch();
  w.update(frame(197));
  const acts: string[] = [];
  const sitAt = (at: number): void => {
    for (let i = 0; i < Math.round((STUCK_TIMES.expert.rewind + 0.5) * 60); i++) {
      const a = w.update(frame(at));
      if (a) acts.push(a);
    }
  };
  sitAt(197); // first time: rewind
  w.update(frame(180)); // rewound up the trail, rolls back into the same gap floor
  sitAt(198);
  assert.deepEqual(acts, ['rewind', 'past']);
  // Somewhere else later on: an ordinary rewind again.
  w.update(frame(400));
  acts.length = 0;
  sitAt(400);
  assert.deepEqual(acts, ['rewind']);
  // A new run forgets where the last one got stuck.
  w.newRun();
  w.update(frame(400));
  acts.length = 0;
  sitAt(400);
  assert.deepEqual(acts, ['rewind']);
});

test('crashing at the same spot again and again: carried past it on the third (solo only)', () => {
  const w = new StuckWatch();
  w.update(frame(250));
  assert.deepEqual([w.crashAt(254, false), w.crashAt(255, false), w.crashAt(253, false)], ['rewind', 'rewind', 'past']);
  assert.equal(w.crashAt(254, false), 'rewind', 'the count starts again after being carried past');
  assert.equal(w.crashAt(500, false), 'rewind', 'a crash somewhere else is a plain rewind');
  const m = new StuckWatch();
  for (let i = 0; i < 6; i++) assert.equal(m.crashAt(254, true), 'rewind', 'multiplayer: never carried past');
  // Crashes long apart do not add up.
  const slow = new StuckWatch();
  slow.update(frame(250));
  slow.crashAt(254, false);
  for (let i = 0; i < 130 * 60; i++) slow.update(frame(250 + (i / 60) * 3));
  slow.crashAt(254, false);
  assert.equal(slow.crashAt(254, false), 'rewind');
});

test('a manual rewind back up the trail starts the count again', () => {
  const w = new StuckWatch();
  w.update(frame(300));
  sit(w, STUCK_TIMES.expert.hint + 1, 300);
  assert.equal(w.hint, true);
  w.update(frame(284)); // rewound 16 m
  assert.equal(w.hint, false);
});
