import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  allConditionCodes,
  applyConditionPhysics,
  conditionLimits,
  conditionTheme,
  dailyConditionRaw,
  describeCondition,
  formatCondition,
  limitCondition,
  parseCondition,
  STANDARD_CODE,
  WindField,
  type Condition,
} from '../../src/world/Conditions';
import { THEMES } from '../../src/world/Themes';
import { buildWorld } from '../../src/world/WorldBuilder';
import { condPrefs, condRecord, homeCondition, isHome, MAX_COND_RECORDS, recordConditionFinish, rideCondition, setPick } from '../../src/ui/conditionsStore';
import { dailyZoneId } from '../../src/world/TrailGen';
import type { PlayerProfile } from '../../src/types';

const profile = (): PlayerProfile => ({ bestTimes: { honey_run: 60 }, bestScores: {}, completedChallenges: {}, collectedTags: {} } as unknown as PlayerProfile);

test('text form: every condition round-trips; junk and non-canonical spellings are refused', () => {
  let n = 0;
  for (let wet = 0; wet <= 2; wet++)
    for (let wind = 0; wind <= 2; wind++)
      for (let dir = 0; dir < (wind ? 8 : 1); dir++)
        for (let light = 0; light <= 2; light++)
          for (let fog = 0; fog <= 2; fog++) {
            const c = { wet, wind, dir, light, fog } as Condition;
            const code = formatCondition(c);
            assert.match(code, /^1\d{5}$/);
            assert.deepEqual(parseCondition(code), c);
            n++;
          }
  assert.equal(n, 3 * (1 + 16) * 9);
  assert.equal(STANDARD_CODE, '100000');
  for (const bad of ['', '1', '200000', '130000', '100100', '1000000', ' 100000', '10000a', null, 100000, {}, undefined]) assert.equal(parseCondition(bad), null, String(bad));
  assert.equal(describeCondition('122200'), 'Wet, strong crosswind from the left');
  assert.equal(describeCondition('100000'), 'Standard conditions');
});

test('trail of the day: the same for everyone, mostly mild, now and then nasty', () => {
  assert.equal(dailyConditionRaw(20261210), dailyConditionRaw(20261210));
  assert.equal(dailyConditionRaw(20251203), STANDARD_CODE, 'days before conditions existed stay standard');
  let std = 0, nasty = 0;
  const days = 3650;
  for (let i = 0; i < days; i++) {
    const t = new Date(Date.UTC(2027, 0, 1 + i));
    const ymd = t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate();
    const c = parseCondition(dailyConditionRaw(ymd))!;
    assert.ok(c);
    if (dailyConditionRaw(ymd) === STANDARD_CODE) std++;
    if (c.wet === 2 && (c.wind === 2 || c.fog === 2 || c.light === 2)) nasty++;
  }
  assert.ok(std / days > 0.22 && std / days < 0.4, `standard share ${std / days}`);
  assert.ok(nasty / days > 0.04 && nasty / days < 0.16, `nasty share ${nasty / days}`);
});

test('limits: a night trail gets no dusk or night; night keeps fog to a haze; the skills park never changes', () => {
  const night = conditionLimits('night_shift', 'night');
  assert.equal(limitCondition('100020', night), STANDARD_CODE);
  assert.equal(limitCondition('100012', conditionLimits('honey_run', 'meadow')), '100012');
  assert.equal(limitCondition('100022', conditionLimits('honey_run', 'meadow')), '100021');
  assert.deepEqual(allConditionCodes(conditionLimits('skills_park', 'meadow')), [STANDARD_CODE]);
  for (const code of allConditionCodes(conditionLimits('red_mesa', 'mesa'))) assert.equal(limitCondition(code, conditionLimits('red_mesa', 'mesa')), code);
});

