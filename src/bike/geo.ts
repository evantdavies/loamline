import * as THREE from 'three';

/**
 * Tiny flat-shaded geometry accumulator.
 *
 * Everything on the bike and rider is built from coloured triangles that are
 * merged into one non-indexed BufferGeometry per rigid part, so the whole model
 * renders with three shared vertex-colour materials and a handful of draw calls.
 */

export type ColorFn = (x: number, y: number, z: number) => THREE.Color;
export type ColorArg = THREE.ColorRepresentation | ColorFn;

const _col = new THREE.Color();
const _ab = new THREE.Vector3();
const _ac = new THREE.Vector3();
const _n = new THREE.Vector3();
const _e1 = new THREE.Vector3();
const _e2 = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _ref = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _pos = new THREE.Vector3();
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

export function v3(x = 0, y = 0, z = 0): THREE.Vector3 {
  return new THREE.Vector3(x, y, z);
}

export class GeoBuilder {
  private pos: number[] = [];
  private col: number[] = [];

  public get triangles(): number {
    return this.pos.length / 9;
  }

  public get empty(): boolean {
    return this.pos.length === 0;
  }

  private colorAt(color: ColorArg, x: number, y: number, z: number): THREE.Color {
    if (typeof color === 'function') return color(x, y, z);
    return _col.set(color);
  }

