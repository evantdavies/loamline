import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, fbm, hash2, makeRng } from './noise';
import { Terrain } from './Terrain';
import { PropKind, ZoneTheme } from './Themes';
import { Trail } from './Trail';
import type { SolidObstacle } from './ZoneStructures';

// ---------------------------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------------------------

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();

function xf(px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 {
  E.set(rx, ry, rz);
  Q.setFromEuler(E);
  return new THREE.Matrix4().compose(V.set(px, py, pz), Q, S.set(sx, sy, sz));
}

/** Bake a transform + flat colour into a geometry (non-indexed so facets stay crisp). */
export function part(geo: THREE.BufferGeometry, color: number | THREE.Color, m?: THREE.Matrix4): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (m) g.applyMatrix4(m);
  const c = color instanceof THREE.Color ? color : new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  return g;
}

export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false)!;
  g.computeVertexNormals();
  for (const p of parts) p.dispose();
  return g;
}

/** Knock a low-poly solid out of true so no two rocks / canopies look machined. */
function jitter(geo: THREE.BufferGeometry, amount: number, seed: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // Hash on the position so shared corners move together and the solid stays closed.
    const k = Math.round(x * 53.1) * 7.13 + Math.round(y * 53.1) * 3.71 + Math.round(z * 53.1) * 1.93 + seed;
    p.setXYZ(
      i,
      x + (hash2(k, 1.7) - 0.5) * amount,
      y + (hash2(k, 5.3) - 0.5) * amount,
      z + (hash2(k, 9.1) - 0.5) * amount
    );
  }
  return g;
}

const grey = (v: number): THREE.Color => new THREE.Color(v, v, v);

type P3 = [number, number, number];
const TAU = Math.PI * 2;

/** Hand-built triangle soup with a baked brightness per corner (shadows lean slightly cool). */
class Soup {
  private pos: number[] = [];
  private col: number[] = [];
  public constructor(private base: THREE.Color = new THREE.Color(1, 1, 1)) {}

  /** Adds a triangle wound so that it faces away from `inside`. */
  public tri(a: P3, b: P3, c: P3, inside: P3, va: number, vb = va, vc = va): void {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const wx = c[0] - a[0];
    const wy = c[1] - a[1];
    const wz = c[2] - a[2];
    const nx = uy * wz - uz * wy;
    const ny = uz * wx - ux * wz;
    const nz = ux * wy - uy * wx;
    const flip = nx * (a[0] - inside[0]) + ny * (a[1] - inside[1]) + nz * (a[2] - inside[2]) < 0;
    const p = flip ? [a, c, b] : [a, b, c];
    const v = flip ? [va, vc, vb] : [va, vb, vc];
    for (let i = 0; i < 3; i++) {
      this.pos.push(p[i][0], p[i][1], p[i][2]);
      const k = clamp(v[i], 0, 1);
      const d = 1 - k;
      this.col.push(this.base.r * k * (1 - 0.1 * d), this.base.g * k * (1 - 0.02 * d), this.base.b * k * (1 + 0.08 * d));
    }
  }

  /** Open pyramid from a small ring at `base` to a point: twigs, blades, stubs. */
  public spike(base: P3, tip: P3, r: number, v0: number, v1: number, sides = 3, spin = 0): void {
    const dx = tip[0] - base[0];
    const dy = tip[1] - base[1];
    const dz = tip[2] - base[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    // Any vector not parallel to the axis gives a usable ring basis.
    const ref: P3 = Math.abs(dy) > len * 0.9 ? [1, 0, 0] : [0, 1, 0];
    let ax = dy * ref[2] - dz * ref[1];
    let ay = dz * ref[0] - dx * ref[2];
    let az = dx * ref[1] - dy * ref[0];
    const al = Math.hypot(ax, ay, az) || 1;
    ax /= al;
    ay /= al;
    az /= al;
    const bx = (dy * az - dz * ay) / len;
    const by = (dz * ax - dx * az) / len;
    const bz = (dx * ay - dy * ax) / len;
    const ring: P3[] = [];
    for (let j = 0; j < sides; j++) {
      const a = spin + (j / sides) * TAU;
      const c = Math.cos(a) * r;
      const s = Math.sin(a) * r;
      ring.push([base[0] + ax * c + bx * s, base[1] + ay * c + by * s, base[2] + az * c + bz * s]);
    }
    const mid: P3 = [base[0] + dx * 0.2, base[1] + dy * 0.2, base[2] + dz * 0.2];
    for (let j = 0; j < sides; j++) this.tri(ring[j], ring[(j + 1) % sides], tip, mid, v0, v0, v1);
  }

  /** Open tube through horizontal rings (no end caps: they are buried or hidden). */
  public tube(rings: { c: P3; r: number; v: number }[], sides: number, spin = 0): void {
    const pts = rings.map((ring, k) => {
      const out: P3[] = [];
      for (let j = 0; j < sides; j++) {
        const a = spin + k * 0.5 + (j / sides) * TAU;
        out.push([ring.c[0] + Math.sin(a) * ring.r, ring.c[1], ring.c[2] + Math.cos(a) * ring.r]);
      }
      return out;
    });
    for (let k = 0; k < rings.length - 1; k++) {
      const lo = rings[k];
      const hi = rings[k + 1];
      const mid: P3 = [(lo.c[0] + hi.c[0]) / 2, (lo.c[1] + hi.c[1]) / 2, (lo.c[2] + hi.c[2]) / 2];
      for (let j = 0; j < sides; j++) {
        const j1 = (j + 1) % sides;
        this.tri(pts[k][j], pts[k][j1], pts[k + 1][j1], mid, lo.v, lo.v, hi.v);
        this.tri(pts[k][j], pts[k + 1][j1], pts[k + 1][j], mid, lo.v, hi.v, hi.v);
      }
    }
  }

  public geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    return g;
  }
}

