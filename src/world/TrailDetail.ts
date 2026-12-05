import * as THREE from 'three';
import { clamp, makeRng } from './noise';
import type { ZoneTheme } from './Themes';

/**
 * Solid rocks and roots on the tread (the `techRocks` / `techRoots` pieces in Trail.ts).
 *
 * Each rock and each root is data: where it sits, how big it is, its shape. That one description is
 * both what the physics rides on and what is drawn:
 *  - a rock is a small low-poly solid (an apex, a top ring, a shoulder ring and a buried base ring, in
 *    6 or 7 sectors). Its height at any point is read off exactly the triangles the mesh is made of,
 *    so the rendered rock and the physics agree to the millimetre on its exposed faces;
 *  - a root is a chain of tapering, partly buried tubes. Its height is the circle section of the
 *    tube; the mesh is a 7-sided tube around the same axis (within about a centimetre of the circle).
 *
 * Heights are relative to the tread under the point (the smooth trail surface), so a rock follows the
 * grade it sits on. `TrailDetail.heightAt` is what Terrain adds to the ground; `envelope` is what a
 * tyre actually rolls on (a wheel-radius envelope over the detail along the wheel's heading).
 */

const TAU = Math.PI * 2;
/** Elements are indexed on a 1 m grid, padded by this much, so a query at a wheel's axle finds every element its tyre can reach. */
const PAD = 0.5;
const CELL = 1;

/** A rock as a trail script lays it, in trail coordinates (before the trail is built). */
export interface RockSpec {
  s: number;
  lat: number;
  /** Height it stands proud of the tread (m). */
  h: number;
  /** Radius of its footprint at the tread (m). */
  r: number;
  /** Turn relative to the trail direction (radians). */
  yaw: number;
  /** 0 a rounded baby-head .. 1 a square-edged block. */
  square: number;
  seed: number;
}

/** A root as a trail script lays it: a path in trail coordinates, with radius and proud height at each node. */
export interface RootSpec {
  pts: { s: number; lat: number; r: number; proud: number }[];
}

export interface DetailRock {
  kind: 'rock';
  s: number;
  lat: number;
  x: number;
  z: number;
  yaw: number;
  h: number;
  /** Footprint radius at the tread. */
  r: number;
  n: number;
  /** Unit vectors of the sector rays. */
  ux: Float64Array;
  uz: Float64Array;
  /** Per ring (0 top, 1 shoulder, 2 base) and sector: distance from the centre and height. */
  rad: Float64Array;
  hgt: Float64Array;
  apex: number;
  bound2: number;
  bound: number;
  seed: number;
}

export interface DetailRootSeg {
  kind: 'root';
  root: number;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** Tube radius and axis height (relative to the tread, negative = buried) at each end. */
  ra: number;
  rb: number;
  ca: number;
  cb: number;
  cx: number;
  cz: number;
  bound: number;
}

export type DetailElement = DetailRock | DetailRootSeg;

/** What a tyre of radius R rolling along a heading meets. */
export interface Envelope {
  /** Height of the tyre's contact above the smooth tread (m, >= 0). */
  h: number;
  /** Detail height at the point itself (what a point sample of the ground already includes). */
  at: number;
  /** Where along the heading the tyre touches (m, + = ahead of the axle). */
  contact: number;
  /** What it touches: a rock, a root, or nothing. */
  kind: 'rock' | 'root' | null;
}

const EMPTY: number[] = [];

function bary(x1: number, z1: number, h1: number, x2: number, z2: number, h2: number, x3: number, z3: number, h3: number, px: number, pz: number): number {
  const d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3);
  if (Math.abs(d) < 1e-12) return Math.max(h1, h2, h3);
  const w1 = ((z2 - z3) * (px - x3) + (x3 - x2) * (pz - z3)) / d;
  const w2 = ((z3 - z1) * (px - x3) + (x1 - x3) * (pz - z3)) / d;
  return w1 * h1 + w2 * h2 + (1 - w1 - w2) * h3;
}

