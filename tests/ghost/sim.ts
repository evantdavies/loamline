// Rides a real trail with the same autopilot as GameEngine.debugSim (real world, real physics) and
// records frames like ReplayRecorder does (20 Hz), so codec tests run on genuine trajectories.
import { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
import { BikePhysics } from '../../src/physics/BikePhysics';
import type { InputState, ReplayFrame, ZoneId } from '../../src/types';
import { buildWorld } from '../../src/world/WorldBuilder';

const blank: InputState = {
  throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0,
  pumpHeld: false, barspinPressed: false, tabletopHeld: false, noHandHeld: false, cameraTogglePressed: false,
  checkpointPressed: false, restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false,
  pausePressed: false, usingGamepad: false, tiltAngleDeg: 0,
};

const wrapPi = (a: number): number => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};

export interface SimRun {
  zoneId: ZoneId;
  time: number;
  frames: ReplayFrame[];
  finished: boolean;
  finishS: number;
  world: ReturnType<typeof buildWorld>;
}

export function rideTrail(zoneId: ZoneId, cap = 12, maxSeconds = 240): SimRun {
  const w = buildWorld(zoneId);
  const spec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  let crashed = false;
  const p = new BikePhysics(spec, {
    onHop() {}, onPumpBoost() {}, onTrick() {}, onManualComplete() {}, onStoppieComplete() {}, onBump() {},
    onLanding() {},
    onCrash() { crashed = true; },
  });
  const sp = w.spawn;
  p.reset(sp.x, sp.y, sp.z, sp.yaw);
  const finishS = w.checkpoints[w.checkpoints.length - 1].s;
  const frames: ReplayFrame[] = [];
  const dt = 1 / 60;
  let t = 0;
  let started = false;
  let acc = 0;
  let hop = 0;
  let lastSafe = 3;
  let crashTimer = 0;
  for (let i = 0; i < maxSeconds * 60; i++) {
    const s = p.state;
    const o: InputState = { ...blank };
    const sAhead = Math.max(0, s.trailS) + 6 + Math.abs(s.speed) * 0.55;
    // Same aim as GameEngine.debugSim: the safe lane where the trail splits.
    const tr = w.trail as unknown as { laneAim?: (s: number, pref: string, look: number) => number };
    const lat = typeof tr.laneAim === 'function' ? tr.laneAim(sAhead, 'safe', sAhead - s.trailS) : 0;
    const look = w.trail.poseAt(sAhead, lat);
    const err = wrapPi(Math.atan2(look.x - s.x, look.z - s.z) - s.yaw);
    o.steer = Math.max(-1, Math.min(1, err * 2.6));
    o.lean = s.grounded && Math.abs(o.steer) > 0.35 ? o.steer : 0;
    o.throttle = s.speed < cap ? 1 : 0;
    for (const lg of w.hopLogs) {
      const tHit = (lg.s - s.trailS) / Math.max(1, s.speed);
      if (tHit > 0.22 && tHit < 0.75) {
        hop = Math.min(1, hop + 2.6 / 60);
        o.hopHeld = true;
        o.hopCharge = hop;
      } else if (tHit <= 0.22 && tHit > 0.08 && hop > 0) {
        o.hopJustReleased = true;
        o.hopCharge = hop;
        hop = 0;
      }
    }
    p.step(dt, o, w);
    if (crashed) {
      crashTimer += dt;
      if (crashTimer > 2.1) {
        // Rewind exactly like GameEngine.respawnAtCheckpoint: back to the run-in of any feature,
        // split (whose centreline is the island) or structure.
        const tr = w.trail as unknown as { splitSafeS?: (s: number) => number };
        let rs = Math.max(3, lastSafe);
        for (let pass = 0; pass < 3; pass++) {
          for (const f of w.trail.feats) if (rs > f.s0 - 12 && rs < f.s0 + f.len + 4) rs = Math.max(3, f.s0 - 14);
          if (typeof tr.splitSafeS === 'function') rs = tr.splitSafeS(rs);
          for (const st of w.structures) {
            if (st.id === 'start_deck') continue;
            const m = w.trail.locate(st.x, st.z, 20);
            if (m && rs > m.s - st.length * 0.5 - 10 && rs < m.s + st.length * 0.5 + 4) rs = Math.max(3, m.s - st.length * 0.5 - 12);
          }
        }
        const pose = w.trail.poseAt(rs);
        p.reset(pose.x, w.sampleGround(pose.x, pose.z, 1e6).height + 0.02, pose.z, pose.yaw, rs > 14 ? 7.5 : 0);
        crashed = false;
        crashTimer = 0;
      }
    } else if (s.grounded && s.trailS > lastSafe) lastSafe = s.trailS;
    if (!started && s.trailS > 4) started = true;
    if (!started) continue;
    t += dt;
    acc += dt;
    if (acc >= 0.05) {
      acc -= 0.05;
      const r3 = (v: number): number => Math.round(v * 1000) / 1000;
      frames.push({
        t: Math.round(t * 100) / 100, x: r3(s.x), y: r3(s.y), z: r3(s.z), yaw: r3(s.yaw), pitch: r3(s.pitch), roll: r3(s.roll),
        steer: 0, lean: 0, fc: 0, rc: 0, ws: 0, bs: 0, whip: 0, tt: 0, crouch: 0, spd: s.speed, gnd: s.grounded, crash: s.crashed,
        pm: s.pivotMode === 'rear' ? 1 : s.pivotMode === 'front' ? 2 : 0,
      });
    }
    if (s.trailS >= finishS) return { zoneId, time: t, frames, finished: true, finishS, world: w };
  }
  return { zoneId, time: t, frames, finished: false, finishS, world: w };
}