/** Re-shade an already baked part by height: dark underside, light crown. */
function shadeY(g: THREE.BufferGeometry, y0: number, y1: number, v0: number, v1: number): THREE.BufferGeometry {
  const p = g.attributes.position as THREE.BufferAttribute;
  const c = g.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const k = clamp((p.getY(i) - y0) / (y1 - y0), 0, 1);
    const v = v0 + (v1 - v0) * k * k * (3 - 2 * k);
    const d = 1 - v;
    c.setXYZ(i, v * (1 - 0.1 * d), v * (1 - 0.02 * d), v * (1 + 0.08 * d));
  }
  return g;
}

/** A leaf clump: lumpy icosahedron, lit from above in its vertex colours. */
function blob(r: number, seed: number, x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, vTop: number, lump = 0.2): THREE.BufferGeometry {
  const g = part(jitter(new THREE.IcosahedronGeometry(r, 1), r * lump, seed), 0xffffff, xf(x, y, z, 0, yaw, 0, sx, sy, sz));
  return shadeY(g, y - r * sy * 0.9, y + r * sy * 0.9, vTop * 0.64, vTop);
}

interface PropGeo {
  /** Tinted per instance (foliage). */
  foliage: THREE.BufferGeometry | null;
  /** Untinted (trunks, stems). */
  trunk: THREE.BufferGeometry | null;
  /** Collision radius at scale 1 (0 = none). */
  radius: number;
  height: number;
}

interface ConiferLook {
  /** Radial facets per tier. */
  sides: number;
  /** How many of the lowest tiers get a dark underside. */
  caps: number;
  /** Tier height as a multiple of tier spacing (below 1 leaves gaps that show the trunk). */
  overlap: number;
  /** Sideways drift of the leader at the tip, metres. */
  bend: number;
  /** One-sidedness of the crown, 0..0.3. */
  asym: number;
  /** Bare dead branches under the crown. */
  stubs: number;
  /** How unevenly the skirt hems hang, as a fraction of tier height. */
  ragged: number;
  trunkSides: number;
  /** How far up the crown the trunk mesh runs, 0..1. */
  trunkTo: number;
  bark: number;
}

/**
 * Conifer built from ragged skirts hung on a slightly bent leader. Each skirt darkens toward the
 * tier above it and the whole crown lightens with height, so the tree has form even in flat light.
 * The far model is the same recipe with fewer tiers, so outline and colour match across the LOD swap.
 */
function conifer(tiers: number, baseR: number, height: number, trunkH: number, droop: number, seed: number, o: ConiferLook): PropGeo {
  const canopyH = height - trunkH;
  const bendA = hash2(seed, 91.3) * TAU;
  const asymA = hash2(seed, 93.7) * TAU;
  const leader = (y: number): P3 => {
    const k = clamp((y - trunkH * 0.6) / (height - trunkH * 0.6), 0, 1);
    const d = o.bend * k * k;
    return [Math.sin(bendA) * d, y, Math.cos(bendA) * d];
  };
  const f = new Soup();
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers;
    const last = i === tiers - 1;
    const r = baseR * (1 - u * 0.93) * (0.92 + hash2(seed + i, 4.1) * 0.16);
    const h = last ? height - (trunkH + canopyH * u - droop) : (canopyH / tiers) * (o.overlap - u * 0.3);
    const y0 = trunkH + canopyH * u - droop;
    const c0 = leader(y0);
    const apex = leader(y0 + h);
    const rot = hash2(seed, i + 0.5) * TAU;
    const v = 0.7 + 0.3 * Math.pow(u, 0.8);
    const rim: P3[] = [];
    const rv: number[] = [];
    for (let j = 0; j < o.sides; j++) {
      const a = rot + ((j + (hash2(seed + i * 7, j + 1.3) - 0.5) * 0.55) / o.sides) * TAU;
      const rr = r * (0.8 + hash2(seed + i * 5, j + 2.9) * 0.38) * (1 + o.asym * Math.cos(a - asymA));
      rim.push([c0[0] + Math.sin(a) * rr, y0 - hash2(seed + i * 3, j + 7.7) * h * o.ragged, c0[2] + Math.cos(a) * rr]);
      rv.push(Math.min(1, v * (0.9 + hash2(seed + i * 11, j + 5.1) * 0.2)));
    }
    const inside: P3 = [c0[0], y0 + h * 0.35, c0[2]];
    const under: P3 = [c0[0], y0 + h * 0.12, c0[2]];
    for (let j = 0; j < o.sides; j++) {
      const j1 = (j + 1) % o.sides;
      // Dark toward the apex: that is where the tier above shades this one.
      f.tri(rim[j], rim[j1], apex, inside, rv[j], rv[j1], last ? 1 : v * 0.6);
      if (i < o.caps) f.tri(rim[j], rim[j1], under, inside, v * 0.56, v * 0.56, v * 0.4);
    }
  }
  const t = new Soup(new THREE.Color(o.bark));
  const topY = trunkH + canopyH * o.trunkTo;
  const midY = trunkH * 0.48;
  t.tube(
    [
      { c: [0, -0.35, 0], r: baseR * 0.165, v: 0.54 },
      { c: [0, 0.22, 0], r: baseR * 0.135, v: 0.66 },
      { c: leader(midY), r: baseR * 0.1, v: 0.82 },
      { c: leader(topY), r: baseR * 0.042, v: 1 },
    ],
    o.trunkSides,
    seed
  );
  for (let k = 0; k < o.stubs; k++) {
    const a = hash2(seed + k, 61.1) * TAU;
    const y = trunkH * (0.5 + (0.48 * (k + 0.5)) / o.stubs);
    const len = baseR * (0.3 + hash2(seed + k, 67.3) * 0.28);
    t.spike([0, y, 0], [Math.sin(a) * len, y + len * (0.25 - hash2(seed + k, 71.9) * 0.5), Math.cos(a) * len], baseR * 0.028, 0.95, 0.7, 6, k);
  }
  return { foliage: merge([f.geo()]), trunk: merge([t.geo()]), radius: baseR * 0.14 + 0.1, height };
}

