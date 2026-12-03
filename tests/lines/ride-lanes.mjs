// Split-line ride test: real BikePhysics, an autopilot that holds one lane through every split.
//
//   node tests/lines/ride-lanes.mjs [zones=all] [cap=12] [bike=0] [outdir]
//
// For each zone it rides the whole trail twice, holding the safe lane and then the hard lane of every
// split, and prints per split the time from corridor start to corridor end, the share of core frames
// spent in the intended lane (outside lanes of bends may brush the island) and any crash inside the
// split, plus the whole-run time from the start gate. Exit code 1 if a lane crashes or strays (<90%).
// TRACE=a-b prints speed samples between those distances.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const zonesArg = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null;
const cap = Number(process.argv[3] ?? 12);
const bikeIdx = Number(process.argv[4] ?? 0);
const out = process.argv[5] ?? path.join(process.env.TMPDIR ?? '/tmp', 'loamline-lines-test');
mkdirSync(out, { recursive: true });
await build({
  entryPoints: [root + '/src/world/WorldBuilder.ts', root + '/src/physics/BikePhysics.ts', root + '/src/data/bikes.ts'],
  outdir: out,
  bundle: true,
  format: 'esm',
  platform: 'node',
  logLevel: 'error',
});
const { buildWorld } = await import(out + '/world/WorldBuilder.js');
const { BikePhysics } = await import(out + '/physics/BikePhysics.js');
const { BIKES, getEffectiveBikeSpec } = await import(out + '/data/bikes.js');

const blank = { throttle: 0, brake: 0, steer: 0, pitch: 0, lean: 0, hopHeld: false, hopJustReleased: false, hopCharge: 0,
  pumpHeld: false, barspinPressed: false, tabletopHeld: false, cameraTogglePressed: false, checkpointPressed: false,
  restartPressed: false, setMarkerPressed: false, gotoMarkerPressed: false, pausePressed: false, usingGamepad: false, tiltAngleDeg: 0 };
const ALL = ['honey_run', 'red_mesa', 'mossback', 'tinderbox', 'headland', 'slate_works', 'night_shift', 'whiteout', 'first_light'];

