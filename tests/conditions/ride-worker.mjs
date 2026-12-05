// Ride (id, condition, lane, cap) jobs with the game's autopilot and the real physics; one JSON line each.
// Usage: node ride-worker.mjs <sim.mjs> <jobs.json> <from> <to>
// It rides the way GameEngine does with its debug autopilot on: `Autopilot.step` (src/engine/Autopilot.ts,
// the reference rider's clean line through rocks and roots and its `judged` speed policy, pedalling up
// to the cap) once per 60 Hz frame, the physics in two 120 Hz sub-steps, the wind clock on the run
// clock, and the engine's rewind rules: a crash rewinds to the last safe point (back to the run-in of
// any feature, split or structure, rolling at the speed the next jump wants), the stuck rule
// (src/engine/StuckWatch.ts) rewinds a stalled rider and carries one past a spot it keeps failing at.
// Being carried past is the game's rescue, not riding: the sweep counts it as a failure.
import { readFileSync } from 'node:fs';
const [simPath, jobsPath, fromArg, toArg] = process.argv.slice(2);
const sim = await import(simPath);
const { buildWorld, BikePhysics, BIKES, getEffectiveBikeSpec, Autopilot, StuckWatch } = sim;
const Cond = sim.Cond;
const jobs = JSON.parse(readFileSync(jobsPath, 'utf8')).slice(Number(fromArg), Number(toArg));
const spec = getEffectiveBikeSpec(BIKES[0], { fork: 1, shock: 1, tires: 1, brakes: 1 });
const blank = { throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0,
  pumpHeld: false, barspinPressed: false, tabletopHeld: false, noHandHeld: false, cameraTogglePressed: false, checkpointPressed: false,
  restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0 };
const worlds = new Map();

/** GameEngine.respawnAtCheckpoint: where a rewind puts the rider, and how fast. */
function rewindPoint(w, lastSafeS) {
  const trail = w.trail;
  let s = Math.max(3, lastSafeS);
  for (let pass = 0; pass < 3; pass++) {
    for (const f of trail.feats) if (s > f.s0 - 12 && s < f.s0 + f.len + 4) s = Math.max(3, f.s0 - 14);
    s = trail.splitSafeS(s);
    for (const stc of w.structures) {
      if (stc.id === 'start_deck') continue;
      const m = trail.locate(stc.x, stc.z, 20);
      if (m && s > m.s - stc.length * 0.5 - 10 && s < m.s + stc.length * 0.5 + 4) s = Math.max(3, m.s - stc.length * 0.5 - 12);
    }
  }
  let v = s > 14 ? 7.5 : 0;
  if (s > 14) {
    let nearest = 45;
    let design = 0;
    for (const f of trail.feats) {
      if (f.lipAt === undefined || !f.designSpeed) continue;
      const ahead = f.s0 + f.lipAt - s;
      if (ahead > 0 && ahead < nearest) {
        nearest = ahead;
        design = f.designSpeed;
      }
    }
    if (design > 0) v = Math.max(v, Math.min(14, design - 1));
  }
  return { s, v, lat: 0 };
}

/** GameEngine.carryPastStuck: just past the piece the rider keeps failing at. */
function pastPoint(w, s) {
  let to = s + 12;
  for (const f of w.trail.feats) if (s >= f.s0 - 2 && s <= f.s0 + f.len + 2) to = Math.max(to, f.s0 + f.len + 6);
  const finishS = w.checkpoints.length ? w.checkpoints[w.checkpoints.length - 1].s : w.trail.length;
  const at = Math.max(0, Math.min(w.trail.length, Math.min(to, finishS - 4)));
  return { s: at, v: 5, lat: w.trail.laneLat(at, 'safe') };
}

