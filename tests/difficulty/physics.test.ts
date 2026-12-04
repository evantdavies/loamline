// Rider levels, physics side: Easy is the shipped handling, the harder levels punish overshooting a
// jump and riding beside the trail, and every built-in trail can still be ridden clean on Expert.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { ZONES } from '../../src/data/zones';
import { BikePhysics } from '../../src/physics/BikePhysics';
import { DIFFICULTIES, RIDE_TUNING, cleanDifficulty, levelsCoveredBy, medalTimesFor, type Difficulty } from '../../src/physics/Difficulty';
import type { InputState } from '../../src/types';
import { buildWorld } from '../../src/world/WorldBuilder';
import type { WorldData } from '../../src/world/ZoneStructures';

const BLANK = {
  throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0, pumpHeld: false,
  barspinPressed: false, tabletopHeld: false, cameraTogglePressed: false, checkpointPressed: false, restartPressed: false,
  setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0,
} as unknown as InputState;

interface Ride {
  time: number;
  crashes: string[];
  heavy: number; // landings that cost speed
  finished: boolean;
}

const worlds = new Map<string, WorldData>();
const worldOf = (zone: string): WorldData => {
  let w = worlds.get(zone);
  if (!w) worlds.set(zone, (w = buildWorld(zone as never)));
  return w;
};

/**
 * Autopilot down a trail. `jumpSpeed` > 0 brakes to about that speed for every lip (a rider judging
 * speed); 0 rides flat out. `lat` rides that many metres to the side of the line.
 */
