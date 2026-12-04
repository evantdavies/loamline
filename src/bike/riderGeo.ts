import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Builder helpers for the rider. They sit on top of the shared GeoBuilder (which only ever sees
 * triangles) and add what a body needs: sections that are not circles, facets that are coloured
 * one by one so panel lines follow the mesh, and a mirror-symmetric triangulation.
 */

export type Ring = THREE.Vector3[];

export interface RingOpts {
  /** Centre offset. */
  x?: number;
  y?: number;
  z?: number;
  /** Superellipse power: 2 = ellipse, higher = squarer. */
  p?: number;
  /** Raise (or drop) the front / back / sides of the loop along its axis. */
  tf?: number;
  tb?: number;
  ts?: number;
  /** Turn the loop by this many facets (0.5 puts an edge, not a facet, on each axis). */
  phase?: number;
}

function sp(v: number, p: number): number {
  if (p === 2) return v;
  const a = Math.abs(v);
  return a < 1e-9 ? 0 : Math.sign(v) * Math.pow(a, 2 / p);
}

/**
 * Closed loop around the Y axis at height y. `hw` is the half width (X), `zf` / `zb` the depth in
 * front of and behind the axis. Vertex k sits at angle (k + 0.5) / n, so facet k is centred on
 * (k + 1) / n of a turn: with n = 8, facet 1 faces +Z, 3 faces -X, 5 faces -Z and 7 faces +X.
 */
export function ringY(y: number, hw: number, zf: number, zb: number, n: number, o: RingOpts = {}): Ring {
  const p = o.p ?? 2;
  const pts: Ring = [];
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5 + (o.phase ?? 0)) / n) * Math.PI * 2;
    const c = sp(Math.cos(a), p);
    const s = sp(Math.sin(a), p);
    const yy = y + (s > 0 ? (o.tf ?? 0) * s : (o.tb ?? 0) * -s) + (o.ts ?? 0) * Math.abs(c);
    pts.push(new THREE.Vector3((o.x ?? 0) + c * hw, yy, (o.z ?? 0) + s * (s > 0 ? zf : zb)));
  }
  return pts;
}

/** Closed loop around the Z axis at depth z. `yu` / `yd` are the heights above and below the axis. */
export function ringZ(z: number, hw: number, yu: number, yd: number, n: number, o: RingOpts = {}): Ring {
  const p = o.p ?? 2;
  const pts: Ring = [];
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    const c = sp(Math.cos(a), p);
    const s = sp(Math.sin(a), p);
    const zz = z + (s > 0 ? (o.tf ?? 0) * s : (o.tb ?? 0) * -s) + (o.ts ?? 0) * Math.abs(c);
    pts.push(new THREE.Vector3((o.x ?? 0) + c * hw, (o.y ?? 0) + s * (s > 0 ? yu : yd), zz));
  }
  return pts;
}

/** Direction a facet of an n-sided loop faces, in degrees (90 = front for ringY). */
export function facetDeg(k: number, n: number, phase = 0): number {
  return (((k + 1 + phase) / n) * 360) % 360;
}

/** True when facet k of n faces within `tol` degrees of `deg`. */
export function faces(k: number, n: number, deg: number, tol: number, phase = 0): boolean {
  let d = Math.abs(facetDeg(k, n, phase) - deg) % 360;
  if (d > 180) d = 360 - d;
  return d <= tol + 1e-6;
}

/**
 * Colour of a facet: interval i, facet k of n. `t` says which of the facet's two triangles is
 * being asked for (0 = the one on the lower loop's edge, 1 = the one on the upper loop's edge),
 * so a colour boundary can also run along a facet's diagonal.
 */
export type SkinColor = THREE.Color | ((i: number, k: number, n: number, t: number) => THREE.Color);