  private pushTri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, col: THREE.Color, ref?: THREE.Vector3): void {
    let p1 = b;
    let p2 = c;
    if (ref) {
      _ab.subVectors(b, a);
      _ac.subVectors(c, a);
      _n.crossVectors(_ab, _ac);
      const cx = (a.x + b.x + c.x) / 3 - ref.x;
      const cy = (a.y + b.y + c.y) / 3 - ref.y;
      const cz = (a.z + b.z + c.z) / 3 - ref.z;
      if (_n.x * cx + _n.y * cy + _n.z * cz < 0) {
        p1 = c;
        p2 = b;
      }
    }
    this.pos.push(a.x, a.y, a.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    this.col.push(col.r, col.g, col.b, col.r, col.g, col.b, col.r, col.g, col.b);
  }

  /** One triangle. When `ref` is given the winding is fixed so the face points away from it. */
  public tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: ColorArg, ref?: THREE.Vector3): this {
    const col = this.colorAt(color, (a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3);
    this.pushTri(a, b, c, col, ref);
    return this;
  }

  /** Planar-ish quad a-b-c-d (loop order), one colour for both triangles. */
  public quad(
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3,
    color: ColorArg,
    ref?: THREE.Vector3
  ): this {
    const col = this.colorAt(
      color,
      (a.x + b.x + c.x + d.x) / 4,
      (a.y + b.y + c.y + d.y) / 4,
      (a.z + b.z + c.z + d.z) / 4
    );
    this.pushTri(a, b, c, col, ref);
    this.pushTri(a, c, d, col, ref);
    return this;
  }

  /** Merge an arbitrary three.js geometry (consumed + disposed). */
  public add(geo: THREE.BufferGeometry, color: ColorArg, matrix?: THREE.Matrix4): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (matrix) g.applyMatrix4(matrix);
    const p = g.getAttribute('position');
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    for (let i = 0; i + 2 < p.count; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      c.fromBufferAttribute(p, i + 2);
      this.tri(a, b, c, color);
    }
    if (g !== geo) g.dispose();
    geo.dispose();
    return this;
  }

  /**
   * Tapered tube from a (radius r1) to b (radius r2). Facets are laid out
   * symmetrically about the bike's mid-plane; 4 sides gives a box section.
   */
  public tube(
    a: THREE.Vector3,
    b: THREE.Vector3,
    r1: number,
    r2: number,
    sides: number,
    color: ColorArg,
    opts: { segs?: number; caps?: boolean; flatX?: number } = {}
  ): this {
    const segs = Math.max(1, opts.segs ?? 1);
    const caps = opts.caps ?? true;
    const flatX = opts.flatX ?? 1;
    _dir.subVectors(b, a);
    const len = _dir.length();
    if (len < 1e-6) return this;
    _dir.multiplyScalar(1 / len);
    const refAxis = Math.abs(_dir.x) > 0.92 ? Y_AXIS : X_AXIS;
    _e1.copy(refAxis).addScaledVector(_dir, -refAxis.dot(_dir)).normalize();
    _e2.crossVectors(_dir, _e1);
    const e1 = _e1.clone();
    const e2 = _e2.clone();
    const dir = _dir.clone();

    const rings: THREE.Vector3[][] = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const r = r1 + (r2 - r1) * t;
      const ring: THREE.Vector3[] = [];
      for (let k = 0; k < sides; k++) {
        const ang = ((k + 0.5) / sides) * Math.PI * 2;
        ring.push(
          new THREE.Vector3()
            .copy(a)
            .addScaledVector(dir, len * t)
            .addScaledVector(e1, Math.cos(ang) * r * flatX)
            .addScaledVector(e2, Math.sin(ang) * r)
        );
      }
      rings.push(ring);
    }
    return this.loft(rings, color, caps, caps);
  }

  /** Skin a list of closed point loops (same point count each). */
  public loft(rings: THREE.Vector3[][], colors: ColorArg | ColorArg[], capStart = true, capEnd = true): this {
    const n = rings[0].length;
    const centroids = rings.map((ring) => {
      const c = new THREE.Vector3();
      for (const p of ring) c.add(p);
      return c.multiplyScalar(1 / ring.length);
    });
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      const color = Array.isArray(colors) ? colors[Math.min(i, colors.length - 1)] : colors;
      _ref.copy(centroids[i]).add(centroids[i + 1]).multiplyScalar(0.5);
      const ref = _ref.clone();
      for (let k = 0; k < n; k++) {
        const k2 = (k + 1) % n;
        this.quad(r0[k], r0[k2], r1[k2], r1[k], color, ref);
      }
    }
    const last = rings.length - 1;
    if (capStart) {
      const color = Array.isArray(colors) ? colors[0] : colors;
      const ref = rings.length > 1 ? centroids[1] : centroids[0].clone().add(Y_AXIS);
      for (let k = 0; k < n; k++) this.tri(centroids[0], rings[0][k], rings[0][(k + 1) % n], color, ref);
    }
    if (capEnd) {
      const color = Array.isArray(colors) ? colors[colors.length - 1] : colors;
      const ref = rings.length > 1 ? centroids[last - 1] : centroids[0].clone().sub(Y_AXIS);
      for (let k = 0; k < n; k++) this.tri(centroids[last], rings[last][k], rings[last][(k + 1) % n], color, ref);
    }
    return this;
  }

  /** Box centred at (cx,cy,cz), optional XYZ euler rotation. */
  public box(
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    color: ColorArg,
    rx = 0,
    ry = 0,
    rz = 0
  ): this {
    _euler.set(rx, ry, rz, 'XYZ');
    _quat.setFromEuler(_euler);
    const centre = new THREE.Vector3(cx, cy, cz);
    const corner = (ix: number, iy: number, iz: number): THREE.Vector3 =>
      new THREE.Vector3((ix * sx) / 2, (iy * sy) / 2, (iz * sz) / 2).applyQuaternion(_quat).add(centre);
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
    this.quad(p[0], p[1], p[2], p[3], color, centre);
    this.quad(p[4], p[5], p[6], p[7], color, centre);
    this.quad(p[0], p[1], p[5], p[4], color, centre);
    this.quad(p[3], p[2], p[6], p[7], color, centre);
    this.quad(p[0], p[3], p[7], p[4], color, centre);
    this.quad(p[1], p[2], p[6], p[5], color, centre);
    return this;
  }

  /**
   * Revolve a closed convex profile of [radius, axial] points around an axis
   * through `centre`. axis 'x' => wheel-style parts, axis 'y' => upright rings.
   */
  public revolve(
    profile: Array<[number, number]>,
    segs: number,
    color: ColorArg,
    centre: THREE.Vector3,
    axis: 'x' | 'y' = 'x',
    phase = 0
  ): this {
    const n = profile.length;
    let rc = 0;
    let ac = 0;
    for (const [r, ax] of profile) {
      rc += r;
      ac += ax;
    }
    rc /= n;
    ac /= n;
    const place = (r: number, ax: number, ang: number): THREE.Vector3 => {
      const c = Math.cos(ang) * r;
      const s = Math.sin(ang) * r;
      return axis === 'x'
        ? new THREE.Vector3(centre.x + ax, centre.y + c, centre.z + s)
        : new THREE.Vector3(centre.x + c, centre.y + ax, centre.z + s);
    };
    for (let j = 0; j < segs; j++) {
      const a0 = phase + (j / segs) * Math.PI * 2;
      const a1 = phase + ((j + 1) / segs) * Math.PI * 2;
      const ref = place(rc, ac, (a0 + a1) / 2);
      for (let i = 0; i < n; i++) {
        const [r0, x0] = profile[i];
        const [r1, x1] = profile[(i + 1) % n];
        if (r0 < 1e-5 && r1 < 1e-5) continue;
        this.quad(place(r0, x0, a0), place(r1, x1, a0), place(r1, x1, a1), place(r0, x0, a1), color, ref);
      }
    }
    return this;
  }

  /** Solid disc / cylinder whose axis is X. */
  public cylX(cx: number, cy: number, cz: number, radius: number, length: number, sides: number, color: ColorArg): this {
    return this.revolve(
      [
        [0, -length / 2],
        [radius, -length / 2],
        [radius, length / 2],
        [0, length / 2],
      ],
      sides,
      color,
      new THREE.Vector3(cx, cy, cz),
      'x',
      Math.PI / sides
    );
  }

  /** Low-poly blob (icosahedron), optionally squashed. */
  public blob(
    cx: number,
    cy: number,
    cz: number,
    radius: number,
    color: ColorArg,
    sx = 1,
    sy = 1,
    sz = 1,
    detail = 0
  ): this {
    _mat.compose(_pos.set(cx, cy, cz), _quat.identity(), _scale.set(sx, sy, sz));
    return this.add(new THREE.IcosahedronGeometry(radius, detail), color, _mat.clone());
  }

  public build(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    return geo;
  }
}