const PINE: ConiferLook = { sides: 12, caps: 3, overlap: 1.72, bend: 0.5, asym: 0.22, stubs: 4, ragged: 0.18, trunkSides: 10, trunkTo: 0.34, bark: 0x5a3a24 };
const FIR: ConiferLook = { sides: 12, caps: 2, overlap: 1.88, bend: 0.3, asym: 0.12, stubs: 3, ragged: 0.18, trunkSides: 10, trunkTo: 0.34, bark: 0x4a3322 };
// Larch: slim and airy, steep skirts with long uneven hems, the pole showing between them.
const LARCH: ConiferLook = { sides: 11, caps: 3, overlap: 1.34, bend: 0.4, asym: 0.2, stubs: 2, ragged: 0.38, trunkSides: 10, trunkTo: 0.9, bark: 0x5b4634 };

function coniferOf(kind: 'pine' | 'fir' | 'larch', far: boolean): PropGeo {
  const look = kind === 'pine' ? PINE : kind === 'fir' ? FIR : LARCH;
  const o: ConiferLook = far ? { ...look, sides: 7, caps: 1, stubs: 0, trunkSides: 5 } : look;
  if (kind === 'pine') return conifer(far ? 4 : 6, 2.0, 8.6, 2.4, 0.2, 11, o);
  if (kind === 'fir') return conifer(far ? 4 : 8, 1.8, 12.5, 1.7, 0.5, 23, o);
  return conifer(far ? 4 : 7, 1.5, 7.4, 1.8, 0.1, 37, o);
}

/** Broadleaf / shrub tree: a forked trunk carrying a few leaf clumps. Blobs are [x, y, z, r]. */
function blobTree(trunkH: number, trunkR: number, trunkColor: number, blobs: [number, number, number, number][], seed: number, far = false): PropGeo {
  let yMin = Infinity;
  let yMax = -Infinity;
  for (const [, y, , r] of blobs) {
    yMin = Math.min(yMin, y - r);
    yMax = Math.max(yMax, y + r);
  }
  const main = blobs[0];
  const foliage = far
    ? [
        // One clump standing in for the crown, shaded over the same height range as the near model.
        shadeY(
          part(jitter(new THREE.IcosahedronGeometry(main[3] * 1.22, 1), main[3] * 0.22, seed + 97), 0xffffff, xf(0, (yMin + yMax) * 0.5, 0, 0, 0, 0, 1.08, (yMax - yMin) / (main[3] * 2.5), 1.02)),
          yMin,
          yMax,
          0.6,
          1
        ),
      ]
    : blobs.map(([x, y, z, r], i) =>
        blob(r, seed + i * 5, x, y, z, i * 1.3, 1 + hash2(seed, i) * 0.12, 0.8 + hash2(i, seed) * 0.1, 1, 0.8 + 0.2 * clamp((y + r - yMin) / (yMax - yMin), 0, 1))
      );
  const t = new Soup(new THREE.Color(trunkColor));
  const lean = trunkH * 0.05;
  t.tube(
    [
      { c: [0, -0.25, 0], r: trunkR * 1.32, v: 0.48 },
      { c: [lean * 0.25, trunkH * 0.18, -lean * 0.12], r: trunkR * 1.06, v: 0.72 },
      { c: [lean, trunkH * 0.48, -lean * 0.5], r: trunkR * 0.85, v: 0.96 },
      { c: [(lean + main[0]) * 0.5, trunkH * 0.76, (-lean * 0.5 + main[2]) * 0.5], r: trunkR * 0.66, v: 0.94 },
      { c: [main[0], trunkH, main[2]], r: trunkR * 0.48, v: 0.9 },
    ],
    far ? 5 : 10,
    seed
  );
  if (!far && blobs.length > 1) {
    for (let bIdx = 1; bIdx < Math.min(blobs.length, 3); bIdx++) {
      const side = blobs[bIdx];
      t.spike([lean, trunkH * (0.44 + bIdx * 0.08), -lean * 0.5], [side[0], side[1], side[2]], trunkR * 0.48, 1, 0.85, 6, bIdx);
    }
  }
  return { foliage: merge(foliage), trunk: merge([t.geo()]), radius: trunkR + 0.08, height: trunkH + 2 };
}

const BIRCH_BLOBS: [number, number, number, number][] = [
  [0.15, 4.7, 0.05, 1.3],
  [-0.85, 3.85, 0.45, 1.0],
  [0.9, 3.6, -0.4, 0.92],
  [-0.1, 5.7, -0.1, 0.8],
];
const JUNIPER_BLOBS: [number, number, number, number][] = [
  [0.1, 2.05, 0, 1.15],
  [0.8, 1.55, 0.3, 0.85],
  [-0.7, 1.75, -0.4, 0.8],
];