test('physics: standard is the untouched world; wet lowers grip by surface; the wind is a pure function', () => {
  const w = buildWorld('mossback');
  const base = w.sampleGround;
  applyConditionPhysics(w, '120000');
  assert.notEqual(w.sampleGround, base);
  // Find a timber deck and plain dirt on the trail.
  const grip = (surface: string): [number, number] | null => {
    for (let s = 20; s < w.trail.length; s += 1.5) {
      const p = w.trail.poseAt(s);
      const g0 = base(p.x, p.z, 1e6);
      if (g0.surface !== surface) continue;
      return [g0.grip, w.sampleGround(p.x, p.z, 1e6).grip];
    }
    return null;
  };
  const dirt = grip('dirt')!;
  const wood = grip('wood')!;
  assert.ok(dirt && wood);
  assert.ok(wood[1] / wood[0] < dirt[1] / dirt[0], 'wet timber loses more grip than wet dirt');
  applyConditionPhysics(w, STANDARD_CODE);
  assert.equal(w.sampleGround, base, 'standard puts the original sampler back');
  assert.equal(w.wind, undefined);

  applyConditionPhysics(w, '102200');
  const wind = w.wind!;
  assert.ok(wind);
  wind.t = 12.5;
  wind.sample(0, 0, 300);
  const a = [wind.wx, wind.wz];
  wind.sample(0, 0, 10);
  wind.sample(0, 0, 300);
  assert.deepEqual([wind.wx, wind.wz], a, 'same place and clock, same gust');
  const red = buildWorld('red_mesa');
  const mesa = new WindField(red.trail, 'mesa', red.terrain.heightAt, parseCondition('102200')!, 1);
  const forest = new WindField(w.trail, 'forest', w.terrain.heightAt, parseCondition('102200')!, 1);
  assert.ok(mesa.mean > forest.mean * 2, `open desert windier than forest (${mesa.mean.toFixed(2)} vs ${forest.mean.toFixed(2)})`);
});

test('look: standard is the theme itself; fog never hides the next 150 m', () => {
  const th = THEMES.meadow;
  assert.equal(conditionTheme(th, STANDARD_CODE), th);
  for (const code of ['100002', '120002', '100012', '122222'.slice(0, 6)]) {
    const c = parseCondition(code);
    if (!c) continue;
    assert.ok(conditionTheme(th, code).fogFar >= 150, code);
  }
  assert.ok(conditionTheme(th, '100020').night);
});

test('records: other conditions keep their own bounded best, never the standard records', () => {
  const p = profile();
  const r1 = recordConditionFinish(p, 'honey_run', '122200', 70.123, 500);
  assert.ok(r1.newBest && r1.bonus > 0);
  assert.equal(p.bestTimes.honey_run, 60, 'standard best untouched');
  assert.equal(condRecord(p, 'honey_run', '122200')!.t, 70.12);
  const r2 = recordConditionFinish(p, 'honey_run', '122200', 75, 900);
  assert.ok(!r2.newBest);
  assert.equal(condRecord(p, 'honey_run', '122200')!.s, 900, 'best score kept separately');
  for (let i = 0; i < MAX_COND_RECORDS + 20; i++) recordConditionFinish(p, `gen:x${i}` as never, '110000', 50 + i, 1, 1000 + i);
  assert.equal(Object.keys(p.condRecords!).length, MAX_COND_RECORDS);
  // Junk from storage is dropped.
  (p as unknown as { condRecords: unknown }).condRecords = { 'a|zzz': { t: 1 }, 'honey_run|120000': { t: -1 }, 'honey_run|110000': { t: 61, s: 'x', d: 0 }, x: 4 };
  assert.deepEqual(Object.keys(condRecord(p, 'honey_run', '110000') ? p.condRecords! : {}), ['honey_run|110000']);
  (p as unknown as { conditions: unknown }).conditions = { picks: { honey_run: 'nope', red_mesa: '102200' }, random: 'chaos' };
  const prefs = condPrefs(p);
  assert.deepEqual(prefs.picks, { red_mesa: '102200' });
  assert.equal(prefs.random, 'standard');
});

test('which condition a ride uses: standard by default, the pick, the daily its own', () => {
  const p = profile();
  assert.equal(rideCondition(p, 'honey_run'), STANDARD_CODE);
  setPick(p, 'honey_run', '120010');
  assert.equal(rideCondition(p, 'honey_run'), '120010');
  assert.ok(!isHome('honey_run', '120010'));
  setPick(p, 'night_shift', '100020');
  assert.equal(rideCondition(p, 'night_shift'), STANDARD_CODE, 'night trail: no extra night');
  const daily = dailyZoneId(Date.UTC(2026, 11, 31));
  assert.equal(rideCondition(p, daily), homeCondition(daily));
  assert.ok(isHome(daily, homeCondition(daily)));
  assert.equal(rideCondition(p, 'skills_park'), STANDARD_CODE);
});
