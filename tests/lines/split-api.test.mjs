// Split-line API checks (no browser): node tests/lines/split-api.test.mjs [outdir]
// Builds a synthetic trail with a split and checks the lane geometry, surfaces, hop-log semantics,
// respawn helper and the line tracker, then checks lane structures / tokens on the real trails.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = process.argv[2] ?? path.join(process.env.TMPDIR ?? '/tmp', 'loamline-lines-api');
mkdirSync(out, { recursive: true });
writeFileSync(
  out + '/entry.ts',
  `export { TrailBuilder } from '${root}/src/world/Trail';\nexport { LineTracker } from '${root}/src/world/LineTracker';\nexport { laneHint } from '${root}/src/world/LineHints';\nexport { buildWorld } from '${root}/src/world/WorldBuilder';\n`
);
await build({ entryPoints: [out + '/entry.ts'], outfile: out + '/api.js', bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { TrailBuilder, LineTracker, buildWorld, laneHint } = await import(out + '/api.js');

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log('ok', name);
};

const t = new TrailBuilder({ y: 50, width: 4 });
t.seg(60, { grade: -0.06 });
t.split(30, {
  hard: 'left',
  turn: 40,
  island: 3,
  names: { left: 'HOP', right: 'GRASS' },
  laneSurface: { right: 'grass' },
  left: (l) => l.seg(8).log(0.3).seg(6).rocks(10, 0.15),
  right: (l) => l.seg(30),
});
t.seg(40);
t.finish();
t.seg(20);
const trail = t.build();
const sp = trail.splits[0];

ok('split recorded with its distances', () => {
  assert.equal(trail.splits.length, 1);
  assert.ok(sp.s0 === 60 && sp.coreStart === 78 && sp.coreEnd === 108 && sp.end === 120, JSON.stringify(sp));
  assert.equal(trail.length, 180);
});

ok('corridor widens to two lanes plus island and closes again', () => {
  const mid = trail.splitGeom(sp, 90);
  assert.ok(Math.abs(mid.ih - 1.5) < 1e-6);
  assert.ok(mid.hw >= 1.5 + 3 - 1e-6, 'hw ' + mid.hw);
  assert.ok(Math.abs(trail.poseAt(40).halfW - 2) < 0.05);
  assert.ok(Math.abs(trail.poseAt(150).halfW - 2) < 0.05);
  assert.equal(trail.splitGeom(sp, 60).ih, 0);
});

ok('laneAt / laneLat / splitAt', () => {
  const c = trail.splitGeom(sp, 90).c;
  assert.equal(trail.laneAt(90, -c).lane, 'left');
  assert.equal(trail.laneAt(90, c).lane, 'right');
  assert.equal(trail.laneAt(90, 0).lane, 'island');
  assert.equal(trail.laneAt(90, 0).hard, 'left');
  assert.equal(trail.laneAt(90, 0).inCore, true);
  assert.equal(trail.laneAt(30, 0), null);
  assert.ok(Math.abs(trail.laneLat(90, 'hard') + c) < 1e-9);
  assert.ok(Math.abs(trail.laneLat(90, 'safe') - c) < 1e-9);
  assert.equal(trail.laneLat(30, 'hard'), 0);
  assert.equal(trail.splitAt(100), sp);
});

const locAt = (s, lat) => {
  const p = trail.poseAt(s, lat);
  return { p, loc: trail.locate(p.x, p.z) };
};

ok('island is raised and grassy; lanes have their own surfaces', () => {
  const c = trail.splitGeom(sp, 85).c;
  const isl = locAt(85, 0);
  const lft = locAt(85, -c);
  const rgt = locAt(85, c);
  assert.ok(trail.heightAt(isl.loc, isl.p.x, isl.p.z) > trail.heightAt(lft.loc, lft.p.x, lft.p.z) + 0.3);
  assert.equal(trail.surfaceAt(isl.loc), 'grass');
  assert.equal(trail.surfaceAt(rgt.loc), 'grass');
  assert.equal(trail.surfaceAt(lft.loc), 'dirt');
  // Rocks live only in the left lane.
  const r1 = locAt(78 + 14 + 5 + 0.3 + 2, -c);
  const r2 = locAt(78 + 14 + 5 + 0.3 + 2, c);
  assert.equal(trail.surfaceAt(r1.loc), 'rock');
  assert.equal(trail.surfaceAt(r2.loc), 'grass');
});

ok('lane log spans its lane only, and the hop-log marker says so', () => {
  const m = trail.markers.find((k) => k.kind === 'log');
  const f = trail.feats.find((k) => k.kind === 'log');
  assert.ok(m && f);
  assert.equal(f.lane, -1);
  const c = trail.splitGeom(sp, m.s).c;
  const ih = trail.splitGeom(sp, m.s).ih;
  const top = (lat) => {
    const { p, loc } = locAt(f.s0 + f.len / 2, lat);
    return trail.heightAt(loc, p.x, p.z) - trail.poseAt(loc.s).y;
  };
  assert.ok(top(-c) > 0.2, 'log present in its lane');
  assert.ok(top(-c - 1.2) > 0.2, 'log spans the lane');
  assert.ok(Math.abs(top(c)) < 0.05, 'no log in the other lane');
  // GameEngine.checkHopLogs: "went round" when lat * side > edge - 0.1.
  const round = (lat) => lat * m.data.side > m.data.edge - 0.1;
  assert.equal(round(-c), false);
  assert.equal(round(-c - 1.2), false);
  assert.equal(round(c), true);
  assert.equal(round(0), true);
  assert.ok(Math.abs(m.data.edge + ih) < 1e-9);
});

ok('respawn helper never lands in a split', () => {
  for (let s = 40; s < 130; s += 1) {
    const r = trail.splitSafeS(s);
    assert.ok(r <= sp.s0 - 10 || r >= sp.end + 4, `s ${s} -> ${r}`);
  }
  assert.equal(trail.splitSafeS(30), 30);
  assert.equal(trail.splitSafeS(140), 140);
});

ok('inside lane is shorter on a curve', () => {
  const len = (lat) => {
    let L = 0;
    let prev = trail.poseAt(sp.s0, lat);
    for (let s = sp.s0 + 0.5; s <= sp.end; s += 0.5) {
      const q = trail.poseAt(s, Math.sign(lat) * trail.splitGeom(sp, s).c);
      L += Math.hypot(q.x - prev.x, q.z - prev.z);
      prev = q;
    }
    return L;
  };
  assert.ok(len(-1) < len(1) - 2, `left ${len(-1).toFixed(1)} right ${len(1).toFixed(1)}`);
});

ok('line tracker: clean hard lane pays once, wrong lane / crash / partial pay nothing', () => {
  const lt = new LineTracker();
  const rs = { finished: false, score: 0 };
  const ride = (latFn, opts = {}) => {
    let res = null;
    for (let s = opts.from ?? sp.s0 - 5; s < sp.end + 5; s += 0.4) {
      const lat = latFn(s);
      const p = trail.poseAt(s, lat);
      const st = { x: p.x, z: p.z, trailS: s, crashed: !!(opts.crashAt && s > opts.crashAt && s < opts.crashAt + 2) };
      const r = lt.update(trail, st, rs);
      if (r) res = r;
    }
    return res;
  };
  const hardLat = (s) => trail.laneLat(s, 'hard');
  const r1 = ride(hardLat);
  assert.equal(r1.event.hard, true);
  assert.equal(r1.event.clean, true);
  assert.equal(r1.points, sp.bonus);
  assert.equal(rs.hardLines, 1);
  const r2 = ride(hardLat);
  assert.equal(r2.points, 0, 'only once per run');
  const lt2 = new LineTracker();
  const rs2 = { finished: false, score: 0 };
  const rideWith = (tracker, stats, latFn, opts = {}) => {
    let res = null;
    for (let s = opts.from ?? sp.s0 - 5; s < sp.end + 5; s += 0.4) {
      const p = trail.poseAt(s, latFn(s));
      const r = tracker.update(trail, { x: p.x, z: p.z, trailS: s, crashed: !!(opts.crashAt && s > opts.crashAt && s < opts.crashAt + 2) }, stats);
      if (r) res = r;
    }
    return res;
  };
  const safe = rideWith(lt2, rs2, (s) => trail.laneLat(s, 'safe'));
  assert.equal(safe.event.hard, false);
  assert.equal(safe.points, 0);
  const lt3 = new LineTracker();
  const crashed = rideWith(lt3, { finished: false }, hardLat, { crashAt: 95 });
  assert.equal(crashed.event.clean, false);
  assert.equal(crashed.points, 0);
  const lt4 = new LineTracker();
  const partial = rideWith(lt4, { finished: false }, hardLat, { from: 95 });
  assert.equal(partial.event.clean, false);
  const lt5 = new LineTracker();
  const swap = rideWith(lt5, { finished: false }, (s) => (s < 92 ? trail.laneLat(s, 'safe') : trail.laneLat(s, 'hard')));
  assert.equal(swap.points, 0, 'switching lanes mid-split is not clean');
});

// ---- the real trails ------------------------------------------------------------------------------
const ZONES = ['honey_run', 'red_mesa', 'mossback', 'tinderbox', 'headland', 'slate_works', 'night_shift', 'whiteout', 'first_light'];
let withSplits = 0;
for (const z of ZONES) {
  const w = buildWorld(z);
  const tr = w.trail;
  if (tr.splits.length) withSplits++;
  ok(`${z}: splits clear of start, checkpoints and each other; lane furniture in its lane`, () => {
    for (const s of tr.splits) {
      assert.ok(s.s0 > 40, 'split too close to the start');
      for (const cp of w.checkpoints) assert.ok(cp.s < s.s0 - 2 || cp.s > s.end + 2, `checkpoint ${cp.label} at ${cp.s} inside split ${s.index}`);
      for (const o of tr.splits) if (o !== s) assert.ok(o.end < s.s0 || o.s0 > s.end);
      assert.ok(s.coreEnd - s.coreStart >= 10);
    }
    for (const st of w.structures) {
      const loc = tr.locate(st.x, st.z, 20);
      const info = loc && tr.laneAt(loc.s, loc.lat);
      if (info && info.inCore) assert.notEqual(info.lane, 'island', `${st.id} sits on the island`);
    }
    for (const tag of w.cargoTags) {
      const loc = tr.locate(tag.x, tag.z, 20);
      const info = loc && tr.laneAt(loc.s, loc.lat);
      if (info && tr.splitGeom(info.split, loc.s).ih > 0.6) assert.notEqual(info.lane, 'island', `${tag.label} hangs over the island`);
    }
    // Island dressing (rocks, logs, trees, the fork sign) never reaches into a lane: a bike anywhere in
    // a lane (|lat| >= island half-width) clears every solid obstacle in the corridor.
    for (const ob of w.obstacles) {
      const loc = tr.locate(ob.x, ob.z, 20);
      if (!loc) continue;
      const sp = tr.splitAt(loc.s);
      if (!sp) continue;
      const g = tr.splitGeom(sp, loc.s);
      if (Math.abs(loc.lat) > g.hw + 0.3) continue; // verge boards and scenery outside the tread
      // Use the narrowest island within reach of the obstacle: lanes converge where the island tapers.
      const reach = ob.radius + 0.6;
      g.ih = Math.min(g.ih, tr.splitGeom(sp, loc.s - reach).ih, tr.splitGeom(sp, loc.s + reach).ih);
      assert.ok(Math.abs(loc.lat) + ob.radius + 0.36 <= g.ih + 0.05, `${ob.label} at s=${loc.s.toFixed(1)} lat=${loc.lat.toFixed(2)} r=${ob.radius.toFixed(2)} reaches into a lane (ih ${g.ih.toFixed(2)})`);
      // The fork sign stands back from the nose: a rider still swinging out into a lane through the
      // opening runs along the island's edge, so its posts wait until the island is 1.5 m wider than
      // they stand from its middle (or as wide as it gets).
      if (ob.label === 'a signpost') {
        const ih = tr.splitGeom(sp, loc.s).ih;
        assert.ok(ih - Math.abs(loc.lat) >= 1.45 || ih >= sp.island / 2 - 0.01, `fork sign at s=${loc.s.toFixed(1)} only ${(ih - Math.abs(loc.lat)).toFixed(2)} m inside the island's edge`);
      }
    }
    // The spawn / multiplayer grid area is a normal single trail.
    assert.equal(tr.splitAt(w.startS + 20), null);
  });
}
ok('hints: lanes named before the split; each lane hears only about its own features', () => {
  const w = buildWorld('red_mesa');
  const tr = w.trail;
  const sp = tr.splits[0];
  const seen = { safe: new Set(), hard: new Set() };
  for (const pref of ['safe', 'hard']) {
    for (let s = sp.s0 - 30; s < sp.end + 5; s += 1) {
      const lat = tr.laneLat(s, pref);
      const p = tr.poseAt(s, lat);
      const h = laneHint(tr, { x: p.x, z: p.z, yaw: p.yaw, speed: 12, trailS: s }, 10 + 12 * 1.9);
      if (h) seen[pref].add(h.replace(/<[^>]+>/g, ''));
    }
  }
  const all = (k) => [...seen[k]].join(' | ');
  assert.ok(all('safe').includes('Lines split') && all('safe').includes('GAP LINE') && all('safe').includes('ROLLERS'), all('safe'));
  assert.ok(!all('safe').includes('Gap jump'), 'safe lane told about the gap: ' + all('safe'));
  assert.ok(all('safe').includes('pump'), all('safe'));
  assert.ok(all('hard').includes('Gap jump'), all('hard'));
  assert.ok(!all('hard').includes('pump'), 'hard lane told about the rollers: ' + all('hard'));
  console.log('   safe:', all('safe'));
  console.log('   hard:', all('hard'));
  // Far from any split: no opinion, the engine's hints run.
  const p = tr.poseAt(100);
  assert.equal(laneHint(tr, { x: p.x, z: p.z, yaw: p.yaw, speed: 12, trailS: 100 }, 33), null);
});

ok('at least six trails have splits', () => assert.ok(withSplits >= 6, String(withSplits)));
console.log(`${n} checks passed`);