function buildProp(kind: PropKind, far = false): PropGeo {
  switch (kind) {
    case 'pine':
    case 'fir':
    case 'larch':
      return coniferOf(kind, far);
    case 'birch':
      return blobTree(4.4, 0.13, 0xe9e4d8, BIRCH_BLOBS, 41, far);
    case 'juniper':
      return blobTree(1.5, 0.2, 0x6b5440, JUNIPER_BLOBS, 53, far);
    case 'snag': {
      // Weathered, broken-topped trunk with a kink and a handful of dead limbs.
      const t = new Soup(new THREE.Color(0x8a7a68));
      t.tube(
        [
          { c: [0, -0.28, 0], r: 0.29, v: 0.54 },
          { c: [0.04, 0.9, -0.02], r: 0.22, v: 0.74 },
          { c: [0.12, 3.0, -0.06], r: 0.15, v: 0.92 },
          { c: [0.02, 4.6, 0.03], r: 0.1, v: 0.97 },
          { c: [-0.08, 6.0, 0.1], r: 0.05, v: 1 },
        ],
        far ? 5 : 10,
        0.4
      );
      const limbs: [number, number, number, number][] = [
        [3.9, 0.3, 1.5, 0.5],
        [4.8, 2.6, 1.15, 0.6],
        [3.0, 4.4, 0.95, -0.15],
        [2.2, 1.5, 0.6, -0.25],
        [5.3, 5.4, 0.7, 0.7],
        [4.3, 3.6, 0.85, 0.1],
      ];
      if (!far) {
        for (const [y, a, len, rise] of limbs) t.spike([0.05, y, 0], [Math.sin(a) * len, y + len * rise, Math.cos(a) * len], 0.045, 0.9, 1, 6, a);
      }
      return { foliage: null, trunk: merge([t.geo()]), radius: 0.3, height: 6 };
    }
    case 'bush':
      return {
        foliage: merge([
          blob(0.62, 61, 0, 0.36, 0, 0, 1, 0.8, 1, 0.92, 0.3),
          blob(0.44, 67, 0.5, 0.3, 0.2, 1, 1.05, 0.9, 0.95, 1, 0.3),
          blob(0.38, 71, -0.42, 0.24, -0.27, 2, 1.1, 0.72, 1, 0.84, 0.3),
        ]),
        trunk: null,
        radius: 0,
        height: 0.9,
      };
    case 'sage': {
      // Low silvery mound with dry flower stalks standing out of it.
      const s = new Soup();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + hash2(i, 31) * 0.9;
        const d = 0.08 + hash2(i, 37) * 0.2;
        const h = 0.42 + hash2(i, 41) * 0.3;
        const bx = Math.sin(a) * d;
        const bz = Math.cos(a) * d;
        s.spike([bx, 0.12, bz], [bx * 2.1, h, bz * 2.1], 0.035, 0.55, 1, 3, i);
      }
      return { foliage: merge([blob(0.42, 73, 0, 0.17, 0, 0, 1.25, 0.62, 1.05, 0.88, 0.3), s.geo()]), trunk: null, radius: 0, height: 0.5 };
    }
    case 'yucca': {
      // Two rings of blades: a splayed outer rosette and a tighter upright heart.
      const s = new Soup();
      for (let i = 0; i < 16; i++) {
        const inner = i >= 10;
        const a = (inner ? (i - 10) / 6 : i / 10) * TAU + hash2(i, 3) * 0.5;
        const tilt = inner ? 0.22 + hash2(i, 5) * 0.25 : 0.7 + hash2(i, 5) * 0.55;
        const len = inner ? 0.78 + hash2(i, 9) * 0.18 : 0.6 + hash2(i, 9) * 0.3;
        const bx = Math.sin(a) * 0.06;
        const bz = Math.cos(a) * 0.06;
        s.spike([bx, 0.02, bz], [Math.sin(a) * Math.sin(tilt) * len, 0.02 + Math.cos(tilt) * len, Math.cos(a) * Math.sin(tilt) * len], inner ? 0.05 : 0.065, 0.5, inner ? 1 : 0.78 + hash2(i, 7) * 0.2, 3, i);
      }
      return { foliage: merge([s.geo()]), trunk: null, radius: 0, height: 0.9 };
    }
    case 'fern': {
      // Arching fronds: narrow at the crown, broad at the shoulder, tips nodding back down.
      const s = new Soup();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + hash2(i, 1) * 0.6;
        const len = 0.62 + hash2(i, 2) * 0.4;
        const lift = 0.3 + hash2(i, 4) * 0.2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const at = (d: number, y: number, w: number): P3 => [ca * d - sa * w, y, sa * d + ca * w];
        const tipV = 0.82 + hash2(i, 5) * 0.18;
        const below: P3 = [ca * len * 0.5, -1, sa * len * 0.5];
        const A = at(0.02, 0.03, -0.035);
        const B = at(0.02, 0.03, 0.035);
        const C = at(len * 0.58, lift, 0.15);
        const D = at(len * 0.58, lift, -0.15);
        s.tri(A, B, C, below, 0.45, 0.45, tipV * 0.85);
        s.tri(A, C, D, below, 0.45, tipV * 0.85, tipV * 0.85);
        s.tri(D, C, at(len, lift * 0.42, 0), below, tipV * 0.85, tipV * 0.85, tipV);
      }
      return { foliage: merge([s.geo()]), trunk: null, radius: 0, height: 0.4 };
    }
  }
}

/** Cheap stand-ins for trees the rider never gets close to: same recipes, fewer facets. */
function buildPropFar(kind: PropKind): PropGeo {
  return buildProp(kind, true);
}