function ride(w, pref) {
  const trail = w.trail;
  const spec = getEffectiveBikeSpec(BIKES[bikeIdx], { fork: 1, shock: 1, tires: 1, brakes: 1 });
  const crashes = [];
  let lastS = 0;
  const p = new BikePhysics(spec, {
    onHop() {}, onPumpBoost() {}, onTrick() {}, onLanding() {}, onManualComplete() {}, onStoppieComplete() {}, onBump() {},
    onCrash(r) { crashes.push({ s: lastS, reason: r }); },
  });
  p.reset(w.spawn.x, w.spawn.y, w.spawn.z, w.spawn.yaw);
  const finishS = w.checkpoints[w.checkpoints.length - 1].s;
  const per = trail.splits.map(() => ({ tIn: NaN, tOut: NaN, frames: 0, inLane: 0, island: 0, crash: '' }));
  let t = 0;
  let hopCharge = 0;
  let stuck = 0;
  const dt = 1 / 120;
  let startT = NaN;
  while (t < 400) {
    const s = p.state;
    if (s.crashed) {
      if (s.crashTimer > 1.0) {
        // Do not loop on one feature: respawn past the crash (past the whole split if inside one).
        if (crashes.length > 20) break;
        let rs = crashes[crashes.length - 1].s + 14;
        const sp = trail.splitAt(rs) ?? trail.splitAt(rs + 10);
        if (sp) rs = sp.end + 5;
        const pose = trail.poseAt(rs);
        p.reset(pose.x, w.sampleGround(pose.x, pose.z, 1e6).height + 0.02, pose.z, pose.yaw, 7);
        lastS = rs;
      } else {
        p.step(dt, blank, w);
        t += dt;
        continue;
      }
    }
    const loc = trail.locate(s.x, s.z, 40);
    const curS = loc ? loc.s : lastS;
    if (loc) lastS = curS;
    if (Number.isNaN(startT) && curS >= w.startS) startT = t;
    if (curS >= finishS) break;
    // Split bookkeeping.
    for (const sp of trail.splits) {
      const r = per[sp.index];
      if (curS >= sp.s0 && Number.isNaN(r.tIn)) r.tIn = t;
      if (curS >= sp.end && Number.isNaN(r.tOut)) r.tOut = t;
      if (loc && curS >= sp.coreStart && curS <= sp.coreEnd) {
        const info = trail.laneAt(curS, loc.lat);
        const want = pref === 'hard' ? sp.hard : pref === 'safe' ? (sp.hard === 'left' ? 'right' : 'left') : pref;
        r.frames++;
        if (info.lane === want) r.inLane++;
        if (info.lane === 'island') r.island++;
      }
    }
    const sA = curS + 6 + Math.abs(s.speed) * 0.55;
    const look = trail.poseAt(sA, trail.laneAim(sA, pref, sA - curS));
    let err = Math.atan2(look.x - s.x, look.z - s.z) - s.yaw;
    while (err > Math.PI) err -= 2 * Math.PI;
    while (err < -Math.PI) err += 2 * Math.PI;
    const steer = Math.max(-1, Math.min(1, err * 2.6));
    const inp = { ...blank, steer, lean: s.grounded && Math.abs(steer) > 0.35 ? steer : 0, throttle: s.speed < cap ? 1 : 0 };
    for (const lg of w.hopLogs) {
      const tHit = (lg.s - curS) / Math.max(1, s.speed);
      if (tHit > 0.22 && tHit < 0.75) {
        inp.hopHeld = true;
        hopCharge = Math.min(1, hopCharge + dt * 2.6);
        inp.hopCharge = hopCharge;
      } else if (tHit <= 0.22 && tHit > 0.08 && hopCharge > 0) {
        inp.hopJustReleased = true;
        inp.hopCharge = hopCharge;
        hopCharge = 0;
      }
    }
    p.step(dt, inp, w);
    t += dt;
    if (process.env.TRACE && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) {
      const [a, b] = process.env.TRACE.split('-').map(Number);
      if (curS >= a && curS <= b) console.log(`    [${pref}] s=${curS.toFixed(1)} v=${(s.speed * 3.6).toFixed(1)} ${s.grounded ? '' : 'air'}`);
    }
    if (Math.abs(s.speed) < 0.3) {
      stuck += dt;
      if (stuck > 5) break;
    } else stuck = 0;
  }
  for (const c of crashes) {
    for (const sp of trail.splits) if (c.s >= sp.s0 - 2 && c.s <= sp.end + 6) per[sp.index].crash = `${c.reason} @${c.s.toFixed(0)}`;
  }
  return { time: t - (Number.isNaN(startT) ? 0 : startT), total: t, finished: lastS >= finishS - 1, crashes, per };
}

let bad = 0;
for (const zone of zonesArg ?? ALL) {
  const w = buildWorld(zone);
  const trail = w.trail;
  const res = {};
  for (const pref of ['safe', 'hard']) res[pref] = ride(w, pref);
  console.log(`${zone}: ${trail.splits.length} split(s), cap ${cap}, ${BIKES[bikeIdx].name}`);
  for (const pref of ['safe', 'hard']) {
    const r = res[pref];
    console.log(`  whole run [${pref.padEnd(4)}] time=${r.time.toFixed(2)}s (from spawn ${r.total.toFixed(1)}s) crashes=${r.crashes.length}${r.crashes.length ? ' (' + r.crashes.map((c) => `${c.reason}@${c.s.toFixed(0)}`).join(', ') + ')' : ''} finished=${r.finished}`);
  }
  for (const sp of trail.splits) {
    const row = [`  split ${sp.index} @${sp.s0.toFixed(0)}-${sp.end.toFixed(0)} hard=${sp.hard} (${sp.names.left} | ${sp.names.right})`];
    for (const pref of ['safe', 'hard']) {
      const q = res[pref].per[sp.index];
      const share = q.frames ? q.inLane / q.frames : 0;
      row.push(`${pref}: ${(q.tOut - q.tIn).toFixed(2)}s lane=${(share * 100).toFixed(0)}% island=${q.island}${q.crash ? ' CRASH ' + q.crash : ''}`);
      if (q.crash || share < 0.9) bad++;
    }
    console.log(row.join('  |  '));
  }
}
process.exit(bad ? 1 : 0);