for (const job of jobs) {
  const { id, cond, lane, cap } = job;
  const level = job.level ?? 'easy';
  let w = worlds.get(id);
  if (!w) {
    try { w = buildWorld(id); } catch (e) { console.log(JSON.stringify({ ...job, error: String(e && e.stack || e) })); continue; }
    worlds.clear();
    worlds.set(id, w);
  }
  if (Cond && cond) Cond.applyConditionPhysics(w, cond);
  const trail = w.trail;
  const crashes = [];
  const rewinds = [];
  const carried = [];
  let lastS = 0;
  const p = new BikePhysics(spec, {
    onHop() {}, onPumpBoost() {}, onTrick() {}, onManualComplete() {}, onStoppieComplete() {}, onBump() {}, onLanding() {},
    onCrash(r) { crashes.push({ s: Math.round(lastS), reason: r }); },
  });
  p.setDifficulty(level);
  p.reset(w.spawn.x, w.spawn.y, w.spawn.z, w.spawn.yaw);
  const pilot = new Autopilot();
  const watch = new StuckWatch();
  const place = (to) => {
    const pose = trail.poseAt(to.s, to.lat);
    const g = w.sampleGround(pose.x, pose.z, 1e6);
    p.reset(pose.x, g.height + 0.02, pose.z, pose.yaw, to.v);
  };
  let laneFrames = 0, laneIn = 0;
  let t = 0, started = false, elapsed = 0, lastSafeS = 3, cps = 0, finished = false;
  let error = '';
  const frame = 1 / 60;
  try {
    while (t < 400) {
      const st = p.state;
      const a = pilot.step(w, st, spec, level, frame, { pedalTo: cap, lane });
      const o = { ...blank, steer: a.steer, lean: a.lean, throttle: a.throttle, brake: a.brake, hopHeld: a.hopHeld, hopJustReleased: a.hopJustReleased, hopCharge: a.hopCharge };
      if (w.wind) w.wind.t = elapsed; // gusts follow the run clock
      p.step(frame / 2, o, w);
      o.hopJustReleased = false; // an edge fires on one sub-step only
      p.step(frame / 2, o, w);
      t += frame;
      let s2 = p.state;
      if (s2.trailS >= 0) lastS = s2.trailS;
      if (s2.crashed && s2.crashTimer > 2.1) {
        if (started && watch.crashAt(s2.trailS, false) === 'past') {
          carried.push({ s: Math.round(s2.trailS), why: 'crashes' });
          const to = pastPoint(w, s2.trailS);
          place(to);
          lastSafeS = to.s;
        } else {
          rewinds.push({ s: Math.round(s2.trailS), why: 'crash' });
          place(rewindPoint(w, lastSafeS));
        }
        s2 = p.state;
      }
      if (trail.splits.length && !s2.crashed) {
        const sp = trail.splitAt(s2.trailS);
        if (sp && s2.trailS >= sp.coreStart && s2.trailS <= sp.coreEnd) {
          const loc = trail.locate(s2.x, s2.z, 40);
          if (loc) {
            const want = lane === 'hard' ? sp.hard : sp.hard === 'left' ? 'right' : 'left';
            laneFrames++;
            if (trail.laneAt(s2.trailS, loc.lat)?.lane === want) laneIn++;
          }
        }
      }
      if (!started && !s2.crashed && (s2.trailS >= w.startS || Math.hypot(s2.x - w.spawn.x, s2.z - w.spawn.z) > 16)) started = true;
      if (started) elapsed += frame;
      if (s2.trailS >= 0 && !s2.crashed && s2.grounded && s2.onTrail && s2.speed > 3 && s2.trailS > lastSafeS + 1) lastSafeS = s2.trailS - 16;
      if (!started) watch.newRun();
      const act = watch.update({ dt: frame, trailS: s2.trailS, crashed: s2.crashed, live: started, level, multiplayer: false });
      if (act === 'rewind') {
        rewinds.push({ s: Math.round(s2.trailS), why: 'stuck' });
        place(rewindPoint(w, lastSafeS));
      } else if (act === 'past') {
        carried.push({ s: Math.round(s2.trailS), why: 'stuck' });
        const to = pastPoint(w, s2.trailS);
        place(to);
        lastSafeS = to.s;
      }
      s2 = p.state;
      if (!s2.crashed && cps < w.checkpoints.length) {
        const cp = w.checkpoints[cps];
        if (s2.trailS >= cp.s && s2.trailS <= cp.s + 30 && Math.hypot(s2.x - cp.x, s2.z - cp.z) <= cp.width + 28) {
          cps++;
          if (cp.isFinish) { finished = true; break; }
        }
      }
    }
  } catch (e) {
    error = String(e && e.stack || e);
  }
  const out = { ...job, level, finished, time: +elapsed.toFixed(3), crashes, rewinds, carried, cps, nCp: w.checkpoints.length,
    splits: trail.splits.length, laneShare: laneFrames ? +(laneIn / laneFrames).toFixed(3) : null };
  if (error) out.error = error;
  console.log(JSON.stringify(out));
}