/** Angular, bedded rock: a buried dark skirt, stepped geological shoulders, and a weathered crest. */
function rockGeo(seed: number): THREE.BufferGeometry {
  const s = new Soup();
  const n = seed === 2 ? 12 : seed === 1 ? 10 : 11;
  const tiltA = hash2(seed, 2.2) * TAU;
  const ring = (level: number, r: number, y: number, tilt: number): P3[] => {
    const out: P3[] = [];
    for (let j = 0; j < n; j++) {
      const a = ((j + (hash2(seed * 3 + level, j + 0.7) - 0.5) * 0.46) / n) * TAU + level * 0.24;
      const rr = r * (0.84 + hash2(seed * 5 + level, j + 3.3) * 0.32);
      out.push([Math.sin(a) * rr * 1.14 + level * 0.04, y + Math.cos(a - tiltA) * tilt * r, Math.cos(a) * rr * 0.95]);
    }
    return out;
  };
  const band = (lo: P3[], hi: P3[], vLo: number, vHi: number, k: number): void => {
    const mid: P3 = [0, (lo[0][1] + hi[0][1]) / 2, 0];
    for (let j = 0; j < n; j++) {
      const j1 = (j + 1) % n;
      const f = 0.91 + hash2(seed * 7 + k, j + 9.1) * 0.18;
      s.tri(lo[j], lo[j1], hi[j1], mid, vLo * f, vLo * f, vHi * f);
      s.tri(lo[j], hi[j1], hi[j], mid, vLo * f, vHi * f, vHi * f);
    }
  };
  const base = ring(0, 1.08, -0.5, 0);
  const core: P3 = [0, -1, 0];
  if (seed === 3) {
    // Slab: stepped lower flank, crisp bedding ledge, and faceted off-centre crest.
    const midFlank = ring(1, 1.02, 0.04, 0.12);
    const top = ring(2, 0.9, 0.52, 0.2);
    band(base, midFlank, 0.58, 0.78, 0);
    band(midFlank, top, 0.76, 0.93, 1);
    const peak: P3 = [0.22, 0.88, -0.12];
    for (let j = 0; j < n; j++) s.tri(top[j], top[(j + 1) % n], peak, core, 0.9, 0.9, 1);
    s.spike([0.75, -0.2, 0.55], [1.0, 0.42, 0.72], 0.34, 0.5, 0.92, 6, 0.4);
  } else {
    const flank = ring(1, 1.05, -0.06, 0.06);
    const shoulder = ring(2, 0.96, 0.34, 0.11);
    const crown = ring(3, seed === 2 ? 0.66 : 0.6, 0.8, 0.16);
    band(base, flank, 0.56, 0.74, 0);
    band(flank, shoulder, 0.72, 0.86, 1);
    band(shoulder, crown, 0.8, 0.97, 2);
    const apex: P3 = [seed === 2 ? -0.06 : 0.08, 0.92, 0.04];
    for (let j = 0; j < n; j++) {
      const f = 0.94 + hash2(seed * 11, j + 2.5) * 0.08;
      s.tri(crown[j], crown[(j + 1) % n], apex, core, 0.96 * f, 0.96 * f, 1);
    }
    if (seed === 2) {
      // A sculpted, broken-off boulder leaning against the main mass.
      const m: P3 = [-0.82, -0.02, 0.64];
      const subN = 7;
      const lo: P3[] = [];
      const hi: P3[] = [];
      for (let j = 0; j < subN; j++) {
        const a = (j / subN) * TAU + 0.3;
        const rr = 0.36 * (0.85 + hash2(29, j) * 0.3);
        lo.push([m[0] + Math.sin(a) * rr * 1.15, -0.4, m[2] + Math.cos(a) * rr]);
        hi.push([m[0] + Math.sin(a) * rr * 0.78 + 0.04, 0.28 + hash2(31, j) * 0.1, m[2] + Math.cos(a) * rr * 0.75]);
      }
      for (let j = 0; j < subN; j++) {
        const j1 = (j + 1) % subN;
        s.tri(lo[j], lo[j1], hi[j1], m, 0.52, 0.52, 0.84);
        s.tri(lo[j], hi[j1], hi[j], m, 0.52, 0.84, 0.84);
        s.tri(hi[j], hi[j1], [m[0] + 0.04, 0.38, m[2]], m, 0.86, 0.86, 0.98);
      }
    }
  }
  const g = s.geo();
  g.computeVertexNormals();
  return g;
}

function grassGeo(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + hash2(i, 11) * 0.8;
    // Two tall seed-head blades over three short ones, so a tuft has a silhouette.
    const tall = i % 2 === 0 && i < 4;
    const lean = tall ? 0.05 + hash2(i, 13) * 0.08 : 0.1 + hash2(i, 13) * 0.14;
    const h = tall ? 0.34 + hash2(i, 17) * 0.12 : 0.15 + hash2(i, 17) * 0.11;
    const w = tall ? 0.028 : 0.042;
    const cx = Math.sin(a) * 0.06;
    const cz = Math.cos(a) * 0.06;
    const px = Math.cos(a) * w;
    const pz = -Math.sin(a) * w;
    const A = [cx - px, 0, cz - pz];
    const B = [cx + px, 0, cz + pz];
    const C = [cx + Math.sin(a) * lean, h, cz + Math.cos(a) * lean];
    // Both windings, so blades are visible from either side without back-face lighting artefacts.
    pos.push(...A, ...B, ...C, ...B, ...A, ...C);
    const root = 0.56;
    const tip = tall ? 1 : 0.86;
    for (let k = 0; k < 2; k++) col.push(root, root, root * 1.04, root, root, root * 1.04, tip, tip, tip);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Up-facing normals so tufts take the ground's lighting instead of flickering as they turn.
  const nrm = new Float32Array(pos.length);
  for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  return g;
}

