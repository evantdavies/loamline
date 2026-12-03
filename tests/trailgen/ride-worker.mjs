// Ride zone ids down with the autopilot and real physics, one JSON line per (id, cap).
// Usage: LANE=safe|hard node ride-worker.mjs <sim.mjs> <caps comma list> <bikeIndex> <id> [<id>...]
// Through split lines the autopilot holds one lane (Trail.laneAim, as GameEngine.debugSim with debugLane).
// The autopilot mirrors GameEngine.debugSim: steer at a point ahead, lean when grounded, pedal up
// to the cruising cap (never brake), hop logs. Crashes respawn the way the engine's rewind does.
const [simPath, capsArg, bikeArg, ...ids] = process.argv.slice(2);
const sim = await import(simPath);
const { buildWorld, BikePhysics, BIKES, getEffectiveBikeSpec } = sim;
const caps = capsArg.split(',').map(Number);
const lanePref = process.env.LANE || 'safe';
const bike = BIKES[Number(bikeArg) || 0];
const spec = getEffectiveBikeSpec(bike, { fork: 1, shock: 1, tires: 1, brakes: 1 });
const blank = { throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0,
  pumpHeld: false, barspinPressed: false, tabletopHeld: false, noHandHeld: false, cameraTogglePressed: false, checkpointPressed: false,
  restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0 };
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

for (const id of ids) {
  const t0 = Date.now();
  let w;
  try { w = buildWorld(id); } catch (e) { console.log(JSON.stringify({ id, error: String(e && e.stack || e) })); continue; }
  const buildMs = Date.now() - t0;
  const trail = w.trail;
  const fin = w.checkpoints[w.checkpoints.length - 1];
  for (const cap of caps) {
    const crashes = [];
    let lastS = 0;
    const p = new BikePhysics(spec, {
      onHop() {}, onPumpBoost() {}, onTrick() {}, onManualComplete() {}, onStoppieComplete() {}, onBump() {},
      onLanding() {},
      onCrash(r) { crashes.push({ s: Math.round(lastS), reason: r }); },
    });
    p.reset(w.spawn.x, w.spawn.y, w.spawn.z, w.spawn.yaw);
    let laneFrames = 0, laneIn = 0;
    let debugHop = 0, t = 0, started = false, elapsed = 0, lastSafeS = 3, cps = 0, finished = false, maxV = 0, stuck = 0;
    const frame = 1 / 60;
    while (t < 360) {
      const st = p.state;
      if (st.crashed && st.crashTimer > 2.1) {
        // GameEngine.respawnAtCheckpoint
        let s = Math.max(3, lastSafeS);
        for (let pass = 0; pass < 3; pass++) {
          for (const f of trail.feats) if (s > f.s0 - 12 && s < f.s0 + f.len + 4) s = Math.max(3, f.s0 - 14);
          if (trail.splitSafeS) s = trail.splitSafeS(s);
          for (const stc of w.structures) {
            if (stc.id === 'start_deck') continue;
            const m = trail.locate(stc.x, stc.z, 20);
            if (m && s > m.s - stc.length * 0.5 - 10 && s < m.s + stc.length * 0.5 + 4) s = Math.max(3, m.s - stc.length * 0.5 - 12);
          }
        }
        const pose = trail.poseAt(s);
        const g = w.sampleGround(pose.x, pose.z, 1e6);
        p.reset(pose.x, g.height + 0.02, pose.z, pose.yaw, s > 14 ? 7.5 : 0);
        if (crashes.length > 12) break;
      }
      const o = { ...blank };
      const sA = Math.max(0, st.trailS) + 6 + Math.abs(st.speed) * 0.55;
      const look = trail.poseAt(sA, trail.laneAim ? trail.laneAim(sA, lanePref, sA - st.trailS) : 0);
      const err = wrap(Math.atan2(look.x - st.x, look.z - st.z) - st.yaw);
      o.steer = Math.max(-1, Math.min(1, err * 2.6));
      o.lean = st.grounded && Math.abs(o.steer) > 0.35 ? o.steer : 0;
      o.throttle = st.speed < cap ? 1 : 0;
      for (const lg of w.hopLogs) {
        const tHit = (lg.s - st.trailS) / Math.max(1, st.speed);
        if (tHit > 0.22 && tHit < 0.75) { debugHop = Math.min(1, debugHop + 2.6 / 60); o.hopHeld = true; o.hopCharge = debugHop; }
        else if (tHit <= 0.22 && tHit > 0.08 && debugHop > 0) { o.hopJustReleased = true; o.hopCharge = debugHop; debugHop = 0; }
      }
      p.step(frame / 2, o, w);
      o.hopJustReleased = false;
      p.step(frame / 2, o, w);
      t += frame;
      const s2 = p.state;
      if (s2.trailS >= 0) lastS = s2.trailS;
      // Lane bookkeeping: share of split-core frames spent in the wanted lane.
      if (trail.splits && trail.splits.length && !s2.crashed) {
        const sp = trail.splitAt(s2.trailS);
        if (sp && s2.trailS >= sp.coreStart && s2.trailS <= sp.coreEnd) {
          const loc = trail.locate(s2.x, s2.z, 40);
          if (loc) {
            const want = lanePref === 'hard' ? sp.hard : sp.hard === 'left' ? 'right' : 'left';
            laneFrames++;
            if (trail.laneAt(s2.trailS, loc.lat)?.lane === want) laneIn++;
          }
        }
      }
      if (!started && !s2.crashed && (s2.trailS >= w.startS || Math.hypot(s2.x - w.spawn.x, s2.z - w.spawn.z) > 16)) started = true;
      if (started) elapsed += frame;
      if (s2.trailS >= 0 && !s2.crashed && s2.grounded && s2.onTrail && s2.speed > 3 && s2.trailS > lastSafeS + 1) lastSafeS = s2.trailS - 16;
      if (Math.abs(s2.speed) > maxV) maxV = Math.abs(s2.speed);
      if (!s2.crashed && cps < w.checkpoints.length) {
        const cp = w.checkpoints[cps];
        if (s2.trailS >= cp.s && s2.trailS <= cp.s + 30 && Math.hypot(s2.x - cp.x, s2.z - cp.z) <= cp.width + 28) {
          cps++;
          if (cp.isFinish) { finished = true; break; }
        }
      }
      if (Math.abs(s2.speed) < 0.3 && !s2.crashed) { stuck += frame; if (stuck > 6) break; } else stuck = 0;
    }
    console.log(JSON.stringify({ id, cap, finished, time: +elapsed.toFixed(2), crashes, cps, nCp: w.checkpoints.length, len: Math.round(fin.s), vmax: +(maxV * 3.6).toFixed(0), buildMs, tokens: w.cargoTags.length, stuck: stuck > 6, lane: lanePref, splits: trail.splits ? trail.splits.length : 0, laneShare: laneFrames ? +(laneIn / laneFrames).toFixed(3) : null }));
  }
}