/** Height of a rock's surface above the tread at (px, pz), or -Infinity outside its base. */
export function rockHeight(r: DetailRock, px: number, pz: number): number {
  const dx = px - r.x;
  const dz = pz - r.z;
  if (dx * dx + dz * dz >= r.bound2) return -Infinity;
  let a = Math.atan2(dz, dx) - r.yaw;
  a -= Math.floor(a / TAU) * TAU;
  const n = r.n;
  let j = Math.floor((a / TAU) * n);
  if (j >= n) j = n - 1;
  const j1 = j + 1 === n ? 0 : j + 1;
  const ux0 = r.ux[j];
  const uz0 = r.uz[j];
  const ux1 = r.ux[j1];
  const uz1 = r.uz[j1];
  // Inner ring (starts as the apex) and outer ring of the band being tested.
  let px0 = 0;
  let pz0 = 0;
  let ph0 = r.apex;
  let px1 = 0;
  let pz1 = 0;
  let ph1 = r.apex;
  for (let k = 0; k < 3; k++) {
    const ra = r.rad[k * n + j];
    const rb = r.rad[k * n + j1];
    const qx0 = ra * ux0;
    const qz0 = ra * uz0;
    const qx1 = rb * ux1;
    const qz1 = rb * uz1;
    const qh0 = r.hgt[k * n + j];
    const qh1 = r.hgt[k * n + j1];
    const ex = qx1 - qx0;
    const ez = qz1 - qz0;
    const sideP = ex * (dz - qz0) - ez * (dx - qx0);
    const sideO = ex * -qz0 - ez * -qx0;
    if (sideP * sideO >= 0) {
      if (k === 0) return bary(0, 0, r.apex, qx0, qz0, qh0, qx1, qz1, qh1, dx, dz);
      // The quad between the rings is split along the diagonal inner[j] - outer[j+1] (as the mesh is).
      const gx = qx1 - px0;
      const gz = qz1 - pz0;
      const sX = gx * (dz - pz0) - gz * (dx - px0);
      const sI = gx * (pz1 - pz0) - gz * (px1 - px0);
      if (sX * sI >= 0) return bary(px0, pz0, ph0, px1, pz1, ph1, qx1, qz1, qh1, dx, dz);
      return bary(px0, pz0, ph0, qx1, qz1, qh1, qx0, qz0, qh0, dx, dz);
    }
    px0 = qx0;
    pz0 = qz0;
    ph0 = qh0;
    px1 = qx1;
    pz1 = qz1;
    ph1 = qh1;
  }
  return -Infinity;
}

/** Height of a root segment's surface above the tread at (px, pz), or -Infinity off it. */
export function rootHeight(e: DetailRootSeg, px: number, pz: number): number {
  const ex = e.bx - e.ax;
  const ez = e.bz - e.az;
  const l2 = ex * ex + ez * ez;
  const t = l2 > 1e-9 ? clamp(((px - e.ax) * ex + (pz - e.az) * ez) / l2, 0, 1) : 0;
  const qx = e.ax + ex * t - px;
  const qz = e.az + ez * t - pz;
  const q2 = qx * qx + qz * qz;
  const r = e.ra + (e.rb - e.ra) * t;
  if (q2 >= r * r) return -Infinity;
  return e.ca + (e.cb - e.ca) * t + Math.sqrt(r * r - q2);
}

/** Build a rock's shape from its spec: deterministic from `seed`. */
export function makeRock(spec: RockSpec, x: number, z: number, worldYaw: number): DetailRock {
  const rng = makeRng(spec.seed);
  const n = rng() < 0.5 ? 6 : 7;
  const ux = new Float64Array(n);
  const uz = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    const a = worldYaw + (j / n) * TAU;
    ux[j] = Math.cos(a);
    uz[j] = Math.sin(a);
  }
  const rad = new Float64Array(3 * n);
  const hgt = new Float64Array(3 * n);
  const h = spec.h;
  const sq = clamp(spec.square, 0, 1);
  // A square block has a high shoulder and nearly vertical sides; a baby-head is domed.
  const shoulderH = h * (0.58 + 0.24 * sq);
  const topFrac = 0.42 + 0.26 * sq;
  const bury = 0.05 + 0.05 * rng();
  // Sides between the shoulder and the ground: steep on a block, gentler on a round rock.
  const flare = 0.06 + (1 - sq) * 0.22;
  let bound = 0;
  for (let j = 0; j < n; j++) {
    const k = 0.8 + 0.34 * rng(); // irregular outline, still star-shaped
    const rShoulder = spec.r * k * (1 - flare * 0.5);
    rad[n + j] = rShoulder;
    hgt[n + j] = shoulderH * (0.88 + 0.2 * rng());
    rad[j] = rShoulder * topFrac * (0.85 + 0.3 * rng());
    hgt[j] = h * (0.84 + 0.13 * rng());
    // The base ring sits below the tread, so the rock grows out of the ground.
    const rBase = rShoulder + spec.r * flare * (0.8 + 0.4 * rng()) + bury * 0.4;
    rad[2 * n + j] = rBase;
    hgt[2 * n + j] = -bury;
    bound = Math.max(bound, rBase);
  }
  return { kind: 'rock', s: spec.s, lat: spec.lat, x, z, yaw: worldYaw, h, r: spec.r, n, ux, uz, rad, hgt, apex: h, bound: bound + 0.01, bound2: (bound + 0.01) ** 2, seed: spec.seed };
}