function flowerGeo(): THREE.BufferGeometry {
  // A main bloom and a lower bud on a forked stem. Stems are baked dark so the instance colour
  // (the petal colour) leaves them reading as stalks.
  const s = new Soup();
  s.spike([0, 0, 0], [0.012, 0.25, 0], 0.011, 0.2, 0.3, 6);
  s.spike([0.004, 0.09, 0], [0.085, 0.17, 0.03], 0.008, 0.22, 0.3, 5);
  const head = shadeY(part(new THREE.IcosahedronGeometry(0.055, 1), 0xffffff, xf(0.012, 0.26, 0, 0.25, 0.4, 0, 1, 0.6, 1)), 0.225, 0.29, 0.6, 1);
  const bud = shadeY(part(new THREE.ConeGeometry(0.028, 0.06, 6, 1), 0xffffff, xf(0.09, 0.19, 0.032, 0, 0, -0.5)), 0.16, 0.22, 0.62, 0.95);
  return merge([head, bud, s.geo()]);
}

// ---------------------------------------------------------------------------------------------
// Instanced batches
// ---------------------------------------------------------------------------------------------

class Batch {
  private mats: number[] = [];
  private cols: number[] = [];
  public count = 0;

  public add(x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color?: THREE.Color, tiltX = 0, tiltZ = 0): void {
    E.set(tiltX, yaw, tiltZ);
    Q.setFromEuler(E);
    M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz));
    for (let i = 0; i < 16; i++) this.mats.push(M.elements[i]);
    if (color) this.cols.push(color.r, color.g, color.b);
    else this.cols.push(1, 1, 1);
    this.count++;
  }

  public build(geo: THREE.BufferGeometry, mat: THREE.Material, cast: boolean, receive: boolean): THREE.InstancedMesh | null {
    if (this.count === 0) return null;
    const mesh = new THREE.InstancedMesh(geo, mat, this.count);
    mesh.instanceMatrix.array.set(this.mats);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.cols), 3);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.matrixAutoUpdate = false;
    mesh.computeBoundingSphere();
    return mesh;
  }
}

const tint = new THREE.Color();
function pickTint(tints: number[], r: number, vary = 0.1): THREE.Color {
  tint.setHex(tints[Math.floor(r * tints.length) % tints.length]);
  const v = 1 - vary + hash2(r * 91.7, 3.3) * vary * 2;
  tint.multiplyScalar(v);
  return tint;
}

function weighted<T extends { weight: number }>(list: T[], r: number): T {
  let total = 0;
  for (const e of list) total += e.weight;
  let acc = 0;
  for (const e of list) {
    acc += e.weight / total;
    if (r <= acc) return e;
  }
  return list[list.length - 1];
}

// ---------------------------------------------------------------------------------------------
// Scatter
// ---------------------------------------------------------------------------------------------

export interface KeepOut {
  x: number;
  z: number;
  r: number;
}