export interface SkinOpts {
  capStart?: THREE.Color | null;
  capEnd?: THREE.Color | null;
  /** Skin only facets kFrom..kTo (inclusive, may wrap) for an open strip. */
  kFrom?: number;
  kTo?: number;
  /**
   * Which way facet k faces. Needed for thin or arched shapes (a peak, a strap) where "away from
   * the middle of the loop" is not a reliable outward direction.
   */
  outward?: (k: number) => THREE.Vector3;
  /** Turn the diagonal of facet (i, k) the other way (it normally mirrors left to right). */
  flip?: (i: number, k: number) => boolean;
}

const _c0 = new THREE.Vector3();
const _c1 = new THREE.Vector3();
const _ref = new THREE.Vector3();

function centroid(ring: Ring, out: THREE.Vector3): THREE.Vector3 {
  out.set(0, 0, 0);
  for (const p of ring) out.add(p);
  return out.multiplyScalar(1 / ring.length);
}

const _u = new THREE.Vector3();
const _v = new THREE.Vector3();

function tri(
  b: GeoBuilder,
  p: THREE.Vector3,
  q: THREE.Vector3,
  r: THREE.Vector3,
  col: THREE.Color,
  ref: THREE.Vector3,
  hint: THREE.Vector3 | null
): void {
  if (!hint) {
    b.tri(p, q, r, col, ref);
    return;
  }
  _u.subVectors(q, p);
  _v.subVectors(r, p);
  if (_u.cross(_v).dot(hint) < 0) b.tri(p, r, q, col);
  else b.tri(p, q, r, col);
}

/**
 * Skin a stack of loops. Colour is chosen per facet (interval i, facet k), and each quad is split
 * on the diagonal that mirrors left to right, so a symmetric part shades symmetrically.
 */
export function skin(b: GeoBuilder, rings: Ring[], color: SkinColor, o: SkinOpts = {}): void {
  const n = rings[0].length;
  const all = o.kFrom === undefined || o.kTo === undefined;
  const span = all ? n : ((o.kTo! - o.kFrom! + n) % n) + 1;
  const k0 = all ? 0 : o.kFrom!;
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    centroid(r0, _c0);
    centroid(r1, _c1);
    _ref.copy(_c0).add(_c1).multiplyScalar(0.5);
    const ref = _ref.clone();
    for (let s = 0; s < span; s++) {
      const k = (k0 + s) % n;
      const k2 = (k + 1) % n;
      const col0 = typeof color === 'function' ? color(i, k, n, 0) : color;
      const col1 = typeof color === 'function' ? color(i, k, n, 1) : color;
      const a = r0[k];
      const bb = r0[k2];
      const c = r1[k2];
      const d = r1[k];
      let left = a.x + bb.x + c.x + d.x < 4 * ref.x;
      if (o.flip && o.flip(i, k)) left = !left;
      const hint = o.outward ? o.outward(k) : null;
      if (left) {
        tri(b, a, bb, c, col0, ref, hint);
        tri(b, a, c, d, col1, ref, hint);
      } else {
        tri(b, a, bb, d, col0, ref, hint);
        tri(b, bb, c, d, col1, ref, hint);
      }
    }
  }
  if (!all) return;
  const last = rings.length - 1;
  if (o.capStart) {
    const c = centroid(rings[0], _c0).clone();
    const ref = rings.length > 1 ? centroid(rings[1], _c1).clone() : c.clone().add(new THREE.Vector3(0, 1, 0));
    for (let k = 0; k < n; k++) b.tri(c, rings[0][k], rings[0][(k + 1) % n], o.capStart, ref);
  }
  if (o.capEnd) {
    const c = centroid(rings[last], _c0).clone();
    const ref = rings.length > 1 ? centroid(rings[last - 1], _c1).clone() : c.clone().sub(new THREE.Vector3(0, 1, 0));
    for (let k = 0; k < n; k++) b.tri(c, rings[last][k], rings[last][(k + 1) % n], o.capEnd, ref);
  }
}

/** One cross-section of a limb: [y, halfWidth, front, back, zOffset?, xOffset?]. */
export type Sec = [number, number, number, number, number?, number?];

export function secRings(secs: Sec[], n: number, p = 2, phase = 0): Ring[] {
  return secs.map(([y, hw, zf, zb, z, x]) => ringY(y, hw, zf, zb, n, { z: z ?? 0, x: x ?? 0, p, phase }));
}