/** The rocks and roots of one trail, indexed for fast lookups. */
export class TrailDetail {
  private grid = new Map<number, number[]>();

  constructor(
    public readonly rocks: DetailRock[],
    public readonly roots: DetailRootSeg[]
  ) {
    const add = (idx: number, cx: number, cz: number, rad: number): void => {
      const r = rad + PAD;
      const x0 = Math.floor((cx - r) / CELL);
      const x1 = Math.floor((cx + r) / CELL);
      const z0 = Math.floor((cz - r) / CELL);
      const z1 = Math.floor((cz + r) / CELL);
      for (let ix = x0; ix <= x1; ix++) {
        for (let iz = z0; iz <= z1; iz++) {
          const k = this.key(ix, iz);
          let arr = this.grid.get(k);
          if (!arr) this.grid.set(k, (arr = []));
          arr.push(idx);
        }
      }
    };
    rocks.forEach((r, i) => add(i, r.x, r.z, r.bound));
    roots.forEach((e, i) => add(rocks.length + i, e.cx, e.cz, e.bound));
  }

  private key(ix: number, iz: number): number {
    return (ix + 30000) * 60000 + (iz + 30000);
  }

  /** Elements whose shape a tyre with its axle at (x, z) could touch. */
  public near(x: number, z: number): number[] {
    return this.grid.get(this.key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? EMPTY;
  }

  public element(i: number): DetailElement {
    return i < this.rocks.length ? this.rocks[i] : this.roots[i - this.rocks.length];
  }

  /** Height of the detail at one point: 0 on bare tread. `list` (from `near`) saves the lookup. */
  public heightAt(x: number, z: number, list: number[] = this.near(x, z)): number {
    let h = 0;
    const nr = this.rocks.length;
    for (let k = 0; k < list.length; k++) {
      const i = list[k];
      const v = i < nr ? rockHeight(this.rocks[i], x, z) : rootHeight(this.roots[i - nr], x, z);
      if (v > h) h = v;
    }
    return h;
  }

  /** Which element is highest at a point (for the surface and the wet grip): null on bare tread. */
  public kindAt(x: number, z: number, list: number[] = this.near(x, z)): 'rock' | 'root' | null {
    let h = 0.004;
    let kind: 'rock' | 'root' | null = null;
    const nr = this.rocks.length;
    for (let k = 0; k < list.length; k++) {
      const i = list[k];
      const v = i < nr ? rockHeight(this.rocks[i], x, z) : rootHeight(this.roots[i - nr], x, z);
      if (v > h) {
        h = v;
        kind = i < nr ? 'rock' : 'root';
      }
    }
    return kind;
  }

  /**
   * What a tyre of radius `R` meets with its axle over (x, z), rolling along (fx, fz) on smooth ground
   * of grade `slope` along that heading: the highest point of the detail the wheel's circle reaches,
   * relative to the circle resting on the smooth tread. A 0.36 m tyre meets a 25 cm block about 34 cm
   * before its edge and rolls up it along its own arc; it bridges a narrow gap between two rocks.
   */
  public envelope(x: number, z: number, fx: number, fz: number, slope: number, R: number, out: Envelope, list: number[] = this.near(x, z)): Envelope {
    out.h = 0;
    out.at = 0;
    out.contact = 0;
    out.kind = null;
    if (!list.length) return out;
    const m = 9;
    let best = -Infinity;
    let base = -Infinity;
    let bestAt = 0;
    for (let k = -m; k <= m; k++) {
      const d = (k / m) * R;
      const sag = R - Math.sqrt(R * R - d * d);
      const ground = slope * d - sag;
      if (ground > base) base = ground;
      const det = this.heightAt(x + fx * d, z + fz * d, list);
      if (k === 0) out.at = det;
      const v = det + ground;
      if (v > best) {
        best = v;
        bestAt = d;
      }
    }
    const h = best - base;
    if (h > 1e-4) {
      out.h = h;
      out.contact = bestAt;
      out.kind = this.kindAt(x + fx * bestAt, z + fz * bestAt, list);
    }
    return out;
  }

  /** The top of whatever stands within the tyre's reach ahead of (x, z): the height of the edge it is about to climb. */
  public topAhead(x: number, z: number, fx: number, fz: number, R: number, list: number[] = this.near(x, z)): number {
    let top = 0;
    for (let k = 0; k <= 8; k++) {
      const d = (k / 8) * R;
      top = Math.max(top, this.heightAt(x + fx * d, z + fz * d, list));
    }
    return top;
  }
}

// ---------------------------------------------------------------------------------------------
// Meshes
// ---------------------------------------------------------------------------------------------

export interface DetailMeshes {
  rocks: THREE.Mesh | null;
  roots: THREE.Mesh | null;
  triangles: number;
}

/**
 * The rocks and roots of a trail as two merged, flat-shaded meshes (two draw calls per world),
 * coloured from the theme's rock, trail-rock and dirt colours. `ground` is the smooth tread height
 * (without the detail): every vertex sits at ground + its own height, exactly where the physics has it.
 */
export function buildDetailMeshes(detail: TrailDetail, theme: ZoneTheme, ground: (x: number, z: number) => number): DetailMeshes {
  const pal = theme.palette;
  const rockCols = (pal.rock.length ? pal.rock : [0x777777]).map((c) => new THREE.Color(c));
  const trailRock = new THREE.Color(pal.trailRock);
  const dirtDark = new THREE.Color(pal.dirtDark);
  const dirtLight = new THREE.Color(pal.dirtLight);
  const tmp = new THREE.Color();
  const face = new THREE.Color();
  let tris = 0;

  // ---- rocks ----
  const rp: number[] = [];
  const rc: number[] = [];
  const tri = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, col: THREE.Color, pos: number[], cols: number[]): void => {
    // Face up (counter-clockwise seen from above), whatever order the corners came in.
    const ux = bx - ax;
    const uz = bz - az;
    const vx = cx - ax;
    const vz = cz - az;
    if (ux * vz - uz * vx > 0) pos.push(ax, ay, az, cx, cy, cz, bx, by, bz);
    else pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    for (let i = 0; i < 3; i++) cols.push(col.r, col.g, col.b);
    tris++;
  };
  for (const r of detail.rocks) {
    const rng = makeRng(r.seed * 7 + 13);
    const n = r.n;
    const gy = (dx: number, dz: number): number => ground(r.x + dx, r.z + dz);
    const base = tmp.copy(rockCols[Math.floor(rng() * rockCols.length) % rockCols.length]).lerp(trailRock, 0.35 + rng() * 0.3).clone();
    const vx = (k: number, j: number): number => r.rad[k * n + j] * r.ux[j];
    const vz = (k: number, j: number): number => r.rad[k * n + j] * r.uz[j];
    const vy = (k: number, j: number): number => gy(vx(k, j), vz(k, j)) + r.hgt[k * n + j];
    const apexY = gy(0, 0) + r.apex;
    for (let j = 0; j < n; j++) {
      const j1 = (j + 1) % n;
      const shade = 0.86 + rng() * 0.26;
      // Top: weathered and dusty.
      face.copy(base).multiplyScalar(shade * 1.08).lerp(dirtLight, 0.12);
      tri(r.x, apexY, r.z, r.x + vx(0, j), vy(0, j), r.z + vz(0, j), r.x + vx(0, j1), vy(0, j1), r.z + vz(0, j1), face, rp, rc);
      // Shoulder: the rock itself.
      face.copy(base).multiplyScalar(shade);
      tri(r.x + vx(0, j), vy(0, j), r.z + vz(0, j), r.x + vx(0, j1), vy(0, j1), r.z + vz(0, j1), r.x + vx(1, j1), vy(1, j1), r.z + vz(1, j1), face, rp, rc);
      tri(r.x + vx(0, j), vy(0, j), r.z + vz(0, j), r.x + vx(1, j1), vy(1, j1), r.z + vz(1, j1), r.x + vx(1, j), vy(1, j), r.z + vz(1, j), face, rp, rc);
      // Sides into the ground: stained by the dirt kicked onto them.
      face.copy(base).multiplyScalar(shade * 0.9).lerp(dirtDark, 0.28);
      tri(r.x + vx(1, j), vy(1, j), r.z + vz(1, j), r.x + vx(1, j1), vy(1, j1), r.z + vz(1, j1), r.x + vx(2, j1), vy(2, j1), r.z + vz(2, j1), face, rp, rc);
      tri(r.x + vx(1, j), vy(1, j), r.z + vz(1, j), r.x + vx(2, j1), vy(2, j1), r.z + vz(2, j1), r.x + vx(2, j), vy(2, j), r.z + vz(2, j), face, rp, rc);
    }
  }