export function buildScenery(
  group: THREE.Group,
  trail: Trail,
  terrain: Terrain,
  theme: ZoneTheme,
  seed: number,
  obstacles: SolidObstacle[],
  keepOut: KeepOut[],
  waterY: number | undefined
): { windMaterials: THREE.Material[] } {
  const rng = makeRng(seed * 7919 + 13);
  const b = terrain.bounds;
  const windMaterials: THREE.Material[] = [];

  const blocked = (x: number, z: number, pad: number): boolean => {
    for (const k of keepOut) {
      const dx = x - k.x;
      const dz = z - k.z;
      const r = k.r + pad;
      if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  };

  const foliageMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, flatShading: true });
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, flatShading: true });
  addWind(foliageMat, 0.02, windMaterials, 0.02);
  // Trunks lean with their crowns, otherwise a larch's leader slides about inside its foliage.
  addWind(trunkMat, 0.02, windMaterials);
  // Knee-high plants need far more sway per metre than a tree does for it to read at all.
  const lowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, flatShading: true });
  addWind(lowMat, 0.085, windMaterials, 0.06);

  const propCache = new Map<string, PropGeo>();
  const propBatches = new Map<string, { foliage: Batch; trunk: Batch }>();
  const getProp = (kind: PropKind, far: boolean): { geo: PropGeo; batch: { foliage: Batch; trunk: Batch } } => {
    const key = far ? `${kind}:far` : kind;
    let geo = propCache.get(key);
    if (!geo) {
      geo = far ? buildPropFar(kind) : buildProp(kind);
      propCache.set(key, geo);
      propBatches.set(key, { foliage: new Batch(), trunk: new Batch() });
    }
    return { geo, batch: propBatches.get(key)! };
  };

  const place = (kind: PropKind, x: number, y: number, z: number, scale: number, tints: number[], r: number, solid: boolean, far = false): void => {
    const { geo, batch } = getProp(kind, far);
    const yaw = r * 37.7;
    const sy = scale * (0.9 + hash2(x, z) * 0.25);
    const lean = geo.radius > 0 ? 0.05 : 0.12;
    const tx = (hash2(z, x) - 0.5) * lean;
    const tz = (hash2(x * 2, z * 3) - 0.5) * lean;
    if (geo.foliage) batch.foliage.add(x, y, z, yaw, scale, sy, scale, pickTint(tints, r, 0.12), tx, tz);
    if (geo.trunk) batch.trunk.add(x, y, z, yaw, scale, sy, scale, undefined, tx, tz);
    if (solid && geo.radius > 0) {
      obstacles.push({ x, z, radius: geo.radius * scale, minY: y - 0.5, maxY: y + geo.height * sy, label: kind === 'snag' ? 'a dead tree' : 'a tree' });
    }
  };

  // ---- trees: grove noise makes clumps and clearings instead of an even carpet --------------------
  const treeStep = 5.4;
  for (let x = b.minX + 4; x < b.maxX - 4; x += treeStep) {
    for (let z = b.minZ + 4; z < b.maxZ - 4; z += treeStep) {
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      const px = x + (r1 - 0.5) * treeStep * 0.95;
      const pz = z + (r2 - 0.5) * treeStep * 0.95;
      const grove = fbm(px + seed * 11, pz - seed * 5, theme.groveScale, 3) - theme.groveBias;
      if (grove < 0) continue;
      if (r3 > theme.treeDensity * clamp(0.35 + grove * 2.6, 0, 1)) continue;

      const loc = trail.locate(px, pz, 50);
      let nearTrail = false;
      // Beyond ~45 m nobody can tell a detailed tree from a simple one — or see its shadow.
      const far = !loc || loc.dist > 45;
      if (far && r3 > theme.treeDensity * 0.7) continue;
      if (loc) {
        const hw = trail.halfWidthAt(loc);
        if (loc.dist < hw + 3.1) continue;
        nearTrail = loc.dist < hw + 22;
      }
      if (blocked(px, pz, 3)) continue;
      const slope = terrain.slopeAt(px, pz);
      if (slope > 0.95) continue;
      const y = terrain.naturalHeight(px, pz);
      if (waterY !== undefined && y < waterY + 0.5) continue;
      if (theme.terrain.snowLine !== undefined && y > theme.terrain.snowLine + 26) continue;

      const def = weighted(theme.trees, rng());
      const scale = 0.72 + rng() * 0.68;
      place(def.kind, px, y - 0.12, pz, scale, def.tint, rng(), nearTrail, far);
    }
  }

  // ---- understory & small rocks: only near the trail where the player can see them --------------
  const rockVariants = [rockGeo(1), rockGeo(2), rockGeo(3)];
  const rockBatches = [new Batch(), new Batch(), new Batch()];
  const underStep = 4.2;
  for (let x = b.minX + 20; x < b.maxX - 20; x += underStep) {
    for (let z = b.minZ + 20; z < b.maxZ - 20; z += underStep) {
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      const px = x + (r1 - 0.5) * underStep;
      const pz = z + (r2 - 0.5) * underStep;
      const loc = trail.locate(px, pz, 50);
      if (!loc) continue;
      const hw = trail.halfWidthAt(loc);
      if (loc.dist < hw + 1.0 || loc.dist > 52) continue;
      if (blocked(px, pz, 1.5)) continue;
      const y = terrain.naturalHeight(px, pz);
      if (waterY !== undefined && y < waterY + 0.3) continue;
      const slope = terrain.slopeAt(px, pz);

      if (r3 < theme.understoryDensity * 0.22 && slope < 0.8 && theme.understory.length) {
        const def = weighted(theme.understory, rng());
        place(def.kind, px, y - 0.04, pz, 0.7 + rng() * 0.7, def.tint, rng(), false);
      } else if (r3 > 1 - theme.rockDensity * 0.16) {
        const v = Math.floor(rng() * 3);
        const sc = 0.22 + rng() * rng() * 0.75;
        rockBatches[v].add(px, y - sc * 0.12, pz, rng() * 6.28, sc * (0.8 + rng() * 0.6), sc * (0.7 + rng() * 0.5), sc, pickTint(theme.rockTint, rng(), 0.1));
      }
    }
  }

  // ---- boulders: big, solid, and worth steering around --------------------------------------------
  const boulderStep = 15;
  for (let x = b.minX + 10; x < b.maxX - 10; x += boulderStep) {
    for (let z = b.minZ + 10; z < b.maxZ - 10; z += boulderStep) {
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      if (r3 > theme.boulderDensity * 0.5) continue;
      const px = x + (r1 - 0.5) * boulderStep;
      const pz = z + (r2 - 0.5) * boulderStep;
      const loc = trail.locate(px, pz, 30);
      const sc = 1.1 + rng() * rng() * 2.6;
      let near = false;
      if (loc) {
        const hw = trail.halfWidthAt(loc);
        if (loc.dist < hw + 2.4 + sc) continue;
        near = loc.dist < hw + 24;
      }
      if (blocked(px, pz, 2 + sc)) continue;
      const y = terrain.naturalHeight(px, pz);
      if (waterY !== undefined && y < waterY) continue;
      const v = Math.floor(rng() * 3);
      rockBatches[v].add(px, y - sc * 0.25, pz, rng() * 6.28, sc * (0.9 + rng() * 0.5), sc * (0.75 + rng() * 0.5), sc, pickTint(theme.rockTint, rng(), 0.08));
      if (near) obstacles.push({ x: px, z: pz, radius: sc * 0.82, minY: y - 1, maxY: y + sc * 0.85, label: 'a boulder' });
    }
  }

  // ---- grass tufts along the trail edge -----------------------------------------------------------
  const grass = new Batch();
  const flowers = new Batch();
  if (theme.grassDensity > 0) {
    for (let s = 2; s < trail.length - 1; s += 0.9) {
      const pose = trail.poseAt(s);
      const perRow = Math.round(8 * theme.grassDensity + rng() * 3);
      for (let k = 0; k < perRow; k++) {
        const side = rng() < 0.5 ? -1 : 1;
        // Bias toward the trail edge, thinning out with distance.
        const off = pose.halfW + 0.15 + rng() * rng() * 11;
        const px = pose.x + pose.rx * side * off + (rng() - 0.5) * 0.9;
        const pz = pose.z + pose.rz * side * off + (rng() - 0.5) * 0.9;
        const g = terrain.sample(px, pz);
        if (g.onTrail) continue;
        if (waterY !== undefined && g.height < waterY + 0.1) continue;
        if (blocked(px, pz, 0.2)) continue;
        const sc = 0.65 + rng() * 0.75;
        grass.add(px, g.height - 0.02, pz, rng() * 6.28, sc, sc * (0.8 + rng() * 0.7), sc, pickTint(theme.grassTint, rng(), 0.14));
      }
    }
  }

  // ---- wildflower drifts: one colour per patch reads better than confetti ---------------------------
  if (theme.flowerDensity > 0 && theme.flowerColors.length) {
    for (let s = 6; s < trail.length - 4; s += 7) {
      if (rng() > theme.flowerDensity * 0.75) continue;
      const pose = trail.poseAt(s + rng() * 5);
      const side = rng() < 0.5 ? -1 : 1;
      const off = pose.halfW + 0.9 + rng() * 8;
      const cx = pose.x + pose.rx * side * off;
      const cz = pose.z + pose.rz * side * off;
      const color = new THREE.Color(theme.flowerColors[Math.floor(rng() * theme.flowerColors.length)]);
      const count = 8 + Math.floor(rng() * 16);
      const spread = 0.8 + rng() * 1.8;
      for (let i = 0; i < count; i++) {
        const a = rng() * 6.28;
        const d = Math.sqrt(rng()) * spread;
        const px = cx + Math.cos(a) * d;
        const pz = cz + Math.sin(a) * d;
        const g = terrain.sample(px, pz);
        if (g.trailDist < pose.halfW + 0.5 && g.trailS >= 0) continue;
        if (waterY !== undefined && g.height < waterY + 0.1) continue;
        if (blocked(px, pz, 0.2)) continue;
        const sc = 0.8 + rng() * 0.9;
        flowers.add(px, g.height - 0.01, pz, rng() * 6.28, sc, sc, sc, color);
      }
    }
  }

  // ---- build instanced meshes ---------------------------------------------------------------------
  for (const [key, batch] of propBatches) {
    const geo = propCache.get(key)!;
    const far = key.endsWith(':far');
    const tall = geo.height > 2 && !far;
    if (geo.foliage) {
      const m = batch.foliage.build(geo.foliage, geo.height > 2 ? foliageMat : lowMat, tall, true);
      if (m) group.add(m);
    }
    if (geo.trunk) {
      const m = batch.trunk.build(geo.trunk, trunkMat, !far, true);
      if (m) group.add(m);
    }
  }
  rockBatches.forEach((batch, i) => {
    const m = batch.build(rockVariants[i], rockMat, true, true);
    if (m) group.add(m);
  });

  const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  addWind(grassMat, 0.16, windMaterials);
  const gm = grass.build(grassGeo(), grassMat, false, true);
  if (gm) group.add(gm);

  const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, flatShading: true });
  addWind(flowerMat, 0.12, windMaterials);
  const fm = flowers.build(flowerGeo(), flowerMat, false, true);
  if (fm) group.add(fm);

  return { windMaterials };
}

