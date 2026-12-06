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

/**
 * How much geometry a bike + rider model gets. 'hero' is the local player's model (helmet view,
 * garage, replays, photo mode); 'standard' is for other riders and ghosts: same silhouette and
 * colour blocking, fine parts left out.
 */
export type ModelDetail = 'hero' | 'standard';

/** Closed cross-section loop in unit (side, up) coordinates, counter-clockwise. */
export type Section = ReadonlyArray<readonly [number, number]>;

/** One station along a pipe: centre, half-width (along the hint axis), half-height, optional cut-plane normal. */
export interface PipeNode {
  p: THREE.Vector3;
  w: number;
  h: number;
  /** Normal of the plane this ring lies in (default: the mitre plane of the two segments). */
  cut?: THREE.Vector3;
}

export interface PipeOpts {
  /** Direction the section's "side" axis is aligned to (default +X, the bike's left). */
  hint?: THREE.Vector3;
  capStart?: boolean;
  capEnd?: boolean;
  /** Per-facet colour override: segment index, facet index (0 = +side face, then counter-clockwise). */
  facetColor?: (seg: number, facet: number) => ColorArg | null | undefined;
}

/** Chamfered box section: k = 1 is a square, 0.414 a regular octagon, smaller = sharper diamond. */
export function secOct(k = 0.4142, top = 1, bottom = 1): Section {
  return [
    [bottom, -k],
    [top, k],
    [k * top, 1],
    [-k * top, 1],
    [-top, k],
    [-bottom, -k],
    [-k * bottom, -1],
    [k * bottom, -1],
  ];
}

/** Regular n-gon section with a flat facet facing each axis when n is a multiple of 4. */
export function secRound(n: number): Section {
  const out: Array<[number, number]> = [];
  const r = 1 / Math.cos(Math.PI / n);
  for (let k = 0; k < n; k++) {
    const a = ((k - 0.5) / n) * Math.PI * 2;
    out.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return out;
}

/** Rectangle section (4 facets). */
export const SEC_BOX: Section = [
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
];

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

/**
 * Texture coordinates for one triangle: fills `out` with (u, v) for a, b and c. It sees the whole
 * triangle so a wrap-round mapping can keep a face that straddles its seam in one piece.
 */
export type UvFn = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, out: number[]) => void;

/**
 * Where unprinted triangles point in a livery sheet: a block of plain white, so their vertex
 * colour shows unchanged. It is also what a mesh with no texture coordinates at all samples.
 */
export const BLANK_U = 0.012;
export const BLANK_V = 0.012;

/** Texture coordinates for a mesh built by hand that has no print: every corner on the blank block. */
export function blankUvs(vertices: number): THREE.BufferAttribute {
  const uv = new Float32Array(vertices * 2);
  for (let i = 0; i < vertices; i++) {
    uv[i * 2] = BLANK_U;
    uv[i * 2 + 1] = BLANK_V;
  }
  return new THREE.BufferAttribute(uv, 2);
}

const _uv = [0, 0, 0, 0, 0, 0];

