import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDefaultProfile } from '../../src/data/storage';
import { genState, KEEP_GEN_RECORDS, liveStreak, nextYmd, recordDailyFinish, touchGenTrail } from '../../src/ui/trailsStore';
import { randomZoneId } from '../../src/world/TrailGen';

test('records for generated trails are capped; built-in records are never pruned', () => {
  const p = createDefaultProfile();
  p.bestTimes.honey_run = 50;
  p.completedChallenges.hr_1 = true;
  p.collectedTags.honey_run_bell_1 = true;
  const ids: string[] = [];
  for (let i = 0; i < KEEP_GEN_RECORDS + 15; i++) {
    const id = randomZoneId(() => i / 100);
    ids.push(id);
    touchGenTrail(p, id);
    (p.bestTimes as Record<string, number>)[id] = 60 + i;
    p.completedChallenges[`${id}#finish`] = true;
    p.collectedTags[`${id}_bell_1`] = true;
  }
  touchGenTrail(p, ids[ids.length - 1]);
  const genKeys = Object.keys(p.bestTimes).filter((k) => k.startsWith('gen:'));
  assert.equal(genKeys.length, KEEP_GEN_RECORDS);
  assert.ok(!(ids[0] in p.bestTimes));
  assert.ok(ids[ids.length - 1] in p.bestTimes);
  assert.equal(Object.keys(p.completedChallenges).filter((k) => k.startsWith('gen:')).length, KEEP_GEN_RECORDS);
  assert.equal(Object.keys(p.collectedTags).filter((k) => k.startsWith('gen:')).length, KEEP_GEN_RECORDS);
  assert.equal(p.bestTimes.honey_run, 50);
  assert.equal(p.completedChallenges.hr_1, true);
  assert.equal(p.collectedTags.honey_run_bell_1, true);
});

test('a corrupt profile block is repaired, not trusted', () => {
  const p = createDefaultProfile();
  (p as unknown as { genTrails: unknown }).genTrails = { streak: -4, lastDaily: 'x', recent: ['gen:1.nope', 7, 'gen:1.d20261203'], endless: { difficulty: 99, style: 'q' } };
  const g = genState(p);
  assert.equal(g.streak, 0);
  assert.equal(g.lastDaily, 0);
  assert.deepEqual(g.recent, ['gen:1.d20261203']);
  assert.equal(g.endless?.difficulty, 3);
  assert.equal(g.endless?.style, 'x');
});

test('daily streak and one reward per day', () => {
  const p = createDefaultProfile();
  const c0 = p.mudCoins;
  assert.equal(nextYmd(20261231), 20270101);
  assert.equal(nextYmd(20280228), 20280229);
  let r = recordDailyFinish(p, 20261203, 20261203);
  assert.equal(r.streak, 1);
  assert.ok(r.reward > 0);
  assert.equal(recordDailyFinish(p, 20261203, 20261203).reward, 0, 'second finish the same day pays nothing');
  r = recordDailyFinish(p, 20261204, 20261204);
  assert.equal(r.streak, 2);
  assert.ok(r.reward > 150, 'streak bonus');
  assert.equal(liveStreak(p, 20261205), 2, 'still alive the next day');
  assert.equal(liveStreak(p, 20261206), 0, 'missed a day');
  r = recordDailyFinish(p, 20261206, 20261206);
  assert.equal(r.streak, 1);
  assert.equal(recordDailyFinish(p, 20261101, 20261206).reward, 0, 'an old daily link does not pay');
  assert.equal(genState(p).bestStreak, 2);
  assert.ok(p.mudCoins > c0);
});