  // ---- roots: a 7-sided tube along each chain of segments ----
  // Dark, wet-looking bark against the tread, worn paler only along the crest where tyres cross.
  const bark = [new THREE.Color(0x4a3020), new THREE.Color(0x5a3b22), new THREE.Color(0x3d2818)].map((c) => c.lerp(dirtDark, 0.12));
  const scuff = new THREE.Color(0x9a7a52).lerp(dirtLight, 0.2);
  const op: number[] = [];
  const oc: number[] = [];
  const SIDES = 7;
  const ring = (e: DetailRootSeg, end: 0 | 1, out: Float64Array): void => {
    const x = end ? e.bx : e.ax;
    const z = end ? e.bz : e.az;
    const r = end ? e.rb : e.ra;
    const c = end ? e.cb : e.ca;
    const dx = e.bx - e.ax;
    const dz = e.bz - e.az;
    const l = Math.hypot(dx, dz) || 1;
    const sx = -dz / l;
    const sz = dx / l;
    for (let k = 0; k < SIDES; k++) {
      // Vertex 0 on top, so the tube's crest is a ridge the tyre meets (within 4 % of the radius of the
      // circle). Each vertex stands on the ground under it, as the physics has it (a root climbing the
      // cut bank follows the bank).
      const a = (k / SIDES) * TAU;
      const up = Math.cos(a);
      const side = Math.sin(a);
      const vx = x + sx * side * r;
      const vz = z + sz * side * r;
      out[k * 3] = vx;
      out[k * 3 + 1] = ground(vx, vz) + c + up * r;
      out[k * 3 + 2] = vz;
    }
  };
  const A = new Float64Array(SIDES * 3);
  const B = new Float64Array(SIDES * 3);
  let rootIdx = -1;
  let col = bark[0];
  for (let i = 0; i < detail.roots.length; i++) {
    const e = detail.roots[i];
    if (e.root !== rootIdx) {
      rootIdx = e.root;
      col = bark[rootIdx % bark.length];
    }
    ring(e, 0, A);
    ring(e, 1, B);
    for (let k = 0; k < SIDES; k++) {
      const k1 = (k + 1) % SIDES;
      // Above ground only: the buried half of the tube is never seen.
      const topness = (Math.cos(((k + 0.5) / SIDES) * TAU) + 1) / 2;
      if (topness < 0.25 && e.ca + e.ra * Math.cos(((k + 0.5) / SIDES) * TAU) < -0.02 && e.cb + e.rb * Math.cos(((k + 0.5) / SIDES) * TAU) < -0.02) continue;
      face.copy(col).multiplyScalar(0.85 + 0.25 * topness);
      // The crest is worn pale where tyres cross it.
      if (topness > 0.8) face.lerp(scuff, 0.22);
      // Wind each face to point away from the axis (front faces outward).
      const ax = (A[k * 3] + A[k1 * 3] + B[k * 3] + B[k1 * 3]) / 4;
      const ay = (A[k * 3 + 1] + A[k1 * 3 + 1] + B[k * 3 + 1] + B[k1 * 3 + 1]) / 4;
      const az = (A[k * 3 + 2] + A[k1 * 3 + 2] + B[k * 3 + 2] + B[k1 * 3 + 2]) / 4;
      const mx = (e.ax + e.bx) / 2;
      const mz = (e.az + e.bz) / 2;
      const my = (ground(e.ax, e.az) + e.ca + ground(e.bx, e.bz) + e.cb) / 2;
      const e1x = B[k * 3] - A[k * 3];
      const e1y = B[k * 3 + 1] - A[k * 3 + 1];
      const e1z = B[k * 3 + 2] - A[k * 3 + 2];
      const e2x = B[k1 * 3] - A[k * 3];
      const e2y = B[k1 * 3 + 1] - A[k * 3 + 1];
      const e2z = B[k1 * 3 + 2] - A[k * 3 + 2];
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const out = nx * (ax - mx) + ny * (ay - my) + nz * (az - mz) > 0;
      const push = (v: Float64Array, q: number): void => {
        op.push(v[q * 3], v[q * 3 + 1], v[q * 3 + 2]);
        oc.push(face.r, face.g, face.b);
      };
      if (out) {
        push(A, k);
        push(B, k);
        push(B, k1);
        push(A, k);
        push(B, k1);
        push(A, k1);
      } else {
        push(A, k);
        push(B, k1);
        push(B, k);
        push(A, k);
        push(A, k1);
        push(B, k1);
      }
      tris += 2;
    }
  }

  const mesh = (pos: number[], cols: number[], rough: number): THREE.Mesh | null => {
    if (!pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0, flatShading: true }));
    m.castShadow = true;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    return m;
  };
  return { rocks: mesh(rp, rc, 0.9), roots: mesh(op, oc, 0.85), triangles: tris };
}