export class GeoBuilder {
  private pos: number[] = [];
  private col: number[] = [];
  private uvs: number[] = [];
  /**
   * While set, triangles are printed: their texture coordinates come from this mapping (taken
   * before any later `applyMatrix`), and callers give them a white vertex colour.
   */
  public uv: UvFn | null = null;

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
    if (this.uv) {
      this.uv(a, p1, p2, _uv);
      this.uvs.push(_uv[0], _uv[1], _uv[2], _uv[3], _uv[4], _uv[5]);
    } else this.uvs.push(BLANK_U, BLANK_V, BLANK_U, BLANK_V, BLANK_U, BLANK_V);
  }

  /** Run `fn` with a texture mapping in force. */
  public printed(uv: UvFn, fn: () => void): this {
    const prev = this.uv;
    this.uv = uv;
    fn();
    this.uv = prev;
    return this;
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

  /**
   * Lathe an ordered profile of [radius, axial] points around an axis through `centre`. Unlike
   * `revolve` the profile may be concave (a stepped cassette, a hub with flanges) and open; the
   * winding is taken from the profile's outermost wall instead of a centroid.
   */
  public lathe(
    profile: ReadonlyArray<readonly [number, number]>,
    segs: number,
    color: ColorArg,
    centre: THREE.Vector3,
    axis: 'x' | 'y' = 'x',
    opts: {
      closed?: boolean;
      phase?: number;
      facetColor?: (facet: number, seg: number) => ColorArg | null | undefined;
      radius?: (seg: number, r: number) => number;
      /** Force the winding instead of guessing it: false = a facet running in +axial faces the axis. */
      flip?: boolean;
    } = {}
  ): this {
    const n = profile.length;
    const facets = opts.closed ? n : n - 1;
    const phase = opts.phase ?? 0;
    const place = (r: number, ax: number, j: number): THREE.Vector3 => {
      const ang = phase + (j / segs) * Math.PI * 2;
      const rr = opts.radius ? opts.radius(j % segs, r) : r;
      const c = Math.cos(ang) * rr;
      const s = Math.sin(ang) * rr;
      return axis === 'x'
        ? new THREE.Vector3(centre.x + ax, centre.y + c, centre.z + s)
        : new THREE.Vector3(centre.x + c, centre.y + ax, centre.z + s);
    };
    // Orientation: the outermost wall-like facet must face away from the axis.
    let best = -1;
    let bestR = -1;
    for (let i = 0; i < facets; i++) {
      const [r0, a0] = profile[i];
      const [r1, a1] = profile[(i + 1) % n];
      if (Math.abs(r1 - r0) > Math.abs(a1 - a0)) continue;
      const rm = (r0 + r1) / 2;
      if (rm > bestR) {
        bestR = rm;
        best = i;
      }
    }
    let flip = false;
    if (best >= 0) {
      const [r0, a0] = profile[best];
      const [r1, a1] = profile[(best + 1) % n];
      // Quad order (i,j) (i+1,j) (i+1,j+1) (i,j+1): radial part of the normal is -da for axis x, +da for axis y.
      const radial = axis === 'x' ? -(a1 - a0) : a1 - a0;
      flip = radial < 0;
      if (r0 + r1 <= 0) flip = false;
    }
    if (opts.flip !== undefined) flip = opts.flip;
    for (let j = 0; j < segs; j++) {
      for (let i = 0; i < facets; i++) {
        const [r0, a0] = profile[i];
        const [r1, a1] = profile[(i + 1) % n];
        if (r0 < 1e-6 && r1 < 1e-6) continue;
        const col = opts.facetColor?.(i, j) ?? color;
        const p00 = place(r0, a0, j);
        const p10 = place(r1, a1, j);
        const p11 = place(r1, a1, j + 1);
        const p01 = place(r0, a0, j + 1);
        if (r0 < 1e-6) {
          if (flip) this.tri(p00, p11, p10, col);
          else this.tri(p00, p10, p11, col);
        } else if (r1 < 1e-6) {
          if (flip) this.tri(p00, p01, p10, col);
          else this.tri(p00, p10, p01, col);
        } else if (flip) this.quad(p00, p01, p11, p10, col);
        else this.quad(p00, p10, p11, p01, col);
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

  /**
   * Shaped tube through a list of stations with mitred joints. The section is `sec` scaled by each
   * station's (w, h); `w` runs along `hint` (projected off the tube), `h` along tube x hint.
   * A station's `cut` slants its ring into any plane, which is how diagonal paint breaks are made.
   */
  public pipe(nodes: PipeNode[], sec: Section, colors: ColorArg | ColorArg[], opts: PipeOpts = {}): this {
    const rings = pipeRings(nodes, sec, opts.hint);
    if (rings.length < 2) return this;
    const n = sec.length;
    const cents = rings.map((ring) => {
      const c = new THREE.Vector3();
      for (const q of ring) c.add(q);
      return c.multiplyScalar(1 / ring.length);
    });
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      const base = Array.isArray(colors) ? colors[Math.min(i, colors.length - 1)] : colors;
      const ref = cents[i].clone().add(cents[i + 1]).multiplyScalar(0.5);
      for (let k = 0; k < n; k++) {
        const k2 = (k + 1) % n;
        const col = opts.facetColor?.(i, k) ?? base;
        this.quad(r0[k], r0[k2], r1[k2], r1[k], col, ref);
      }
    }
    const last = rings.length - 1;
    if (opts.capStart ?? true) {
      const col = Array.isArray(colors) ? colors[0] : colors;
      for (let k = 0; k < n; k++) this.tri(cents[0], rings[0][k], rings[0][(k + 1) % n], col, cents[1]);
    }
    if (opts.capEnd ?? true) {
      const col = Array.isArray(colors) ? colors[colors.length - 1] : colors;
      for (let k = 0; k < n; k++) this.tri(cents[last], rings[last][k], rings[last][(k + 1) % n], col, cents[last - 1]);
    }
    return this;
  }

  /**
   * Flat plate: a polygon outline in (u, v) coordinates on the plane through `origin` spanned by
   * the orthonormal axes `u`, `v`, extruded from t0 to t1 along u x v. Convex or concave.
   */
  public plate(
    outline: ReadonlyArray<readonly [number, number]>,
    origin: THREE.Vector3,
    u: THREE.Vector3,
    v: THREE.Vector3,
    t0: number,
    t1: number,
    color: ColorArg,
    opts: { faces?: boolean; walls?: boolean; wallColor?: ColorArg } = {}
  ): this {
    const nrm = new THREE.Vector3().crossVectors(u, v).normalize();
    const at = (q: readonly [number, number], t: number): THREE.Vector3 =>
      new THREE.Vector3().copy(origin).addScaledVector(u, q[0]).addScaledVector(v, q[1]).addScaledVector(nrm, t);
    const lo = outline.map((q) => at(q, t0));
    const hi = outline.map((q) => at(q, t1));
    const mid = new THREE.Vector3();
    for (const q of lo) mid.add(q);
    for (const q of hi) mid.add(q);
    mid.multiplyScalar(1 / (lo.length * 2));
    if (opts.faces ?? true) {
      const contour = outline.map((q) => new THREE.Vector2(q[0], q[1]));
      const faces = THREE.ShapeUtils.triangulateShape(contour, []);
      for (const f of faces) {
        this.tri(lo[f[0]], lo[f[1]], lo[f[2]], color, mid);
        this.tri(hi[f[0]], hi[f[1]], hi[f[2]], color, mid);
      }
    }
    if (opts.walls ?? true) {
      const wc = opts.wallColor ?? color;
      // Walls face away from the outline's interior: wind by the polygon's signed area.
      let area = 0;
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i];
        const b = outline[(i + 1) % outline.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const flip = (area > 0) !== (t1 > t0);
      for (let i = 0; i < outline.length; i++) {
        const j = (i + 1) % outline.length;
        const col = this.colorAt(wc, (lo[i].x + hi[j].x) / 2, (lo[i].y + hi[j].y) / 2, (lo[i].z + hi[j].z) / 2);
        if (flip) {
          this.pushTri(lo[i], hi[j], lo[j], col);
          this.pushTri(lo[i], hi[i], hi[j], col);
        } else {
          this.pushTri(lo[i], lo[j], hi[j], col);
          this.pushTri(lo[i], hi[j], hi[i], col);
        }
      }
    }
    return this;
  }

  /** Cylinder between two points with n flat sides (a bolt, a pin, an axle). */
  public rod(a: THREE.Vector3, b: THREE.Vector3, radius: number, sides: number, color: ColorArg, caps = true): this {
    return this.pipe(
      [
        { p: a, w: radius, h: radius },
        { p: b, w: radius, h: radius },
      ],
      secRound(sides),
      color,
      { capStart: caps, capEnd: caps, hint: Math.abs(b.x - a.x) > 0.9 * a.distanceTo(b) ? Y_AXIS : X_AXIS }
    );
  }

  /** Bake a transform into everything added so far. */
  public applyMatrix(m: THREE.Matrix4): this {
    const e = m.elements;
    const p = this.pos;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i];
      const y = p[i + 1];
      const z = p[i + 2];
      p[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
      p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    return this;
  }

  /**
   * `smooth` is a crease angle in degrees: faces that meet at less than it are shaded as one
   * curved surface, sharper edges stay crisp. 0 (the default) keeps every facet flat.
   */
  public build(smooth = 0): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    if (smooth > 0) geo.setAttribute('normal', new THREE.Float32BufferAttribute(smoothNormals(this.pos, smooth), 3));
    else geo.computeVertexNormals();
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    return geo;
  }
}

/**
 * Vertex normals for a triangle soup: each corner takes the angle-weighted average of the faces
 * that share its position and lie within `creaseDeg` of its own face.
 */
function smoothNormals(pos: number[], creaseDeg: number): Float32Array {
  const tris = pos.length / 9;
  const fn = new Float32Array(tris * 3);
  const weight = new Float32Array(tris * 3);
  const byPos = new Map<string, number[]>();
  const key = (i: number): string => `${Math.round(pos[i] * 5000)},${Math.round(pos[i + 1] * 5000)},${Math.round(pos[i + 2] * 5000)}`;
  for (let t = 0; t < tris; t++) {
    const o = t * 9;
    const ux = pos[o + 3] - pos[o];
    const uy = pos[o + 4] - pos[o + 1];
    const uz = pos[o + 5] - pos[o + 2];
    const vx = pos[o + 6] - pos[o];
    const vy = pos[o + 7] - pos[o + 1];
    const vz = pos[o + 8] - pos[o + 2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    fn[t * 3] = nx;
    fn[t * 3 + 1] = ny;
    fn[t * 3 + 2] = nz;
    for (let c = 0; c < 3; c++) {
      // Corner angle: a long thin triangle should not out-vote its neighbours.
      const i0 = o + c * 3;
      const i1 = o + ((c + 1) % 3) * 3;
      const i2 = o + ((c + 2) % 3) * 3;
      const ax = pos[i1] - pos[i0];
      const ay = pos[i1 + 1] - pos[i0 + 1];
      const az = pos[i1 + 2] - pos[i0 + 2];
      const bx = pos[i2] - pos[i0];
      const by = pos[i2 + 1] - pos[i0 + 1];
      const bz = pos[i2 + 2] - pos[i0 + 2];
      const d = (ax * bx + ay * by + az * bz) / (Math.hypot(ax, ay, az) * Math.hypot(bx, by, bz) || 1);
      weight[t * 3 + c] = len < 1e-12 ? 0 : Math.acos(d < -1 ? -1 : d > 1 ? 1 : d);
      const k = key(i0);
      const list = byPos.get(k);
      if (list) list.push(t * 3 + c);
      else byPos.set(k, [t * 3 + c]);
    }
  }
  const out = new Float32Array(tris * 9);
  const cosCrease = Math.cos((creaseDeg * Math.PI) / 180);
  for (const list of byPos.values()) {
    for (const corner of list) {
      const t = Math.floor(corner / 3);
      const nx = fn[t * 3];
      const ny = fn[t * 3 + 1];
      const nz = fn[t * 3 + 2];
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (const other of list) {
        const g = Math.floor(other / 3);
        const gx = fn[g * 3];
        const gy = fn[g * 3 + 1];
        const gz = fn[g * 3 + 2];
        if (g !== t && nx * gx + ny * gy + nz * gz < cosCrease) continue;
        const w = weight[other];
        sx += gx * w;
        sy += gy * w;
        sz += gz * w;
      }
      const len = Math.hypot(sx, sy, sz);
      const o = corner * 3;
      if (len < 1e-9) {
        out[o] = nx;
        out[o + 1] = ny;
        out[o + 2] = nz;
      } else {
        out[o] = sx / len;
        out[o + 1] = sy / len;
        out[o + 2] = sz / len;
      }
    }
  }
  return out;
}

const _pd0 = new THREE.Vector3();
const _pd1 = new THREE.Vector3();
const _pb = new THREE.Vector3();
const _pq = new THREE.Quaternion();

/** Rings of a mitred pipe (see GeoBuilder.pipe). Frames are parallel-transported along the path. */
export function pipeRings(nodes: PipeNode[], sec: Section, hint: THREE.Vector3 = X_AXIS): THREE.Vector3[][] {
  const rings: THREE.Vector3[][] = [];
  const count = nodes.length;
  if (count < 2) return rings;
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  _pd0.subVectors(nodes[1].p, nodes[0].p).normalize();
  e1.copy(hint).addScaledVector(_pd0, -hint.dot(_pd0));
  if (e1.lengthSq() < 1e-8) e1.set(0, 1, 0).addScaledVector(_pd0, -_pd0.y);
  e1.normalize();
  e2.crossVectors(_pd0, e1);
  for (let i = 0; i < count; i++) {
    const node = nodes[i];
    // _pd0 = direction of the segment arriving at this node (or leaving it, for the first).
    const hasNext = i < count - 1;
    if (hasNext) _pd1.subVectors(nodes[i + 1].p, node.p).normalize();
    else _pd1.copy(_pd0);
    if (node.cut) _pb.copy(node.cut).normalize();
    else _pb.addVectors(_pd0, _pd1).normalize();
    let denom = _pd0.dot(_pb);
    if (Math.abs(denom) < 0.2) denom = denom < 0 ? -0.2 : 0.2;
    const ring: THREE.Vector3[] = [];
    for (const [sx, sy] of sec) {
      const q = new THREE.Vector3().addScaledVector(e1, sx * node.w).addScaledVector(e2, sy * node.h);
      q.addScaledVector(_pd0, -q.dot(_pb) / denom).add(node.p);
      ring.push(q);
    }
    rings.push(ring);
    if (hasNext && i > 0) {
      _pq.setFromUnitVectors(_pd0, _pd1);
      e1.applyQuaternion(_pq);
      e2.crossVectors(_pd1, e1);
    }
    _pd0.copy(_pd1);
  }
  return rings;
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

/**
 * Outline of a plate that wraps a set of circles ([u, v, radius]): the convex hull of their
 * sampled rims, counter-clockwise. Two circles give a link, three a rocker or a dropout.
 */
export function hullOutline(circles: ReadonlyArray<readonly [number, number, number]>, samples = 8): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (const [cu, cv, r] of circles) {
    for (let k = 0; k < samples; k++) {
      const a = ((k + 0.5) / samples) * Math.PI * 2;
      pts.push([cu + Math.cos(a) * r, cv + Math.sin(a) * r]);
    }
  }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Array<[number, number]> = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-12) lower.pop();
    lower.push(p);
  }
  const upper: Array<[number, number]> = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-12) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}
