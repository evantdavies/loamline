/**
 * Skills park: the trail layout, saved-progress validation, the lesson state machine (with a fake
 * engine), and a physics ride through every station with scripted input.
 * Run: node tests/tutorial/run.mjs
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EngineEvents } from '../../src/engine/EngineEvents';
import { createDefaultProfile } from '../../src/data/storage';
import { getZoneMeta, isZoneId, ZONES } from '../../src/data/zones';
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { BikePhysics } from '../../src/physics/BikePhysics';
import { CORE_STATIONS, SKILL_STATIONS, SKILLS_COMPLETE_REWARD, SKILLS_PARK_DESIGN, SkillStation } from '../../src/tutorial/SkillsPark';
import { readSkills, skillsCount, Tutorial, TutorialHost, MISSES_FOR_SKIP } from '../../src/tutorial/Tutorial';
import { buildWorld } from '../../src/world/WorldBuilder';
import { getZoneDesign } from '../../src/world/Zones';
import type { BikePhysicsState, InputState, PlayerProfile } from '../../src/types';

// ---------------------------------------------------------------------------------------------
test('park: stations in order, inside the trail, not overlapping, finish after the last', () => {
  assert.ok(SKILLS_PARK_DESIGN);
  const trail = SKILLS_PARK_DESIGN!.build();
  const finish = trail.markers.find((m) => m.kind === 'finish');
  assert.ok(finish, 'has a finish');
  let prevEnd = 0;
  for (const st of SKILL_STATIONS) {
    assert.ok(st.runIn >= prevEnd, `${st.id} starts after the previous station`);
    assert.ok(st.runIn < st.zoneStart || st.id === 'pedal', `${st.id} has a run-in`);
    assert.ok(st.zoneStart < st.zoneEnd, `${st.id} zone`);
    assert.ok(st.zoneEnd < finish!.s, `${st.id} before the finish`);
    prevEnd = st.zoneEnd;
  }
  assert.equal(SKILL_STATIONS.length, 14);
  assert.equal(CORE_STATIONS.length, 13);
  assert.deepEqual(
    SKILL_STATIONS.map((s) => s.id),
    ['pedal', 'berm', 'hop', 'pump', 'manual', 'stoppie', 'jump', 'whip', 'tabletop', 'barspin', 'nohander', 'spin', 'backflip', 'rewind']
  );
  assert.ok(SKILL_STATIONS.find((s) => s.id === 'backflip')!.optional);
  for (const st of SKILL_STATIONS) {
    for (const dev of ['keyboard', 'gamepad', 'touch'] as const) {
      assert.ok(st.controls[dev].length > 0 && st.tip[dev].length > 0, `${st.id} ${dev} text`);
    }
  }
});

test('park: a real zone, but not one of the nine trails', () => {
  assert.equal(ZONES.length, 9);
  assert.ok(!ZONES.some((z) => z.id === 'skills_park'));
  assert.ok(isZoneId('skills_park'));
  assert.equal(getZoneMeta('skills_park').id, 'skills_park');
  assert.equal(getZoneMeta('skills_park').challenges.length, 0);
  assert.equal(getZoneDesign('skills_park'), SKILLS_PARK_DESIGN);
});

test('saved progress: junk from storage is dropped, never thrown on', () => {
  const p = createDefaultProfile();
  const junk: unknown[] = [null, 5, 'x', [], ['pump'], { learned: 'pump' }, { learned: ['pump'] }, { learned: { pump: 'yes', nope: true, __proto__: { hop: true } } }];
  for (const j of junk) {
    (p as { skillsPark?: unknown }).skillsPark = j;
    const r = readSkills(p);
    assert.deepEqual(r.learned, {}, JSON.stringify(j));
    assert.equal(skillsCount(p).learned, 0);
  }
  (p as { skillsPark?: unknown }).skillsPark = { learned: { pump: true, hop: true, bogus: true, backflip: true }, rewarded: 'yes' };
  const r = readSkills(p);
  assert.deepEqual(Object.keys(r.learned).sort(), ['backflip', 'hop', 'pump']);
  assert.equal(r.rewarded, undefined);
  // Backflip is optional: it does not count toward n/13.
  assert.deepEqual(skillsCount(p), { learned: 2, total: 13 });
});

// ---------------------------------------------------------------------------------------------
// Lesson state machine with a fake engine.

function fakeState(): BikePhysicsState {
  return {
    trailS: 0, speed: 0, crashed: false, crashTimer: 0, grounded: true, onTrail: true, leanAngle: 0, brakeInput: 0,
    manualActive: false, manualTime: 0, stoppieActive: false, stoppieTime: 0,
  } as unknown as BikePhysicsState;
}

function rig() {
  const events = new EngineEvents();
  const state = fakeState();
  const profile = createDefaultProfile();
  const warps: Array<[number, number]> = [];
  let saves = 0;
  const host: TutorialHost & { mode: string; currentZoneId: 'skills_park' } = {
    events,
    physics: { state },
    profile,
    currentZoneId: 'skills_park',
    mode: 'riding',
    debugWarp: (s, speed) => {
      warps.push([s, speed]);
      state.trailS = s;
      state.speed = speed;
      state.crashed = false;
    },
  };
  const tut = new Tutorial(host, () => saves++);
  events.emit({ type: 'run_begin', zoneId: 'skills_park', race: false });
  const at = (s: number, n = 1) => {
    state.trailS = s;
    for (let i = 0; i < n; i++) tut.update(1 / 60);
  };
  return { events, state, profile, warps, tut, at, saves: () => saves };
}

const st = (id: string): SkillStation => SKILL_STATIONS.find((s) => s.id === id)!;

test('lesson: success from engine events, coins once, saved', () => {
  const r = rig();
  const hop = st('hop');
  r.at(hop.runIn + 1);
  assert.equal(r.tut.station?.id, 'hop');
  const coins0 = r.profile.mudCoins;
  r.events.emit({ type: 'log_clear', id: 'x' });
  assert.ok(r.tut.pass.done);
  assert.ok(r.tut.isLearned('hop'));
  assert.equal(r.profile.mudCoins, coins0 + hop.reward);
  assert.ok(r.saves() > 0);
  // Ride on: no miss, no warp.
  r.at(hop.zoneEnd + 2, 90);
  assert.equal(r.warps.length, 0);
  // Second time round: tick but no coins.
  r.events.emit({ type: 'run_begin', zoneId: 'skills_park', race: false });
  r.at(hop.runIn + 1);
  r.events.emit({ type: 'log_clear', id: 'x' });
  assert.equal(r.profile.mudCoins, coins0 + hop.reward);
  assert.equal(r.tut.flash?.coins, 0);
});

test('lesson: riding past without the move sends the bike back to the run-in, Skip after three', () => {
  const r = rig();
  const pump = st('pump');
  for (let i = 1; i <= MISSES_FOR_SKIP; i++) {
    r.at(pump.zoneStart + 3);
    r.at(pump.zoneEnd + 1, 2); // just past the zone
    assert.equal(r.tut.missesAt('pump'), i);
    assert.equal(r.tut.flash?.kind, 'miss');
    r.at(pump.zoneEnd + 2, 70); // wait for the return delay
    assert.deepEqual(r.warps[r.warps.length - 1], [pump.runIn, pump.runInSpeed], 'put back on the run-in, rolling');
    assert.equal(r.tut.station?.id, 'pump');
  }
  // Pumps after the third miss still count.
  r.at(pump.zoneStart + 2);
  r.events.emit({ type: 'pump', gain: 0.6 });
  r.events.emit({ type: 'pump', gain: 0.6 });
  assert.ok(r.tut.isLearned('pump'));
  assert.match(r.tut.flash!.text, /\+4 km\/h/);
});

test('lesson: Skip moves on and stops enforcing; learned moves are never forced', () => {
  const r = rig();
  const manual = st('manual');
  r.at(manual.runIn + 2);
  r.tut.skip();
  assert.equal(r.tut.station?.id, 'stoppie');
  assert.ok(!r.tut.enforced(manual));
  // Riding back over it does not bring you back.
  r.at(manual.zoneStart + 1);
  r.at(manual.zoneEnd + 1, 80);
  assert.equal(r.tut.missesAt('manual'), 0);
  // A learned station: not enforced, unless picked from the list.
  (r.profile as PlayerProfile).skillsPark = { learned: { berm: true } };
  assert.ok(!r.tut.enforced(st('berm')));
  r.tut.practice('berm');
  assert.ok(r.tut.enforced(st('berm')));
  assert.deepEqual(r.warps[r.warps.length - 1], [st('berm').runIn, st('berm').runInSpeed]);
});

test('lesson: a trick only counts once it is landed; a crash is a miss', () => {
  const r = rig();
  const whip = st('whip');
  r.at(whip.zoneStart + 2);
  r.events.emit({ type: 'trick', name: 'WHIP', points: 300 });
  assert.ok(!r.tut.pass.done);
  r.events.emit({ type: 'crash', reason: 'Landed sideways' });
  assert.equal(r.tut.missesAt('whip'), 1);
  r.state.crashed = true;
  r.state.crashTimer = 0.2;
  r.at(whip.zoneStart + 4, 30);
  assert.equal(r.warps.length, 0, 'waits for the crash to play out');
  r.state.crashTimer = 1.5;
  r.at(whip.zoneStart + 4, 2);
  assert.deepEqual(r.warps[r.warps.length - 1], [whip.runIn, whip.runInSpeed]);
  r.at(whip.zoneStart + 2);
  r.events.emit({ type: 'trick', name: 'WHIP', points: 300 });
  r.events.emit({ type: 'landing', quality: 'clean', impactSpeed: 3, airHeight: 1.2, airTime: 0.7, isDrop: false, banked: 300 });
  assert.ok(r.tut.isLearned('whip'));
});

test('lesson: rewind station, completion bonus once, optional backflip never forced', () => {
  const r = rig();
  const learned: Record<string, boolean> = {};
  for (const s of CORE_STATIONS) if (s.id !== 'rewind') learned[s.id] = true;
  r.profile.skillsPark = { learned };
  const coins0 = r.profile.mudCoins;
  // Backflip: ride straight past, nothing happens.
  const bf = st('backflip');
  r.at(bf.zoneStart + 1);
  r.at(bf.zoneEnd + 1, 80);
  assert.equal(r.warps.length, 0);
  // Rewind straight after a crash does not count; a deliberate one does.
  const rw = st('rewind');
  r.at(rw.zoneStart + 5);
  r.events.emit({ type: 'crash', reason: 'x' });
  r.events.emit({ type: 'rewind' });
  assert.ok(!r.tut.isLearned('rewind'));
  r.at(rw.zoneStart + 5, 200);
  r.events.emit({ type: 'rewind' });
  assert.ok(r.tut.isLearned('rewind'));
  assert.equal(r.profile.mudCoins, coins0 + rw.reward + SKILLS_COMPLETE_REWARD);
  assert.equal(r.tut.flash?.kind, 'complete');
  assert.equal(skillsCount(r.profile).learned, 13);
  r.events.emit({ type: 'finish', stats: {} as never, newRecord: false, race: false });
  assert.ok(r.tut.finished);
});

test('lesson: idle outside the park', () => {
  const r = rig();
  (r as unknown as { tut: { host: { currentZoneId: string } } }).tut.host.currentZoneId = 'honey_run';
  r.at(st('pump').zoneEnd + 5, 120);
  assert.equal(r.warps.length, 0);
  r.events.emit({ type: 'pump', gain: 1 });
  assert.ok(!r.tut.isLearned('pump'));
});

// ---------------------------------------------------------------------------------------------
// Real physics on the real park: place the bike on each run-in and do the move with scripted input.

test('physics: every station can be passed with scripted input (starter bike)', () => {
  const world = buildWorld('skills_park');
  const trail = world.trail;
  const spec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  const events = new EngineEvents();
  const physics = new BikePhysics(spec, {
    onHop: (c) => events.emit({ type: 'hop', charge: c }),
    onPumpBoost: (g) => events.emit({ type: 'pump', gain: g }),
    onTrick: (name, points) => events.emit({ type: 'trick', name, points }),
    onManualComplete: (time, dist) => events.emit({ type: 'manual', time, dist }),
    onStoppieComplete: (time) => events.emit({ type: 'stoppie', time }),
    onLanding: (quality, impactSpeed, airHeight, airTime, isDrop) =>
      events.emit({ type: 'landing', quality, impactSpeed, airHeight, airTime, isDrop, banked: 0 }),
    onCrash: (reason) => events.emit({ type: 'crash', reason }),
    onBump: () => {},
  });
  const profile = createDefaultProfile();
  const host: TutorialHost = {
    events,
    physics,
    profile,
    currentZoneId: 'skills_park',
    mode: 'riding',
    debugWarp: (s, speed) => {
      const pose = trail.poseAt(s);
      const g = world.sampleGround(pose.x, pose.z, 1e6);
      physics.reset(pose.x, g.height + 0.02, pose.z, pose.yaw, speed);
    },
  };
  const tut = new Tutorial(host, () => {});
  const blank: InputState = {
    throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0, pumpHeld: false,
    barspinPressed: false, tabletopHeld: false, noHandHeld: false, cameraTogglePressed: false, checkpointPressed: false,
    restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0,
  };
  const steerTo = (s: BikePhysicsState): number => {
    const look = trail.poseAt(Math.max(0, s.trailS) + 6 + Math.abs(s.speed) * 0.55);
    let err = Math.atan2(look.x - s.x, look.z - s.z) - s.yaw;
    while (err > Math.PI) err -= 2 * Math.PI;
    while (err < -Math.PI) err += 2 * Math.PI;
    return Math.max(-1, Math.min(1, err * 2.6));
  };
  type Mem = { fast?: boolean; b?: boolean };
  /** Trail distance of the lip of the jump in a station. */
  const lipOf = (st: SkillStation): number => {
    const f = trail.feats.find((x) => x.lipAt !== undefined && x.s0 >= st.zoneStart - 0.5 && x.s0 < st.zoneEnd);
    return f ? f.s0 + (f.lipAt ?? 0) : st.zoneStart;
  };
  const policy: Record<string, (s: BikePhysicsState, st: SkillStation, m: Mem) => Partial<InputState>> = {
    pedal: (s, _st, m) => {
      if (!m.fast && s.speed < 5) return { throttle: 1 };
      m.fast = true;
      return { brake: 1 };
    },
    berm: (s, st) => ({ throttle: s.speed < 6 ? 1 : 0, lean: s.trailS > st.zoneStart - 3 ? 1 : 0 }),
    pump: (s, st) => {
      if (s.trailS < st.zoneStart) return { throttle: s.speed < 6.5 ? 1 : 0 };
      const ahead = world.sampleGround(s.x + Math.sin(s.yaw) * 0.6, s.z + Math.cos(s.yaw) * 0.6, s.y + 1).height;
      const here = world.sampleGround(s.x, s.z, s.y + 1).height;
      return { pumpHeld: ahead < here - 0.005 };
    },
    manual: (s, st) => (s.trailS < st.zoneStart ? {} : { pitch: s.pivotMode !== 'rear' || s.balance < 0.8 ? 1 : 0 }),
    stoppie: (s, st) => (s.trailS < st.zoneStart ? { throttle: s.speed < 7 ? 1 : 0 } : { pitch: -1, brake: 1 }),
    jump: () => ({}),
    // As the card teaches it: lean on the last of the lip, the bars the same way once in the air, let
    // go of both at about the top of the jump. (The whip builds through the first half of the air and
    // comes back through the second; it is only banked once landed straight.)
    whip: (s, st) => {
      const toLip = (lipOf(st) - s.trailS) / Math.max(1, s.speed);
      if (s.grounded) return toLip > 0 && toLip < 0.25 ? { lean: -1 } : {};
      return s.airTime < 0.45 ? { lean: -1, steer: -1 } : {};
    },
    tabletop: (s) => (!s.grounded && s.airTime > 0.05 && s.airTime < 0.45 ? { tabletopHeld: true } : {}),
    barspin: (s, _st, m) => {
      if (!s.grounded && s.airTime > 0.04 && !m.b) {
        m.b = true;
        return { barspinPressed: true };
      }
      return {};
    },
    nohander: (s) => (!s.grounded && s.airTime > 0.15 && s.airTime < 0.55 ? { noHandHeld: true } : {}),
    // Pump and lean together in the air (steering and leaning the same way is a whip, not a spin).
    spin: (s) => (!s.grounded && s.airTime > 0.02 && s.airTime < 0.3 ? { pumpHeld: true, lean: 1 } : {}),
    // Hold back in the air until BACKFLIP fires, then let go so the bike levels out.
    backflip: (s) => (!s.grounded && !tut.pass.trickPending && !tut.pass.done ? { pitch: 1 } : {}),
  };
  const results: string[] = [];
  for (const st of SKILL_STATIONS) {
    const pol = policy[st.id];
    if (!pol) continue; // hop needs the engine's log check; rewind needs the engine's R handling (both covered in the browser run)
    events.emit({ type: 'run_begin', zoneId: 'skills_park', race: false });
    tut.practice(st.id);
    const m: Mem = {};
    let t = 0;
    let air = 0;
    while (t < 30 && !tut.isLearned(st.id)) {
      const s = physics.state;
      const inp = { ...blank, steer: steerTo(s), ...(s.crashed ? {} : pol(s, st, m)) };
      physics.step(1 / 120, inp, world);
      tut.update(1 / 120);
      t += 1 / 120;
      if (!physics.state.grounded) air = Math.max(air, physics.state.airTime);
    }
    results.push(`${st.id}:${tut.isLearned(st.id) ? 'ok' : 'FAIL'}(${t.toFixed(1)}s, misses ${tut.missesAt(st.id)}${air > 0.3 ? `, air ${air.toFixed(2)} s` : ''})`);
    // Room for the move: the trick jumps give the air the trick needs (a whip about 0.75 s with the
    // lean set up on the lip, a tabletop 0.8 s to lay flat and stand back up), the big ones more.
    const need = st.id === 'jump' ? 0.6 : st.id === 'spin' || st.id === 'backflip' ? 1.15 : st.id === 'whip' || st.id === 'tabletop' || st.id === 'barspin' || st.id === 'nohander' ? 0.85 : 0;
    if (need > 0) assert.ok(air >= need, `${st.id}: ${air.toFixed(2)} s of air, wants ${need} s`);
  }
  console.log(results.join('  '));
  for (const r of results) assert.match(r, /:ok/, r);
});