/**
 * Cheap vertex-shader wind. Everything leans downwind and rocks about that lean, scaled by height
 * above the instance's base so roots stay planted; gust fronts roll across the map so neighbours
 * move together rather than each plant nodding on its own; `flutter` adds a small quick bob to
 * whatever sticks out from the stem (branch tips, fronds). Shared `uTime` uniform is driven from
 * the world's update tick.
 */
export const windUniforms = { uTime: { value: 0 } };

function addWind(mat: THREE.MeshStandardMaterial, strength: number, registry: THREE.Material[], flutter = 0): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 wBase = instanceMatrix[3].xyz;
          vec3 wUp = instanceMatrix[1].xyz;
          float wS2 = max(dot(wUp, wUp), 0.0001);
          float wS = sqrt(wS2);
          float wPhase = wBase.x * 0.21 + wBase.z * 0.17;
          float wGust = 0.62 + 0.38 * sin(uTime * 0.9 - wBase.x * 0.19 - wBase.z * 0.12)
            * (0.6 + 0.4 * sin(uTime * 0.23 + wBase.x * 0.031 - wBase.z * 0.043));
          float wAmt = ${strength.toFixed(3)} * max(0.0, position.y) * wS * wGust;
          float wAlong = 0.4 + 0.8 * sin(uTime * 1.7 + wPhase);
          float wAcross = 0.5 * cos(uTime * 1.3 + wPhase * 1.3);
          // World-space push (prevailing wind runs roughly +x), so yawed instances agree on it.
          vec3 wOff = vec3(0.86 * wAlong - 0.5 * wAcross, 0.0, 0.5 * wAlong + 0.86 * wAcross) * wAmt;
          wOff.y += sin(uTime * 4.1 + wPhase * 2.0 + position.x * 3.1 + position.z * 2.3 + position.y * 1.7)
            * ${flutter.toFixed(3)} * length(position.xz) * wS * wGust;
          transformed += vec3(dot(instanceMatrix[0].xyz, wOff), dot(wUp, wOff), dot(instanceMatrix[2].xyz, wOff)) / wS2;
        #endif`
      );
  };
  registry.push(mat);
}