/**
 * Rounded end for a loop stack: `steps` shrinking loops beyond section `s`, reaching `h` along Y
 * (h < 0 rounds off toward -Y). The last loop is small enough to be closed with a flat cap.
 */
export function domeRings(s: Sec, n: number, h: number, steps: number, p = 2, phase = 0): Ring[] {
  const out: Ring[] = [];
  const [y, hw, zf, zb, z, x] = s;
  for (let i = 1; i <= steps; i++) {
    const t = (i / (steps + 0.45)) * (Math.PI / 2);
    const k = Math.cos(t);
    out.push(ringY(y + h * Math.sin(t), hw * k, zf * k, zb * k, n, { z: z ?? 0, x: x ?? 0, p, phase }));
  }
  return out;
}

const _ex = new THREE.Vector3();
const _ey = new THREE.Vector3();
const _ez = new THREE.Vector3();

/**
 * Box with its own axes: centre c, +Z of the box along `normal`, +Y as close as possible to `up`.
 * Used for plates, vents and marks that sit on a curved surface.
 */
export function plate(
  b: GeoBuilder,
  c: THREE.Vector3,
  normal: THREE.Vector3,
  up: THREE.Vector3,
  sx: number,
  sy: number,
  sz: number,
  color: THREE.Color,
  taper = 1
): void {
  _ez.copy(normal).normalize();
  _ey.copy(up).addScaledVector(_ez, -up.dot(_ez));
  if (_ey.lengthSq() < 1e-8) _ey.set(0, 1, 0).addScaledVector(_ez, -_ez.y);
  _ey.normalize();
  _ex.crossVectors(_ey, _ez);
  const corner = (ix: number, iy: number, iz: number): THREE.Vector3 => {
    const k = iz > 0 ? taper : 1;
    return new THREE.Vector3()
      .copy(c)
      .addScaledVector(_ex, (ix * sx * k) / 2)
      .addScaledVector(_ey, (iy * sy * k) / 2)
      .addScaledVector(_ez, (iz * sz) / 2);
  };
  const p = [
    corner(-1, -1, -1),
    corner(1, -1, -1),
    corner(1, 1, -1),
    corner(-1, 1, -1),
    corner(-1, -1, 1),
    corner(1, -1, 1),
    corner(1, 1, 1),
    corner(-1, 1, 1),
  ];
  const ref = c.clone();
  b.quad(p[4], p[5], p[6], p[7], color, ref);
  b.quad(p[0], p[1], p[5], p[4], color, ref);
  b.quad(p[3], p[2], p[6], p[7], color, ref);
  b.quad(p[0], p[3], p[7], p[4], color, ref);
  b.quad(p[1], p[2], p[6], p[5], color, ref);
  b.quad(p[0], p[1], p[2], p[3], color, ref);
}

/** Linear interpolation in a table of [key, value...] rows sorted by key. */
export function sample(table: number[][], key: number, col: number): number {
  if (key <= table[0][0]) return table[0][col];
  for (let i = 1; i < table.length; i++) {
    if (key <= table[i][0]) {
      const t = (key - table[i - 1][0]) / (table[i][0] - table[i - 1][0]);
      return table[i - 1][col] + (table[i][col] - table[i - 1][col]) * t;
    }
  }
  return table[table.length - 1][col];
}

export interface FacetFrame {
  p: THREE.Vector3;
  n: THREE.Vector3;
  along: THREE.Vector3;
  across: THREE.Vector3;
}

/**
 * A point on the flat facet k between two loops of a skin, with the facet's own axes: `t` runs
 * 0..1 from loop r0 to r1, `s` runs -1..1 across the facet. Marks and plates are placed with this
 * so they lie flush on the facet instead of on the idealised curve the loops were sampled from.
 */