/** Ellipse-ish closed loop in the plane perpendicular to Y (used for torso / helmet lofts). */
export function ringXZ(
  y: number,
  halfW: number,
  halfD: number,
  count: number,
  zOff = 0,
  tiltFront = 0,
  tiltBack = 0
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k < count; k++) {
    const ang = ((k + 0.5) / count) * Math.PI * 2;
    const sz = Math.sin(ang);
    const yy = y + (sz > 0 ? tiltFront : tiltBack) * Math.abs(sz);
    pts.push(new THREE.Vector3(Math.cos(ang) * halfW, yy, zOff + sz * halfD));
  }
  return pts;
}

/** Rectangle-ish closed loop in the plane perpendicular to Z (used for saddle / shoe lofts). */
export function ringXY(z: number, halfW: number, yBottom: number, yTop: number, bevel = 0.3): THREE.Vector3[] {
  const b = halfW * bevel;
  return [
    new THREE.Vector3(-halfW + b, yBottom, z),
    new THREE.Vector3(halfW - b, yBottom, z),
    new THREE.Vector3(halfW, yBottom + (yTop - yBottom) * 0.45, z),
    new THREE.Vector3(halfW - b, yTop, z),
    new THREE.Vector3(-halfW + b, yTop, z),
    new THREE.Vector3(-halfW, yBottom + (yTop - yBottom) * 0.45, z),
  ];
}

const _bx = new THREE.Vector3();
const _by = new THREE.Vector3();
const _bz = new THREE.Vector3();
const _basis = new THREE.Matrix4();

/**
 * Quaternion whose +Y axis is `yDir` and whose +Z axis is as close as possible
 * to `zHint` (both need not be normalised). Robust to degenerate hints.
 */
export function quatFromYZ(out: THREE.Quaternion, yDir: THREE.Vector3, zHint: THREE.Vector3): THREE.Quaternion {
  _by.copy(yDir);
  if (_by.lengthSq() < 1e-10) _by.set(0, 1, 0);
  _by.normalize();
  _bz.copy(zHint).addScaledVector(_by, -zHint.dot(_by));
  if (_bz.lengthSq() < 1e-8) {
    _bz.set(0, 0, 1).addScaledVector(_by, -_by.z);
    if (_bz.lengthSq() < 1e-8) _bz.set(1, 0, 0).addScaledVector(_by, -_by.x);
  }
  _bz.normalize();
  _bx.crossVectors(_by, _bz);
  _basis.makeBasis(_bx, _by, _bz);
  return out.setFromRotationMatrix(_basis);
}

/** Quaternion whose +Y axis is `yDir` and +X axis is as close as possible to `xHint`. */
export function quatFromYX(out: THREE.Quaternion, yDir: THREE.Vector3, xHint: THREE.Vector3): THREE.Quaternion {
  _by.copy(yDir);
  if (_by.lengthSq() < 1e-10) _by.set(0, 1, 0);
  _by.normalize();
  _bx.copy(xHint).addScaledVector(_by, -xHint.dot(_by));
  if (_bx.lengthSq() < 1e-8) {
    _bx.set(1, 0, 0).addScaledVector(_by, -_by.x);
    if (_bx.lengthSq() < 1e-8) _bx.set(0, 0, 1).addScaledVector(_by, -_by.z);
  }
  _bx.normalize();
  _bz.crossVectors(_bx, _by);
  _basis.makeBasis(_bx, _by, _bz);
  return out.setFromRotationMatrix(_basis);
}

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Finite-number guard for state fields that may be missing in replays. */
export function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}
