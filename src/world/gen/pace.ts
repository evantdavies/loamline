/**
 * Pace model: how long a steady rider takes from the start to the finish line, without running the
 * bike physics. It walks the built centreline metre by metre with a one-dimensional speed model
 * (gravity along the grade, pedalling up to a cruising speed, rolling and surface drag, a corner
 * speed limit from the curvature and berm). The constants were fitted against autopilot rides of the
 * nine hand-built trails with the real physics (tests/trailgen), at cruising speeds 11 and 13 m/s,
 * which is what their silver and gold times correspond to.
 */
import type { Trail } from '../Trail';

export interface PaceParams {
  gravity: number;
  pedal: number;
  drag: number;
  air: number;
  corner: number;
  bank: number;
  mud: number;
  rock: number;
  /** Seconds from spawn to rolling (the clock runs from spawn in the fit). */
  start: number;
}

export const PACE: PaceParams = {
  gravity: 12.5,
  pedal: 24.2,
  drag: 0.059,
  air: 0.002,
  corner: 9.4,
  bank: 1.15,
  mud: 1.02,
  rock: 0.9,
  start: 0,
};

/** Estimated seconds to the finish line at cruising speed `cap` (m/s). Also returns the speed at each metre. */
export function paceRun(trail: Trail, finishS: number, cap: number, p: PaceParams = PACE): { time: number; speeds: Float32Array } {
  const pts = trail.pts;
  const n = Math.min(pts.length - 1, Math.ceil(finishS / trail.ds));
  const speeds = new Float32Array(n + 1);
  let v = 0.5;
  let time = p.start;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const ds = pts[i + 1].s - a.s;
    let surfDrag = 1;
    if (a.surface === 'mud') surfDrag = p.mud;
    else if (a.surface === 'rock') surfDrag = p.rock;
    for (const fi of a.feats) {
      const f = trail.feats[fi];
      if (f.lane !== undefined) continue; // split-line lanes: the rider picks one, the centreline is the island
      const d = a.s - f.s0;
      if (d < 0 || d > f.len) continue;
      if (f.kind === 'mud') surfDrag = Math.max(surfDrag, p.mud);
      else if (f.kind === 'rocks' || f.kind === 'roots') surfDrag = Math.max(surfDrag, p.rock);
    }
    let acc = -p.gravity * a.grade;
    if (v < cap) acc += p.pedal * Math.min(1, (cap - v) / 1.5 + 0.2);
    acc -= p.drag * surfDrag * v + p.air * v * v;
    const v2 = Math.max(0.25, v * v + 2 * acc * ds);
    let nv = Math.sqrt(v2);
    const k = Math.abs(a.curv);
    if (k > 1e-4) {
      const lim = Math.sqrt((p.corner + p.bank * Math.min(2.2, Math.abs(a.berm))) / k);
      if (nv > lim) nv = lim;
    }
    const vm = Math.max(0.5, (v + nv) / 2);
    time += ds / vm;
    v = nv;
    speeds[i + 1] = v;
  }
  speeds[0] = 0.5;
  return { time, speeds };
}