export function facetFrame(r0: Ring, r1: Ring, k: number, t = 0.5, s = 0): FacetFrame {
  const n = r0.length;
  const a = r0[k];
  const b = r0[(k + 1) % n];
  const c = r1[(k + 1) % n];
  const d = r1[k];
  const u = (s + 1) / 2;
  const lo = a.clone().lerp(b, u);
  const hi = d.clone().lerp(c, u);
  const p = lo.clone().lerp(hi, t);
  const along = d.clone().add(c).sub(a).sub(b).normalize();
  const across = b.clone().sub(a).add(c).sub(d).normalize();
  const nrm = new THREE.Vector3().crossVectors(across, along).normalize();
  const mid = centroid(r0, new THREE.Vector3()).add(centroid(r1, new THREE.Vector3())).multiplyScalar(0.5);
  if (nrm.dot(p.clone().sub(mid)) < 0) nrm.multiplyScalar(-1);
  return { p, n: nrm, along, across };
}

/** Index of the facet of an n-sided loop that faces closest to `deg`. */
export function facetAt(n: number, deg: number, phase = 0): number {
  let best = 0;
  let bestD = 1e9;
  for (let k = 0; k < n; k++) {
    let d = Math.abs(facetDeg(k, n, phase) - deg) % 360;
    if (d > 180) d = 360 - d;
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }
  return best;
}

/** A thin plate lying on a facet frame: `w` across, `h` along, standing `proud` above the surface. */
export function decal(b: GeoBuilder, f: FacetFrame, w: number, h: number, color: THREE.Color, proud = 0.0016, taper = 1): void {
  const thick = proud + 0.002;
  plate(b, f.p.clone().addScaledVector(f.n, proud - thick / 2), f.n, f.along, w, h, thick, color, taper);
}

/** Per-vertex adjustment of a shaped loop: `r` pushes the point out from the axis, `y` lifts it. */
export interface RingMod {
  r?: number;
  y?: number;
}

/**
 * Closed loop around the Y axis through an explicit list of directions (degrees, ascending;
 * 90 = front, 0 = +X). Unlike ringY the corners sit where the form needs an edge (the spine, the
 * sternum, the edge of a shoulder blade), and `mod` moves single corners in or out, which is what
 * turns a smooth barrel into a body: a groove down the spine, blades, a hollow under the arm.
 */
export function ringAt(
  angles: number[],
  y: number,
  hw: number,
  zf: number,
  zb: number,
  p = 2,
  mod?: (deg: number) => RingMod | null
): Ring {
  return angles.map((deg) => {
    const a = (deg * Math.PI) / 180;
    const c = sp(Math.cos(a), p);
    const s = sp(Math.sin(a), p);
    let x = c * hw;
    let z = s * (s > 0 ? zf : zb);
    let yy = y;
    const m = mod ? mod(deg) : null;
    if (m) {
      if (m.r) {
        const len = Math.hypot(x, z) || 1;
        x += (x / len) * m.r;
        z += (z / len) * m.r;
      }
      if (m.y) yy += m.y;
    }
    return new THREE.Vector3(x, yy, z);
  });
}

/** Direction each facet of an explicit-angle loop faces (the middle of its two corners), in degrees. */
export function facetMids(angles: number[]): number[] {
  return angles.map((a, k) => {
    const b = angles[(k + 1) % angles.length];
    const span = (((b - a) % 360) + 360) % 360;
    return (a + span / 2) % 360;
  });
}

/** Smallest angle between two directions, in degrees. */
export function degBetween(a: number, b: number): number {
  let d = Math.abs(a - b) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

/** Index of the facet in `mids` facing closest to `deg`. */
export function nearestFacet(mids: number[], deg: number): number {
  let best = 0;
  for (let k = 1; k < mids.length; k++) if (degBetween(mids[k], deg) < degBetween(mids[best], deg)) best = k;
  return best;
}

/** 0..1..0 bump: rises from `a` to full between `b` and `c`, falls to zero at `d`. */
export function band(x: number, a: number, b: number, c: number, d: number): number {
  if (x <= a || x >= d) return 0;
  if (x < b) return (x - a) / (b - a);
  if (x > c) return (d - x) / (d - c);
  return 1;
}