function ride(zone: string, level: Difficulty, opts: { bike?: number; jumpSpeed?: number; lat?: number } = {}): Ride {
  const w = worldOf(zone);
  const trail = w.trail;
  const spec = getEffectiveBikeSpec(BIKES[opts.bike ?? 0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  const jv = opts.jumpSpeed ?? 0;
  const lat = opts.lat ?? 0;
  const lips: number[] = [];
  for (const f of (trail as unknown as { feats: { s0: number; lipAt?: number }[] }).feats) if (f.lipAt !== undefined) lips.push(f.s0 + f.lipAt);
  for (const st of w.structures) {
    if (st.kind !== 'kicker') continue;
    const m = trail.locate(st.x, st.z, 20);
    if (m) lips.push(m.s + st.length / 2);
  }
  const out: Ride = { time: 0, crashes: [], heavy: 0, finished: false };
  const p = new BikePhysics(spec, {
    onHop() {}, onPumpBoost() {}, onTrick() {}, onManualComplete() {}, onStoppieComplete() {},
    onLanding(_q, _into, _h, _t, _drop, heavy) {
      if ((heavy ?? 0) > 0) out.heavy++;
    },
    onCrash(reason) {
      out.crashes.push(reason);
    },
  });
  p.setDifficulty(level);
  p.reset(w.spawn.x, w.spawn.y, w.spawn.z, w.spawn.yaw);
  const finishS = w.checkpoints[w.checkpoints.length - 1].s;
  const dt = 1 / 60;
  let lastS = 0;
  let hop = 0;
  while (out.time < 400) {
    const s = p.state;
    if (s.crashed) {
      if (s.crashTimer > 1) {
        const rs = lastS + 14;
        const pose = trail.poseAt(rs, trail.laneAim(rs, 'safe', 0));
        p.reset(pose.x, w.sampleGround(pose.x, pose.z, 1e6).height + 0.02, pose.z, pose.yaw, 7);
        lastS = rs;
        out.time += 3;
      } else {
        p.step(dt, BLANK, w);
        out.time += dt;
      }
      continue;
    }
    const curS = s.trailS >= 0 ? s.trailS : lastS;
    lastS = curS;
    if (curS >= finishS + 2) {
      out.finished = true;
      break;
    }
    const sAhead = Math.max(0, curS) + 6 + Math.abs(s.speed) * 0.55;
    const look = trail.poseAt(sAhead, trail.laneAim(sAhead, 'safe', sAhead - curS) + lat);
    let err = Math.atan2(look.x - s.x, look.z - s.z) - s.yaw;
    while (err > Math.PI) err -= 2 * Math.PI;
    while (err < -Math.PI) err += 2 * Math.PI;
    const steer = Math.max(-1, Math.min(1, err * 2.6));
    let target = 30;
    if (jv > 0) {
      for (const L of lips) {
        const d = L - curS;
        if (d < -1 || d > 60) continue;
        target = Math.min(target, Math.sqrt(jv * jv + 2 * 4.5 * Math.max(0, d - 2)));
      }
    }
    const inp = { ...BLANK, steer, lean: s.grounded && Math.abs(steer) > 0.35 ? steer : 0, throttle: s.speed < target ? 1 : 0, brake: s.speed > target + 0.5 ? 0.7 : 0 } as InputState;
    for (const lg of w.hopLogs) {
      const tHit = (lg.s - curS) / Math.max(1, s.speed);
      if (tHit > 0.22 && tHit < 0.75) {
        hop = Math.min(1, hop + 2.6 / 60);
        inp.hopHeld = true;
        inp.hopCharge = hop;
      } else if (tHit <= 0.22 && tHit > 0.08 && hop > 0) {
        inp.hopJustReleased = true;
        inp.hopCharge = hop;
        hop = 0;
      }
    }
    p.step(dt, inp, w);
    out.time += dt;
  }
  return out;
}

const FAST_BIKE = BIKES.length - 1;

test('Easy is the shipped handling: its numbers are the original constants', () => {
  assert.deepEqual(RIDE_TUNING.easy, {
    landHardBase: 12.5,
    landHardStab: 2.2,
    landHeavyFrom: 1,
    landHeavyLoss: 0,
    landDropEase: 0,
    landNoseDown: 0.62,
    landNoseUp: 0.86,
    landSideways: 0.85,
    roughDrag: 0,
    roughReach: 0,
    roughGrip: 1,
    lostBeyond: 99,
    lostAfter: 99,
    lostNoTrail: 2.5,
    obstacleCrash: 5.5,
  });
});

test('each level is at least as strict as the one before it', () => {
  for (let i = 1; i < DIFFICULTIES.length; i++) {
    const a = RIDE_TUNING[DIFFICULTIES[i - 1]];
    const b = RIDE_TUNING[DIFFICULTIES[i]];
    for (const stab of [1, 1.6, 2.2]) {
      const lim = (t: typeof a, drop: boolean): number => (t.landHardBase + stab * t.landHardStab) * (drop ? 1 + t.landDropEase : 1);
      assert.ok(lim(b, false) <= lim(a, false), 'jump landing limit');
      assert.ok(lim(b, true) <= lim(a, true), 'drop landing limit');
      assert.ok(lim(b, false) * b.landHeavyFrom <= lim(a, false) * a.landHeavyFrom, 'heavy landing threshold');
    }
    assert.ok(b.landNoseDown <= a.landNoseDown && b.landNoseUp <= a.landNoseUp && b.landSideways <= a.landSideways);
    assert.ok(b.roughGrip <= a.roughGrip && b.lostBeyond <= a.lostBeyond && b.lostAfter <= a.lostAfter && b.lostNoTrail <= a.lostNoTrail);
    assert.ok(b.obstacleCrash <= a.obstacleCrash);
    for (const off of [0.5, 1, 2, 4, 8]) assert.ok(b.roughDrag * Math.min(off, b.roughReach) >= a.roughDrag * Math.min(off, a.roughReach), `rough drag at ${off} m`);
  }
});

test('helpers: unknown levels are Easy, a run counts for its level and every easier one, medal times never tighten', () => {
  assert.equal(cleanDifficulty('expert'), 'expert');
  for (const bad of [undefined, null, 3, 'EXPERT', 'hard', {}, []]) assert.equal(cleanDifficulty(bad), 'easy');
  assert.deepEqual(levelsCoveredBy('easy'), ['easy']);
  assert.deepEqual(levelsCoveredBy('expert'), ['easy', 'normal', 'expert']);
  const m = { gold: 55, silver: 61, bronze: 73 };
  assert.equal(medalTimesFor(m, 'easy'), m);
  let prev = m;
  for (const d of DIFFICULTIES.slice(1)) {
    const t = medalTimesFor(m, d);
    assert.ok(t.gold >= prev.gold && t.silver >= prev.silver && t.bronze >= prev.bronze);
    assert.ok(t.gold < t.silver && t.silver < t.bronze);
    prev = t;
  }
});

test('every built-in trail can be ridden clean on Expert and Normal when speed is judged', () => {
  for (const z of ZONES) {
    for (const level of ['normal', 'expert'] as const) {
      const r = ride(z.id, level, { jumpSpeed: 12 });
      assert.ok(r.finished, `${z.id} ${level}: did not finish`);
      assert.deepEqual(r.crashes, [], `${z.id} ${level}: crashed`);
    }
  }
});

test('flat out on the fastest bike: Easy forgives every landing, Normal makes them cost speed, Expert ends the run', () => {
  for (const zone of ['honey_run', 'red_mesa']) {
    const easy = ride(zone, 'easy', { bike: FAST_BIKE });
    const normal = ride(zone, 'normal', { bike: FAST_BIKE });
    const expert = ride(zone, 'expert', { bike: FAST_BIKE });
    assert.deepEqual(easy.crashes, [], `${zone} easy`);
    assert.equal(easy.heavy, 0, `${zone} easy: no heavy landings`);
    assert.ok(normal.heavy + normal.crashes.length >= 2, `${zone} normal: overshoots are punished`);
    assert.ok(expert.crashes.filter((c) => c === 'Landed too flat').length >= 2, `${zone} expert: overshoots crash`);
    assert.ok(normal.time > easy.time && expert.time > normal.time, `${zone}: slower the harder it gets`);
  }
});

test('riding beside the trail is free on Easy, slow on Normal and ends the run on Expert', () => {
  const on = ride('honey_run', 'easy', { jumpSpeed: 12 });
  const easy = ride('honey_run', 'easy', { jumpSpeed: 12, lat: 7 });
  const normal = ride('honey_run', 'normal', { jumpSpeed: 12, lat: 7 });
  const expert = ride('honey_run', 'expert', { jumpSpeed: 12, lat: 7 });
  assert.ok(easy.time < on.time * 1.2, 'easy barely notices');
  assert.ok(normal.time > on.time * 1.3, 'normal is much slower in the rough');
  assert.ok(expert.crashes.includes('Left the trail'), 'expert loses the trail');
  // Further out still, Normal loses the trail as well.
  assert.ok(ride('honey_run', 'normal', { jumpSpeed: 12, lat: 10 }).crashes.includes('Left the trail'));
  assert.ok(!ride('honey_run', 'easy', { jumpSpeed: 12, lat: 10 }).crashes.includes('Left the trail'));
});
