// The HUD course map: the projection keeps "forward is up" (or right, on a wide box) and the rider's
// left on the map's left, and every built-in trail fits inside its box.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ZONES } from '../../src/data/zones';
import { fitTrail } from '../../src/ui/MiniMap';
import { buildWorld } from '../../src/world/WorldBuilder';

const PAD = 9;

test('every built-in trail fits its box, tall and wide, start to finish', () => {
  for (const z of ZONES) {
    const w = buildWorld(z.id as never);
    const finishS = w.checkpoints[w.checkpoints.length - 1].s;
    for (const [bw, bh] of [[132, 189], [136, 84], [104, 150]]) {
      const fit = fitTrail(w.trail, finishS, bw, bh, PAD);
      assert.equal(fit.wide, bw > bh * 1.2);
      assert.ok(fit.w <= bw && fit.h <= bh, `${z.id}: box ${fit.w}x${fit.h} in ${bw}x${bh}`);
      assert.ok(fit.scale > 0.05, `${z.id}: scale ${fit.scale}`);
      for (let s = 0; s <= finishS; s += 5) {
        const q = w.trail.poseAt(s);
        const x = fit.px(q.x, q.z);
        const y = fit.py(q.x, q.z);
        assert.ok(x >= PAD - 1.01 && x <= fit.w - PAD + 1.01 && y >= PAD - 1.01 && y <= fit.h - PAD + 1.01, `${z.id}: s=${s} at ${x.toFixed(1)},${y.toFixed(1)} outside ${fit.w}x${fit.h}`);
      }
    }
  }
});

test('forward runs up a tall map and right on a wide one, and left stays left', () => {
  const w = buildWorld('honey_run' as never);
  const finishS = w.checkpoints[w.checkpoints.length - 1].s;
  const tall = fitTrail(w.trail, finishS, 132, 189, PAD);
  const wide = fitTrail(w.trail, finishS, 136, 84, PAD);
  const a = w.trail.poseAt(10);
  const b = w.trail.poseAt(finishS - 10);
  assert.ok(tall.py(b.x, b.z) < tall.py(a.x, a.z), 'finish is above the start');
  assert.ok(wide.px(b.x, b.z) > wide.px(a.x, a.z), 'finish is right of the start');
  // Heading +z (yaw 0): its left-hand side is +x.
  assert.ok(tall.px(1, 0) < tall.px(0, 0), 'tall: left of the rider is left on the map');
  assert.ok(wide.py(1, 0) < wide.py(0, 0), 'wide: left of the rider is up the map');
  // The arrow points the way the rider is heading: up (-90 deg) on a tall map, right (0) on a wide one.
  assert.ok(Math.abs(tall.angle(0) + Math.PI / 2) < 1e-9);
  assert.ok(Math.abs(wide.angle(0)) < 1e-9);
  // Turning to the rider's left (+x) swings the arrow left on a tall map and up on a wide one.
  assert.ok(Math.cos(tall.angle(0.3)) < 0);
  assert.ok(Math.sin(wide.angle(0.3)) < 0);
});
