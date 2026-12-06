import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { beginDetail, foliageLight, plantDetail, registerDetail, withAtmo } from './Look';
import { clamp, fbm, hash2, lerp, makeRng, smoothstep } from './noise';
import { corridorWeights, Terrain } from './Terrain';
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
function blob(r: number, seed: number, x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, vTop: number, lump = 0.2, detail = 1): THREE.BufferGeometry {
  const g = part(jitter(new THREE.IcosahedronGeometry(r, detail), r * lump, seed), 0xffffff, xf(x, y, z, 0, yaw, 0, sx, sy, sz));
  return shadeY(g, y - r * sy * 0.9, y + r * sy * 0.9, vTop * 0.64, vTop);
}

interface PropGeo {
  /** Tinted per instance (foliage). */
  foliage: THREE.BufferGeometry | null;
  /** Tinted like the foliage, drawn only at full detail: branch tips, the crown's smaller lobes. */
  extra?: THREE.BufferGeometry | null;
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
  /** Crown width as a multiple of the base radius (visual only; the collision radius never changes). Default 1. */
  girth?: number;
  /** Drooping branch tips poking out past each skirt's hem, per tier. Default 0. */
  tips?: number;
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
  const fx = new Soup();
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers;
    const last = i === tiers - 1;
    const r = baseR * (o.girth ?? 1) * (1 - u * 0.93) * (0.92 + hash2(seed + i, 4.1) * 0.16);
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
    // Branch tips: boughs that reach past the hem and hang, so the crown is not a stack of clean cones.
    if (!last) {
      for (let k = 0; k < (o.tips ?? 0); k++) {
        const a = rot + ((k + hash2(seed + i * 13, k + 3.3) * 0.8) / (o.tips ?? 1)) * TAU;
        const rr = r * (0.62 + hash2(seed + i * 17, k + 1.1) * 0.2) * (1 + o.asym * Math.cos(a - asymA));
        const out = r * (0.3 + hash2(seed + i * 19, k + 9.7) * 0.28);
        const by = y0 + h * 0.2;
        fx.spike(
          [c0[0] + Math.sin(a) * rr * 0.55, by + h * 0.12, c0[2] + Math.cos(a) * rr * 0.55],
          [c0[0] + Math.sin(a) * (rr + out), by - h * (0.22 + hash2(seed + i, k + 5.5) * 0.2) - o.ragged * h * 0.4, c0[2] + Math.cos(a) * (rr + out)],
          r * 0.2,
          v * 0.74,
          Math.min(1, v * 1.02),
          3,
          k
        );
      }
    }
  }
  const t = new Soup(new THREE.Color(o.bark));
  const topY = trunkH + canopyH * o.trunkTo;
  const midY = trunkH * 0.48;
  t.tube(
    [
      // The butt flares into the ground and darkens where it meets it.
      { c: [0, -0.35, 0], r: baseR * 0.27, v: 0.3 },
      { c: [0, 0.07, 0], r: baseR * 0.2, v: 0.42 },
      { c: [0, 0.5, 0], r: baseR * 0.142, v: 0.64 },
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
  return { foliage: merge([f.geo()]), extra: (o.tips ?? 0) > 0 ? merge([fx.geo()]) : null, trunk: merge([t.geo()]), radius: baseR * 0.14 + 0.1, height };
}

const PINE: ConiferLook = { tips: 5, sides: 12, caps: 3, overlap: 1.72, bend: 0.5, asym: 0.22, stubs: 4, ragged: 0.18, trunkSides: 10, trunkTo: 0.34, bark: 0x5a3a24 };
const FIR: ConiferLook = { tips: 5, sides: 12, caps: 2, overlap: 1.88, bend: 0.3, asym: 0.12, stubs: 3, ragged: 0.18, trunkSides: 10, trunkTo: 0.34, bark: 0x4a3322 };
// Larch: slim and airy, steep skirts with long uneven hems, the pole showing between them.
const LARCH: ConiferLook = { tips: 4, sides: 11, caps: 3, overlap: 1.34, bend: 0.4, asym: 0.2, stubs: 2, ragged: 0.38, trunkSides: 10, trunkTo: 0.9, bark: 0x5b4634 };

/**
 * Each conifer comes in three builds so a stand is not one tree stamped out: 0 the type, 1 broad and
 * lopsided, 2 slim and bent. Radius and height are the same for all three (they are collision data).
 */
export const TREE_VARIANTS = 3;

function coniferOf(kind: 'pine' | 'fir' | 'larch', far: boolean, variant = 0, young = false): PropGeo {
  const look = kind === 'pine' ? PINE : kind === 'fir' ? FIR : LARCH;
  // Young trees stand at the trail's edge at eye level: few tiers like the far model, but with its
  // ragged hems and branch tips, so they are small trees and not green pyramids.
  let o: ConiferLook = young ? { ...look, sides: 8, caps: 1, stubs: 0, trunkSides: 5, tips: 4, ragged: look.ragged + 0.12 } : far ? { ...look, sides: 7, caps: 1, stubs: 0, trunkSides: 5, tips: 0 } : look;
  let dt = 0;
  let droop = 0;
  if (variant === 1) {
    o = { ...o, girth: 1.14, asym: o.asym + 0.09, ragged: o.ragged + 0.1, bend: o.bend * 0.6 };
    dt = -1;
    droop = 0.1;
  } else if (variant === 2) {
    o = { ...o, girth: 0.85, bend: o.bend * 1.9, ragged: o.ragged + 0.05, overlap: o.overlap + 0.12 };
    dt = 1;
    droop = 0.22;
  }
  const sd = variant * 101;
  if (kind === 'pine') return conifer((far ? 4 : 6) + dt, 2.0, 8.6, 2.4, 0.2 + droop, 11 + sd, o);
  if (kind === 'fir') return conifer((far ? 4 : 8) + dt, 1.8, 12.5, 1.7, 0.5 + droop, 23 + sd, o);
  return conifer((far ? 4 : 7) + dt, 1.5, 7.4, 1.8, 0.1 + droop, 37 + sd, o);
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
  const top = (yy: number): number => 0.8 + 0.2 * clamp((yy - yMin) / (yMax - yMin), 0, 1);
  const lobes: THREE.BufferGeometry[] = [];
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
    : blobs.flatMap(([x, y, z, r], i) => {
        const out = [blob(r, seed + i * 5, x, y, z, i * 1.3, 1 + hash2(seed, i) * 0.12, 0.8 + hash2(i, seed) * 0.1, 1, top(y + r))];
        // Smaller lobes budding off each clump: a crown built of masses, not of four balls.
        for (let k = 0; k < 3; k++) {
          const a = hash2(seed + i * 7, k + 0.7) * TAU;
          const up = (hash2(seed + i * 3, k + 4.1) - 0.35) * r * 0.8;
          const d = r * (0.62 + hash2(seed + k, i + 2.2) * 0.2);
          const rs = r * (0.42 + hash2(seed + i, k + 8.8) * 0.16);
          if (!far) lobes.push(blob(rs, seed + i * 5 + k * 31 + 9, x + Math.sin(a) * d, y + up, z + Math.cos(a) * d, k * 2.1, 1.1, 0.82, 1, top(y + up + rs), 0.24, 0));
        }
        return out;
      });
  const t = new Soup(new THREE.Color(trunkColor));
  const lean = trunkH * 0.05;
  t.tube(
    [
      { c: [0, -0.25, 0], r: trunkR * 2.0, v: 0.3 },
      { c: [lean * 0.06, 0.1, -lean * 0.03], r: trunkR * 1.42, v: 0.44 },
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
  return { foliage: merge(foliage), extra: lobes.length ? merge(lobes) : null, trunk: merge([t.geo()]), radius: trunkR + 0.08, height: trunkH + 2 };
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

/** A crown's clumps shuffled for a variant: same trunk, same size, a different head of leaves. */
function varyBlobs(blobs: [number, number, number, number][], variant: number): [number, number, number, number][] {
  if (variant === 0) return blobs;
  return blobs.map(([x, y, z, r], i) => {
    const j = (k: number): number => hash2(variant * 13.7 + i, k) - 0.5;
    // The first clump carries the trunk top: it only changes size.
    return i === 0 ? [x, y, z, r * (1 + j(1.1) * 0.2)] : [x * (1 + j(2.3) * 0.7) + j(3.1) * 0.3, y + j(4.7) * 0.5, z * (1 + j(5.9) * 0.7) + j(6.3) * 0.3, r * (1 + j(7.1) * 0.3)];
  });
}

function buildProp(kind: PropKind, far = false, variant = 0, young = false): PropGeo {
  switch (kind) {
    case 'pine':
    case 'fir':
    case 'larch':
      return coniferOf(kind, far, variant, young);
    case 'birch':
      return blobTree(4.4, 0.13, 0xe9e4d8, varyBlobs(BIRCH_BLOBS, variant), 41 + variant * 101, far);
    case 'juniper':
      return blobTree(1.5, 0.2, 0x6b5440, varyBlobs(JUNIPER_BLOBS, variant), 53 + variant * 101, far);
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

/**
 * Conifers for the edge of a singletrack: old growth with the crown lifted well above a rider's head
 * (shade kills the low limbs in a close forest), a few short dead twigs down the bole. Birch and snag
 * are used as they are; kinds with foliage at head height (juniper) and the plants have no edge version.
 */
function buildPropNear(kind: PropKind): PropGeo | null {
  const tall = (g: PropGeo, baseR: number, trunkH: number, seed: number): PropGeo => {
    const t = new Soup(new THREE.Color(kind === 'larch' ? LARCH.bark : kind === 'pine' ? PINE.bark : FIR.bark));
    for (let k = 0; k < 6; k++) {
      const a = hash2(seed + k, 13.7) * TAU;
      const y = 1.3 + (k / 6) * (trunkH * 0.5 - 1.3) + hash2(seed + k, 17.1) * 0.5;
      const r0 = baseR * 0.12 * (1 - y / (trunkH * 1.6));
      // Short: these stick out at head height, and the trunk can stand 0.6 m from the tread.
      const len = 0.22 + hash2(seed + k, 19.3) * 0.3;
      t.spike([Math.sin(a) * r0, y, Math.cos(a) * r0], [Math.sin(a) * (r0 + len), y - len * 0.25, Math.cos(a) * (r0 + len)], 0.028, 0.8, 0.95, 4, k);
    }
    const bole = g.trunk!;
    bole.deleteAttribute('normal');
    return { ...g, trunk: merge([bole, t.geo()]) };
  };
  switch (kind) {
    case 'fir':
      return tall(conifer(7, 2.1, 19, 8.2, 0.4, 29, { ...FIR, stubs: 6, trunkTo: 0.42 }), 2.1, 8.2, 29);
    case 'pine':
      return tall(conifer(6, 2.2, 15.5, 6.6, 0.2, 17, { ...PINE, stubs: 6, trunkTo: 0.45 }), 2.2, 6.6, 17);
    case 'larch':
      return tall(conifer(7, 1.7, 13.5, 4.8, 0.1, 43, { ...LARCH, stubs: 4 }), 1.7, 4.8, 43);
    default:
      return null;
  }
}

/**
 * A low bough reaching out from an edge tree: a twig along +z (length 1) carrying flattened clumps
 * that droop toward the tip. Tinted per instance with the tree's foliage colour.
 */
function sprayGeo(): THREE.BufferGeometry {
  const t = new Soup(new THREE.Color(0.55, 0.45, 0.36));
  t.spike([0, 0.02, -0.06], [0.02, -0.16, 1.04], 0.035, 0.6, 0.85, 4);
  const clumps: [number, number, number, number][] = [
    [0.02, -0.02, 0.36, 0.2],
    [-0.07, -0.06, 0.56, 0.25],
    [0.08, -0.1, 0.76, 0.23],
    [-0.02, -0.15, 0.96, 0.17],
  ];
  const parts = clumps.map(([x, y, z, r], i) => blob(r, 131 + i * 7, x, y, z, i * 0.9, 1.7, 0.45, 1.3, 0.8 + i * 0.05, 0.3, 0));
  return merge([...parts, t.geo()]);
}

/** Surface root along +z (length 1, radius 1): wanders a little and arches out of the soil, its ends buried. */
/** Bark of a root: the trunks' browns, a shade darker for the damp. */
const ROOT_BARK = 0x4f3a28;

function rootGeo(): THREE.BufferGeometry {
  const s = new Soup(new THREE.Color(ROOT_BARK));
  // Built up the y axis with tube(), then laid down along +z: ring centres are [wobble, along, -height].
  // Thick and knuckled where it leaves the bank, snaking, tapering to a tip that dives back into the soil.
  const rings: { c: P3; r: number; v: number }[] = [];
  const N = 9;
  const at = (u: number): P3 => [Math.sin(u * 5.1) * 0.62 + Math.sin(u * 12.7 + 1) * 0.16, u, -(Math.sin(u * Math.PI) * 1.3 - 0.75 + Math.sin(u * 9.3) * 0.2)];
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const knuckle = 1 + 0.2 * Math.sin(u * 17.3 + 0.6) + (k === 2 || k === 5 ? 0.16 : 0);
    // Worn pale along the crest where it stands proud, dark where it goes to ground at either end.
    rings.push({ c: at(u), r: (1.12 - u * 0.86) * knuckle, v: 0.48 + 0.52 * Math.pow(Math.sin(u * Math.PI), 0.7) });
  }
  s.tube(rings, 7, 0.4);
  // Two rootlets forking off and down into the soil.
  for (const [u, side, len] of [
    [0.34, 1, 0.3],
    [0.62, -1, 0.24],
  ] as const) {
    const p = at(u);
    s.spike(p, [p[0] + side * 1.9, u + len, p[2] + 1.5], 0.42 * (1.12 - u * 0.86), 0.8, 0.42, 5, u * 9);
  }
  const g = s.geo();
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

/**
 * One link of a root laid in a chain along the ground (`rootChain`): along +z, length 1, radius 1
 * tapering a little, swollen in the middle like a knuckle, darker underneath where it sits in the soil.
 */
function rootLinkGeo(): THREE.BufferGeometry {
  const g = part(new THREE.CylinderGeometry(0.88, 1, 1, 7, 2, true), ROOT_BARK, xf(0, 0, 0.5, Math.PI / 2, 0, 0));
  const p = g.attributes.position as THREE.BufferAttribute;
  const c = g.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const mid = z > 0.25 && z < 0.75;
    const a = Math.atan2(p.getX(i), p.getY(i));
    const k = mid ? 1.12 + 0.1 * Math.sin(a * 3 + 1.3) : 1;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * (mid ? 0.94 : 1), z);
    const v = 0.62 + 0.38 * smoothstep(-0.5, 0.8, p.getY(i));
    c.setXYZ(i, c.getX(i) * v, c.getY(i) * v, c.getZ(i) * v);
  }
  g.computeVertexNormals();
  return g;
}

/** Fallen log along +z (length 1, radius 1): bark, sawn pale ends, and `top` (moss, snow, dust) on its back. */
function logGeo(top: THREE.Color): THREE.BufferGeometry {
  const g = part(new THREE.CylinderGeometry(1, 1.06, 1, 8, 2), 0x6b4a2e, xf(0, 0, 0, Math.PI / 2, 0, 0));
  const p = g.attributes.position as THREE.BufferAttribute;
  const c = g.attributes.color as THREE.BufferAttribute;
  const bark = new THREE.Color(0x6b4a2e);
  const end = new THREE.Color(0xa08262);
  const k = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const ax = p.getX(i + 1) - p.getX(i);
    const ay = p.getY(i + 1) - p.getY(i);
    const az = p.getZ(i + 1) - p.getZ(i);
    const bx = p.getX(i + 2) - p.getX(i);
    const by = p.getY(i + 2) - p.getY(i);
    const bz = p.getZ(i + 2) - p.getZ(i);
    const nx = ay * bz - az * by;
    const ny = az * bx - ax * bz;
    const nz = ax * by - ay * bx;
    const len = Math.hypot(nx, ny, nz) || 1;
    const up = Math.abs(ny / len);
    const cap = Math.abs(nz / len) > 0.9;
    const yMid = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    if (cap) k.copy(end);
    // Only the very top carries moss or snow, so the log still reads as timber from the saddle.
    else if (yMid > 0.6 && up > 0.6) k.copy(bark).lerp(top, 0.6);
    else k.copy(bark).multiplyScalar(yMid < -0.3 ? 0.62 : 0.85 + hash2(i, 3.1) * 0.2);
    for (let j = 0; j < 3; j++) c.setXYZ(i + j, k.r, k.g, k.b);
  }
  const stubs = new Soup(bark);
  stubs.spike([0.6, 0.6, -0.18], [1.9, 1.7, -0.05], 0.22, 0.8, 0.95, 5);
  stubs.spike([-0.75, 0.4, 0.26], [-2.1, 0.9, 0.36], 0.18, 0.7, 0.9, 5);
  return merge([g, stubs.geo()]);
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
  // An open bloom of five petals round a dark eye, a half-open bud on a side stalk and two leaves
  // at the foot. Stems and leaves are baked dark so the instance colour (the petal colour) leaves
  // them reading as green-brown stalks rather than as part of the flower.
  const s = new Soup();
  s.spike([0, 0, 0], [0.012, 0.25, 0], 0.009, 0.2, 0.3, 5);
  s.spike([0.004, 0.09, 0], [0.085, 0.17, 0.03], 0.007, 0.22, 0.3, 4);
  /** Petals as kites from the eye to the tip, cupped upward; drawn from both sides. */
  const bloom = (c: P3, r: number, petals: number, cup: number, lean: number, spin: number): void => {
    for (let i = 0; i < petals; i++) {
      const a = spin + (i / petals) * TAU;
      const at = (ang: number, rad: number, up: number): P3 => [c[0] + Math.cos(ang) * rad + lean * up, c[1] + up, c[2] + Math.sin(ang) * rad];
      const tip = at(a, r, r * cup);
      const l = at(a - 0.52, r * 0.6, r * cup * 0.42);
      const rr = at(a + 0.52, r * 0.6, r * cup * 0.42);
      for (const side of [-1, 1]) {
        const inside: P3 = [c[0], c[1] + side, c[2]];
        s.tri(c, l, tip, inside, 0.38, 0.86, 1);
        s.tri(c, tip, rr, inside, 0.38, 1, 0.86);
      }
    }
  };
  bloom([0.012, 0.25, 0], 0.062, 5, 0.3, 0.25, 0.3);
  bloom([0.085, 0.17, 0.03], 0.03, 4, 1.25, 0.2, 1.1);
  s.spike([0, 0.01, 0], [-0.07, 0.07, 0.04], 0.016, 0.24, 0.34, 3);
  s.spike([0, 0.01, 0], [0.05, 0.06, -0.06], 0.016, 0.24, 0.34, 3);
  return s.geo();
}

// ---------------------------------------------------------------------------------------------
// Instanced batches
// ---------------------------------------------------------------------------------------------

/** Where things stand, for the contact shade laid under them: x, z, radius, kind (0 tree, 1 rock). */
let shadeSink: number[] | null = null;

class Batch {
  private mats: number[] = [];
  private cols: number[] = [];
  public count = 0;
  /** Set on batches whose instances get a patch of contact shade: its radius per unit of scale, and its kind. */
  public shade: [number, number] | null = null;

  public add(x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color?: THREE.Color, tiltX = 0, tiltZ = 0): void {
    E.set(tiltX, yaw, tiltZ);
    Q.setFromEuler(E);
    M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz));
    for (let i = 0; i < 16; i++) this.mats.push(M.elements[i]);
    if (color) this.cols.push(color.r, color.g, color.b);
    else this.cols.push(1, 1, 1);
    this.count++;
    if (this.shade && shadeSink) shadeSink.push(x, z, Math.max(sx, sz) * this.shade[0], this.shade[1]);
  }

  /** As `add`, with any orientation (a lean toward a given direction, a bough's yaw and droop). */
  public addRot(x: number, y: number, z: number, q: THREE.Quaternion, sx: number, sy: number, sz: number, color?: THREE.Color): void {
    if (this.shade && shadeSink) shadeSink.push(x, z, Math.max(sx, sz) * this.shade[0], this.shade[1]);
    M.compose(V.set(x, y, z), q, S.set(sx, sy, sz));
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

// ---------------------------------------------------------------------------------------------
// Near-field corridor
// ---------------------------------------------------------------------------------------------

// Where it applies: `corridorWeights` (Terrain.ts), which also shades the forest floor beside it.
/** Corridor weight from which singletrack has its own course tape, tied to the trees (Life.ts leaves it out). */
export const CORRIDOR_TAPE = 0.5;
/** Nothing solid within this of the tread edge (m); the outside of a tight corner gets more. */
const CORRIDOR_CLEAR = 0.6;
/** Tree kinds with an edge version (see `buildPropNear`). */
const EDGE_TREES: PropKind[] = ['fir', 'pine', 'larch', 'birch', 'snag'];

type PropSlot = { geo: PropGeo; batch: { foliage: Batch; trunk: Batch } };

interface CorridorKit {
  group: THREE.Group;
  trail: Trail;
  terrain: Terrain;
  theme: ZoneTheme;
  seed: number;
  obstacles: SolidObstacle[];
  keepOut: KeepOut[];
  waterY: number | undefined;
  /** Plants and saplings go into the shared batches. */
  place: (kind: PropKind, x: number, y: number, z: number, scale: number, tints: number[], r: number, solid: boolean, far?: boolean) => void;
  /** An edge tree: `lifted` for the shade-pruned version of a conifer (dense forest), else the forest's own model. */
  near: (kind: PropKind, lifted: boolean) => PropSlot | null;
  rocks: Batch[];
  mats: { foliage: THREE.Material; trunk: THREE.Material; rock: THREE.Material };
}

/**
 * The singletrack corridor. Where the tread is narrow the forest comes right up to the line: trunks
 * 0.6-2.5 m off the edge, some leaning in with boughs at head height; ferns and brush over the verge;
 * rocks lining the edge; rock, roots and the odd fallen log in an uphill bank; brush and the odd tree
 * on a fall-away. Trees, logs and the bigger rocks are solid, and nothing solid comes within
 * CORRIDOR_CLEAR of the tread edge (more on the outside of tight corners), so a rider on the line
 * never touches it and one who drifts a metre off can. It draws from its own random stream, so the
 * rest of the scenery is placed exactly as before, and a trail with no narrow tread gets nothing.
 */
function dressCorridor(k: CorridorKit): void {
  const { trail, terrain, theme } = k;
  const pts = trail.pts;
  const n = pts.length;
  const weight = corridorWeights(trail);
  if (!weight) return;
  const idx = (s: number): number => clamp(Math.round(s / trail.ds), 0, n - 1);
  const ground = (x: number, z: number): number => terrain.sample(x, z).height;
  /** Steepness of the ground as drawn (a bench's cut bank included), rise per metre. */
  const steep = (x: number, z: number): number =>
    Math.hypot(ground(x + 0.4, z) - ground(x - 0.4, z), ground(x, z + 0.4) - ground(x, z - 0.4)) / 0.8;
  // Where riders actually are. Coming out of a split they are still on their lane's line for a while
  // after the corridor has closed, so the tread counts as wide as it was over the last 14 m.
  const edge = new Float32Array(n);
  for (let i = 0; i < n; i++) edge[i] = pts[i].halfW;
  for (const sp of trail.splits) {
    for (let i = idx(sp.s0 - 3); i <= idx(sp.end + 14); i++) {
      for (let j = Math.max(0, i - 14); j <= Math.min(n - 1, i + 3); j++) edge[i] = Math.max(edge[i], pts[j].halfW);
    }
  }
  const edgeAt = (loc: { i: number; t: number }): number => lerp(edge[loc.i], edge[Math.min(n - 1, loc.i + 1)], loc.t);
  const edgeS = (s: number): number => {
    const f = clamp(s / trail.ds, 0, n - 1.0001);
    return edgeAt({ i: Math.floor(f), t: f - Math.floor(f) });
  };
  // Roots and rocks on the line kick a bike sideways, and the clean line through them can run along
  // the very edge (riders move over to it well before the first rock): give the edge more room there.
  const rough = new Float32Array(n);
  for (const f of trail.feats) {
    if (f.kind !== 'rocks' && f.kind !== 'roots') continue;
    for (let i = idx(f.s0 - 10); i <= idx(f.s0 + f.len + 6); i++) rough[i] = 1;
  }

  // How the hill runs beside each metre: + where it climbs away from the edge (a cut bank), - where it falls away.
  const rise = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) {
    if (weight[i] <= 0) continue;
    const p = pts[i];
    for (let k2 = 0; k2 < 2; k2++) {
      const side = k2 === 0 ? -1 : 1;
      const e0 = p.halfW + 0.3;
      const e1 = p.halfW + 2.6;
      const h0 = ground(p.x + p.rx * side * e0, p.z + p.rz * side * e0);
      const h1 = ground(p.x + p.rx * side * e1, p.z + p.rz * side * e1);
      rise[k2][i] = (h1 - h0) / (e1 - e0);
    }
  }
  // Uphill or downhill side: even a gentle cross-slope decides which side gets the bank's roots and
  // rock and which the fall-away's brush; how much of it grows with the slope.
  const BANK = 0.07;

  // Signed curvature of the tightest point within 8 m: riders run wide out of a corner as well as in it.
  const bend = (i: number): number => {
    let b = 0;
    for (let j = Math.max(0, i - 8); j <= Math.min(n - 1, i + 8); j++) if (Math.abs(pts[j].curv) > Math.abs(b)) b = pts[j].curv;
    return b;
  };
  /** True when a solid of radius r at (x, z) leaves the line its margin (on every leg of the trail in reach). */
  const clearOf = (x: number, z: number, r: number): boolean => {
    const loc = trail.locate(x, z, 16);
    if (!loc) return true;
    const b = bend(loc.i);
    // curv > 0 turns left, so the outside of the corner is on the right (+lat).
    const outside = b * loc.lat > 0;
    const need = CORRIDOR_CLEAR + rough[loc.i] * 0.35 + (outside ? clamp((Math.abs(b) - 0.03) * 8, 0, 1.3) : 0);
    return loc.dist - edgeAt(loc) - r >= need;
  };
  /** True when nothing at (x, z) reaches closer than `gap` past the tread edge (plants, small stones). */
  const offTread = (x: number, z: number, gap: number): boolean => {
    const loc = trail.locate(x, z, 12);
    return !loc || loc.dist - edgeAt(loc) >= gap;
  };

  // Solids already placed (trees, boulders, structures' logs), bucketed, so trunks keep their distance.
  const CELL = 4;
  const grid = new Map<number, SolidObstacle[]>();
  const cellKey = (cx: number, cz: number): number => (cx + 32768) * 65536 + (cz + 32768);
  const index = (o: SolidObstacle): void => {
    const key = cellKey(Math.floor(o.x / CELL), Math.floor(o.z / CELL));
    let a = grid.get(key);
    if (!a) grid.set(key, (a = []));
    a.push(o);
  };
  for (const o of k.obstacles) index(o);
  const crowded = (x: number, z: number, r: number): boolean => {
    const cx = Math.floor(x / CELL);
    const cz = Math.floor(z / CELL);
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const a = grid.get(cellKey(cx + ox, cz + oz));
        if (!a) continue;
        for (const o of a) if (Math.hypot(x - o.x, z - o.z) < o.radius + r) return true;
      }
    }
    return false;
  };
  const solid = (o: SolidObstacle): void => {
    k.obstacles.push(o);
    index(o);
  };

  // Timber on the line (a bridge, a kicker) keeps scenery out of a circle as long as itself; beside a
  // narrow boardwalk the forest only has to stay off the deck and its ramps.
  const timber = trail.markers
    .filter((m) => m.kind === 'bridge' || m.kind === 'kicker')
    .map((m) => ({ m, p: trail.poseAt(m.s, m.lat), r: m.data.len * 0.5 + 2.5 }));
  const keep = k.keepOut.filter((o) => !timber.some((t) => Math.abs(t.p.x - o.x) < 0.01 && Math.abs(t.p.z - o.z) < 0.01 && Math.abs(t.r - o.r) < 0.01));
  const blocked = (x: number, z: number, pad: number): boolean => {
    for (const o of keep) {
      const r = o.r + pad;
      if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < r * r) return true;
    }
    if (timber.length === 0) return false;
    const loc = trail.locate(x, z, 12);
    if (!loc) return false;
    for (const t of timber) {
      if (Math.abs(loc.s - t.m.s) < t.m.data.len / 2 + 1.5 && Math.abs(loc.lat - t.m.lat) < (t.m.data.deckW ?? 2) / 2 + 0.6 + pad) return true;
    }
    return false;
  };

  const rng = makeRng(k.seed * 4813 + 71);
  const treeK = clamp(theme.treeDensity, 0, 1);
  const brushK = clamp(theme.understoryDensity, 0, 1);
  const rockK = clamp(theme.rockDensity, 0, 1);
  const kinds = theme.trees.filter((d) => EDGE_TREES.includes(d.kind));
  const open = theme.treeDensity < 0.5;
  const conifers = theme.trees.filter((d) => d.kind === 'fir' || d.kind === 'pine');
  const boughs = new Batch();
  const roots = new Batch();
  const links = new Batch();
  const logs = new Batch();
  const q = new THREE.Quaternion();
  const qLean = new THREE.Quaternion();
  const eul = new THREE.Euler(0, 0, 0, 'YXZ');
  const UP = new THREE.Vector3(0, 1, 0);
  const axis = new THREE.Vector3();
  const lastS = trail.length - 2;

  /**
   * Does a bough from (ax, ay, az), heading `yaw`, drooping `droop` (radians), `len` long and `thick`
   * (its instance y scale) keep out of a rider's head space? Over 3.4 m above the line it may hang
   * anywhere (canopy, clear of a rider even off a drop); at head height it stops short of the edge; at
   * knee height it may brush the very edge.
   */
  const boughFits = (ax: number, ay: number, az: number, yaw: number, droop: number, len: number, thick: number): boolean => {
    for (const u of [0.55, 1]) {
      const px = ax + Math.sin(yaw) * Math.cos(droop) * len * u;
      const pz = az + Math.cos(yaw) * Math.cos(droop) * len * u;
      // The twig sags 0.16 and its clumps hang 0.12 below it, in the bough's own units.
      const py = ay - Math.sin(droop) * len * u - (0.16 * u + 0.12) * thick;
      const loc = trail.locate(px, pz, 8);
      if (!loc) continue;
      const above = py - trail.poseAt(loc.s).y;
      const e = edgeAt(loc);
      const room = above > 3.4 ? -Infinity : above < 0.55 ? e - 0.2 : e + 0.15;
      if (loc.dist < room) return false;
    }
    return true;
  };

  /** Lay a root from (x, y, z) toward heading `yaw`, `len` long, following the ground and rolled to its cross-slope. */
  const root = (x: number, y: number, z: number, yaw: number, len: number, r: number, roll: number): void => {
    const tx = x + Math.sin(yaw) * len;
    const tz = z + Math.cos(yaw) * len;
    eul.set(Math.atan2(y - ground(tx, tz), len), yaw, roll);
    q.setFromEuler(eul);
    roots.addRot(x, y - r * 0.25, z, q, r, r, len, grey(0.85 + hash2(x, z) * 0.3));
  };
  /**
   * Lay a root along the ground from (ax, az) to (bx, bz) in short straight links that follow it, from
   * radius r0 to r1: half sunk where it crosses soil, standing out of the ground past `bare` (0..1 of
   * the way), and running back into it at the end.
   */
  const rootChain = (ax: number, az: number, bx: number, bz: number, r0: number, r1: number, bare: number): void => {
    const d = Math.hypot(bx - ax, bz - az);
    if (d < 0.2) return;
    const n = Math.max(2, Math.ceil(d / 0.42));
    const nx = -(bz - az) / d;
    const nz = (bx - ax) / d;
    const tone = grey(0.85 + hash2(ax, az) * 0.3).clone();
    let px = ax;
    let pz = az;
    let py = ground(ax, az) - r0 * 0.3;
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      // A gentle wander, none at either end.
      const w = ((hash2(ax * 7.1 + i * 1.3, az * 3.7 - i) - 0.5) * 0.22 + Math.sin(f * 7.3 + ax) * 0.1) * Math.sin(f * Math.PI);
      const x = ax + (bx - ax) * f + nx * w;
      const z = az + (bz - az) * f + nz * w;
      const r = lerp(r0, r1, f);
      const lift = i === n ? -0.7 : lerp(-0.25, 0.4, smoothstep(bare - 0.12, bare + 0.08, f));
      const y = ground(x, z) + r * lift;
      const h = Math.hypot(x - px, z - pz);
      eul.set(Math.atan2(py - y, h), Math.atan2(x - px, z - pz), 0);
      q.setFromEuler(eul);
      // Drawn stouter than the bare taper, swelling at knuckles: a root, not a cable.
      const rs = lerp(r0, r1, (i - 0.5) / n) * (1.3 + 0.25 * Math.sin(i * 2.1 + az));
      links.addRot(px, py, pz, q, rs, rs, Math.hypot(h, y - py) + rs * 0.6, tone);
      px = x;
      py = y;
      pz = z;
    }
  };

  /** The nearest tree standing on the bank above a face `out` metres from the centreline, within reach of it. */
  const treeAbove = (pose: { x: number; z: number; rx: number; rz: number; yaw: number }, side: number, out: number): SolidObstacle | null => {
    const fx = pose.x + pose.rx * side * out;
    const fz = pose.z + pose.rz * side * out;
    const fwdX = Math.sin(pose.yaw);
    const fwdZ = Math.cos(pose.yaw);
    let best: SolidObstacle | null = null;
    let bestD = 4.6;
    const cx = Math.floor(fx / CELL);
    const cz = Math.floor(fz / CELL);
    for (let ox = -2; ox <= 2; ox++) {
      for (let oz = -2; oz <= 2; oz++) {
        const a = grid.get(cellKey(cx + ox, cz + oz));
        if (!a) continue;
        for (const o of a) {
          if (o.label !== 'a tree' && o.label !== 'a dead tree') continue;
          const lat = ((o.x - pose.x) * pose.rx + (o.z - pose.z) * pose.rz) * side;
          const along = (o.x - pose.x) * fwdX + (o.z - pose.z) * fwdZ;
          if (lat < out + o.radius + 0.5 || Math.abs(along) > 3) continue;
          const d = Math.hypot(o.x - fx, o.z - fz);
          if (d < bestD) {
            bestD = d;
            best = o;
          }
        }
      }
    }
    return best;
  };

  for (const side of [-1, 1] as const) {
    const si = side < 0 ? 0 : 1;

    // ---- the odd fallen log along the edge, on a bank or the flat (it would have rolled off a fall-away).
    // First, while the edge is empty: a log needs several metres of it.
    if (treeK > 0.3) {
      const gap = 30 / treeK;
      for (let s = 8 + rng() * gap; s < lastS - 8; s += gap * (0.5 + rng())) {
        const i = idx(s);
        const bank = rise[si][i];
        const r1 = rng();
        const len = 3 + rng() * 3.5;
        const r = 0.13 + rng() * 0.13;
        const extra = rng() * 0.6;
        const roll = (rng() - 0.5) * 0.6;
        if (bank < -BANK || r1 > weight[i] * (bank > BANK ? 1 : 0.5)) continue;
        const a = trail.poseAt(s);
        const b = trail.poseAt(s + len);
        const off = Math.max(edgeS(s), edgeS(s + len)) + CORRIDOR_CLEAR + r + 0.1 + extra;
        const ax = a.x + a.rx * side * off;
        const az = a.z + a.rz * side * off;
        const bx = b.x + b.rx * side * off;
        const bz = b.z + b.rz * side * off;
        let ok = true;
        for (let u = 0; u <= 1.001 && ok; u += 0.25) {
          const px = lerp(ax, bx, u);
          const pz = lerp(az, bz, u);
          ok = clearOf(px, pz, r + 0.1) && !blocked(px, pz, 0.4) && !crowded(px, pz, r + 0.15);
        }
        if (!ok) continue;
        const ya = ground(ax, az);
        const yb = ground(bx, bz);
        const flat = Math.hypot(bx - ax, bz - az);
        eul.set(Math.atan2(ya - yb, flat), Math.atan2(bx - ax, bz - az), roll);
        q.setFromEuler(eul);
        logs.addRot((ax + bx) / 2, (ya + yb) / 2 + r * 0.7, (az + bz) / 2, q, r, r, Math.hypot(flat, yb - ya));
        const steps = Math.ceil(flat / 0.6);
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          const y = lerp(ya, yb, u);
          solid({ x: lerp(ax, bx, u), z: lerp(az, bz, u), radius: r + 0.1, minY: y - 0.5, maxY: y + r * 1.8, label: 'a log' });
        }
      }
    }

    // ---- trees: trunks just off the edge, irregular, some leaning in with low boughs --------------
    if (kinds.length && treeK > 0.05) {
      const gap = 3.6 / Math.max(0.15, treeK);
      for (let s = 4 + rng() * gap; s < lastS; s += gap * (0.4 + rng() * 1.2)) {
        const i = idx(s);
        const bank = rise[si][i];
        const r1 = rng();
        const r2 = rng();
        const r3 = rng();
        const r4 = rng();
        const r5 = rng();
        const r6 = rng();
        const r7 = rng();
        // Fewer on a fall-away: the hill drops out of sight there and the view should open.
        if (r1 > weight[i] * (bank < -BANK ? 0.55 : 1)) continue;
        const def = weighted(kinds, r2);
        const conifer = def.kind === 'fir' || def.kind === 'pine' || def.kind === 'larch';
        // In a close forest the low limbs die off in the shade, so edge conifers have their crowns lifted
        // over a rider's head. In open country they keep their skirts: young, smaller trees, set back
        // so the skirt (not the trunk) stops short of the edge.
        const lifted = conifer && !open;
        const prop = k.near(def.kind, lifted);
        if (!prop) continue;
        const scale = lifted || !conifer ? 0.8 + r3 * 0.45 : 0.42 + r3 * 0.3;
        const rad = prop.geo.radius * scale;
        const skirt = conifer && !lifted ? (def.kind === 'fir' ? 1.8 : def.kind === 'pine' ? 2.0 : 1.5) * 1.25 * scale : 0;
        const pose = trail.poseAt(s);
        const hw = edgeS(s);
        // Toward the trail, then lean: trees on a cut bank lean out over the tread.
        const dx = -side * pose.rx;
        const dz = -side * pose.rz;
        const leanP = bank > BANK ? 0.5 : bank < -BANK ? 0.12 : 0.3;
        const lean = r5 < leanP && def.kind !== 'snag' && !skirt ? 0.04 + r6 * 0.09 : r6 * 0.025;
        let ok = false;
        let x = 0;
        let z = 0;
        let ox = 0;
        let oz = 0;
        for (let tryN = 0; tryN < 3 && !ok; tryN++) {
          const off = Math.max(hw + CORRIDOR_CLEAR + rad, hw + 0.3 + skirt) + Math.pow(r4, 1.3) * 1.9 + tryN * 0.45;
          x = pose.x + pose.rx * side * off;
          z = pose.z + pose.rz * side * off;
          // Where the bole is at handlebar height, which is what a rider hits.
          ox = x + dx * Math.sin(lean) * 0.9;
          oz = z + dz * Math.sin(lean) * 0.9;
          ok = clearOf(ox, oz, rad) && clearOf(x, z, rad);
        }
        if (!ok || blocked(x, z, 0.8) || crowded(x, z, rad + 0.7)) continue;
        // On a slope the trunk goes in at the uphill side of its foot.
        const y = ground(x, z) - Math.min(0.4, steep(x, z) * rad);
        if (k.waterY !== undefined && y < k.waterY + 0.5) continue;
        if (terrain.snowLine !== undefined && y > terrain.snowLine + 26) continue;
        axis.set(dz, 0, -dx).normalize();
        qLean.setFromAxisAngle(axis, lean);
        q.setFromAxisAngle(UP, r7 * TAU);
        q.premultiply(qLean);
        const sy = scale * (0.9 + hash2(x, z) * 0.25);
        if (prop.geo.foliage) prop.batch.foliage.addRot(x, y - 0.12, z, q, scale, sy, scale, pickTint(def.tint, r2, 0.12));
        if (prop.geo.trunk) prop.batch.trunk.addRot(x, y - 0.12, z, q, scale, sy, scale);
        solid({ x: ox, z: oz, radius: rad, minY: y - 0.5, maxY: y + prop.geo.height * sy, label: def.kind === 'snag' ? 'a dead tree' : 'a tree' });

        // Low boughs toward the line, cut back where they would reach into a rider's head space.
        const nb = def.kind === 'snag' || skirt ? 0 : Math.floor(rng() * (lean > 0.04 ? 3.6 : 2.4));
        for (let b = 0; b < nb; b++) {
          const h = 1.3 + rng() * 2.1;
          const yawB = Math.atan2(dx, dz) + (rng() - 0.5) * 1.7;
          const droop = -0.05 + rng() * 0.35;
          const wide = 0.8 + rng() * 0.5;
          const ax = x + dx * Math.sin(lean) * h + Math.sin(yawB) * rad * 0.7;
          const az = z + dz * Math.sin(lean) * h + Math.cos(yawB) * rad * 0.7;
          const ay = y - 0.12 + h * Math.cos(lean);
          let len = 0.9 + rng() * 1.1;
          const tintB = pickTint(def.tint, rng(), 0.15).clone();
          while (len >= 0.5 && !boughFits(ax, ay, az, yawB, droop, len, wide)) len *= 0.8;
          if (len < 0.5) continue;
          eul.set(droop, yawB, (rng() - 0.5) * 0.6);
          q.setFromEuler(eul);
          boughs.addRot(ax, ay, az, q, wide, wide, len, tintB);
        }

        // Limbs from the bottom of the crown reaching out over the gap the trail makes in the canopy:
        // they close it overhead and throw moving shade on the tread.
        const crownBase = lifted ? (def.kind === 'fir' ? 8.2 : def.kind === 'pine' ? 6.6 : 4.8) * sy : def.kind === 'birch' ? 3.6 * sy : 0;
        if (crownBase > 0 && rng() < 0.6) {
          const nc = 1 + Math.floor(rng() * 1.8);
          for (let c = 0; c < nc; c++) {
            const h = crownBase * (0.9 + rng() * 0.2);
            const yawC = Math.atan2(dx, dz) + (rng() - 0.5) * 1.1;
            const droop = -0.05 + rng() * 0.25;
            let len = 2.4 + rng() * 1.8;
            const wide = 2 + rng() * 1.2;
            const roll = (rng() - 0.5) * 0.4;
            const tintC = pickTint(def.tint, rng(), 0.15).clone();
            const cx = x + dx * Math.sin(lean) * h;
            const cz = z + dz * Math.sin(lean) * h;
            const cy = y - 0.12 + h * Math.cos(lean);
            while (len >= 1.2 && !boughFits(cx, cy, cz, yawC, droop, len, wide * 0.8)) len *= 0.8;
            if (len < 1.2) continue;
            eul.set(droop, yawC, roll);
            q.setFromEuler(eul);
            boughs.addRot(cx, cy, cz, q, wide, wide * 0.8, len, tintC);
          }
        }

        // Surface roots from the foot of the trunk toward the tread, stopping at its edge.
        if (bank < 0.6 && def.kind !== 'birch') {
          const nr = 1 + Math.floor(rng() * 2.4);
          for (let j = 0; j < nr; j++) {
            const yawR = Math.atan2(dx, dz) + (rng() - 0.5) * 2.2;
            const rr = (0.05 + rng() * 0.04) * scale;
            let len = 0.8 + rng() * 1.1;
            for (; len >= 0.4; len *= 0.8) if (offTread(x + Math.sin(yawR) * (len + rad), z + Math.cos(yawR) * (len + rad), 0.05)) break;
            if (len < 0.4) continue;
            const bx = x + Math.sin(yawR) * rad * 0.6;
            const bz = z + Math.cos(yawR) * rad * 0.6;
            root(bx, ground(bx, bz), bz, yawR, len + rad * 0.5, rr, 0);
          }
        }
      }
    }

    // ---- saplings: young conifers at eye level in the gaps (bend out of the way: not solid) --------
    if (conifers.length && treeK > 0.3) {
      const gap = 7 / treeK;
      for (let s = 3 + rng() * gap; s < lastS; s += gap * (0.4 + rng() * 1.2)) {
        const i = idx(s);
        const r1 = rng();
        const r2 = rng();
        const r3 = rng();
        const r4 = rng();
        if (r1 > weight[i]) continue;
        const def = weighted(conifers, r2);
        const scale = 0.14 + r3 * 0.12;
        const crown = 1.8 * scale;
        const pose = trail.poseAt(s);
        const hw = edgeS(s);
        const off = hw + 0.35 + crown + r4 * 1.6;
        const x = pose.x + pose.rx * side * off;
        const z = pose.z + pose.rz * side * off;
        if (!offTread(x, z, 0.3 + crown) || blocked(x, z, 0.3) || crowded(x, z, crown)) continue;
        const y = ground(x, z);
        if (k.waterY !== undefined && y < k.waterY + 0.3) continue;
        k.place(def.kind, x, y - 0.05, z, scale, def.tint, r2, false, true);
      }
    }

    // ---- brush: the theme's ferns and bushes over the verge, brushing the edge of the tread ---------
    if (theme.understory.length && brushK > 0.05) {
      const gap = 0.85 / Math.max(0.15, brushK);
      for (let s = 2 + rng(); s < lastS; s += gap * (0.4 + rng() * 1.2)) {
        const i = idx(s);
        const r1 = rng();
        const r2 = rng();
        const r3 = rng();
        const r4 = rng();
        const r5 = rng();
        if (r1 > weight[i]) continue;
        const fall = rise[si][i] < -BANK;
        const def = weighted(theme.understory, r2);
        // Bushes stay low at the edge (a big one reads as a green boulder); everything grows on a fall-away.
        const scale = (def.kind === 'bush' ? (open ? 0.4 + r3 * 0.35 : 0.5 + r3 * 0.45) : 0.7 + r3 * 0.7) * (fall ? 1.25 : 1);
        const spread = def.kind === 'fern' ? 0.95 : def.kind === 'bush' ? 0.95 : def.kind === 'yucca' ? 0.75 : 0.55;
        const reach = spread * scale;
        const ss = s + (r5 - 0.5) * 0.6;
        const pose = trail.poseAt(ss);
        const hw = edgeS(ss);
        // Overhang the verge and brush the edge; never reach far into the tread.
        const off = Math.max(hw + 0.15 + Math.pow(r4, 1.6) * 2.4, hw + reach - 0.4);
        const x = pose.x + pose.rx * side * off;
        const z = pose.z + pose.rz * side * off;
        if (!offTread(x, z, reach - 0.45) || blocked(x, z, 0.2) || crowded(x, z, 0.1)) continue;
        const y = ground(x, z);
        if (k.waterY !== undefined && y < k.waterY + 0.3) continue;
        // A round bush cannot sit on a cut face (half of it would hang in the air); ferns can, sunk into it.
        const slope = steep(x, z);
        if (def.kind === 'bush' && slope > 0.9) continue;
        k.place(def.kind, x, y - 0.04 - Math.min(0.5, slope * reach * 0.3), z, scale, def.tint, r5, false);
      }
    }

    // ---- rocks lining the edge: small ones just off the tread, bigger ones set back and solid ------
    if (rockK > 0.05) {
      const gap = 2.2 / Math.max(0.15, rockK);
      for (let s = 2 + rng() * gap; s < lastS; s += gap * (0.35 + rng() * 1.3)) {
        const i = idx(s);
        const r1 = rng();
        const r2 = rng();
        const r3 = rng();
        const r4 = rng();
        const r5 = rng();
        const r6 = rng();
        if (r1 > weight[i]) continue;
        // Rocky country (scree, a quarry) lines its trails with bigger stones.
        const sc = 0.1 + r2 * r3 * 0.55 + clamp((rockK - 0.5) * 2, 0, 1) * r2 * 0.22;
        const big = sc > 0.25;
        const pose = trail.poseAt(s);
        const hw = edgeS(s);
        let off = hw + 0.05 + sc * 1.15 + r4 * 0.7;
        if (big) off = Math.max(off, hw + CORRIDOR_CLEAR + sc * 1.1);
        let x = 0;
        let z = 0;
        let ok = false;
        for (let tryN = 0; tryN < 3 && !ok; tryN++) {
          x = pose.x + pose.rx * side * (off + tryN * 0.4);
          z = pose.z + pose.rz * side * (off + tryN * 0.4);
          ok = big ? clearOf(x, z, sc * 1.1) : offTread(x, z, sc * 1.15 - 0.05);
        }
        if (!ok || blocked(x, z, 0.3) || crowded(x, z, sc)) continue;
        const y = ground(x, z);
        if (k.waterY !== undefined && y < k.waterY) continue;
        const v = Math.floor(r5 * 3);
        k.rocks[v].add(x, y - sc * 0.3, z, r6 * TAU, sc * (0.85 + hash2(x, 3.3) * 0.3), sc * (0.6 + hash2(z, 5.1) * 0.4), sc * 0.9, pickTint(theme.rockTint, r6, 0.1));
        if (big) solid({ x, z, radius: sc * 1.1, minY: y - 0.5, maxY: y + sc * 0.65, label: 'a rock' });
      }
    }

    // ---- the uphill bank: rock and roots in its face, stones at its foot ---------------------------
    for (let s = 2 + rng() * 2; s < lastS; s += 1.7 * (0.5 + rng())) {
      const i = idx(s);
      const bank = rise[si][i];
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      const r4 = rng();
      const r5 = rng();
      if (bank < BANK || r1 > weight[i] * clamp(bank * 3, 0.35, 1)) continue;
      const pose = trail.poseAt(s);
      const hw = edgeS(s);
      // The face: the steepest stretch of ground within 3 m of the edge (however the bench was cut).
      let face = 0.6;
      let slope = bank;
      {
        let prev = ground(pose.x + pose.rx * side * (hw + 0.1), pose.z + pose.rz * side * (hw + 0.1));
        for (let d = 0.35; d <= 3.1; d += 0.25) {
          const h = ground(pose.x + pose.rx * side * (hw + d), pose.z + pose.rz * side * (hw + d));
          if ((h - prev) / 0.25 > slope) {
            slope = (h - prev) / 0.25;
            face = d - 0.125;
          }
          prev = h;
        }
      }
      // Lean things set in the face back into it: its outward normal points at the trail.
      axis.set(pose.rz * side, 0, -pose.rx * side).multiplyScalar(-1);
      qLean.setFromAxisAngle(axis, Math.atan(slope) * 0.6);
      // Rock in the face wherever there is rock; roots only where trees grow above the bank.
      if (r2 < 0.15 + 0.3 * rockK) {
        // A rock breaking out of the bank face, half buried in it.
        const sc = 0.3 + r3 * r3 * 0.55;
        const off = Math.max(hw + CORRIDOR_CLEAR + sc * 1.1, hw + face + (r4 - 0.3) * 0.8);
        const x = pose.x + pose.rx * side * off;
        const z = pose.z + pose.rz * side * off;
        if (!clearOf(x, z, sc * 1.1) || blocked(x, z, 0.3) || crowded(x, z, sc)) continue;
        const y = ground(x, z);
        q.setFromAxisAngle(UP, r5 * TAU).premultiply(qLean);
        k.rocks[Math.floor(r5 * 3)].addRot(x, y - sc * (0.42 + Math.min(0.3, slope * 0.15)), z, q, sc * 1.1, sc * 0.8, sc, pickTint(theme.rockTint, r4, 0.08));
        solid({ x, z, radius: sc * 1.1, minY: y - 0.5, maxY: y + sc * 0.5, label: 'a rock' });
      } else if (r2 < 0.15 + 0.3 * rockK + 0.65 * treeK) {
        // A root bared where the bench was cut. Only below a tree: it runs from the foot of the trunk
        // over the top of the bank and out down the face toward the trail, thinning as it goes (a root
        // with no tree to come from reads as a stick lying on the slope).
        const tree = treeAbove(pose, side, hw + face);
        if (!tree) continue;
        const fwdX = Math.sin(pose.yaw);
        const fwdZ = Math.cos(pose.yaw);
        const along = (tree.x - pose.x) * fwdX + (tree.z - pose.z) * fwdZ;
        // Where it comes out of the face: under the tree, give or take, and part way down.
        const fa = along * 0.6 + (r4 - 0.5) * 1.4;
        const fl = side * (hw + Math.max(0.25, face - 0.15 + (r3 - 0.5) * 0.3));
        const fx = pose.x + fwdX * fa + pose.rx * fl;
        const fz = pose.z + fwdZ * fa + pose.rz * fl;
        if (!offTread(fx, fz, 0.15) || blocked(fx, fz, 0.2)) continue;
        let ux = fx - tree.x;
        let uz = fz - tree.z;
        const span = Math.hypot(ux, uz);
        ux /= span;
        uz /= span;
        // From inside the foot of the trunk (so it grows out of it), bared where the face was cut.
        const ax = tree.x + ux * tree.radius * 0.3;
        const az = tree.z + uz * tree.radius * 0.3;
        const run = span - tree.radius * 0.3;
        const lip = clamp((run - 0.55 - (r5 - 0.5) * 0.3) / run, 0.15, 0.85);
        const rr = 0.06 + r4 * 0.05;
        rootChain(ax, az, fx, fz, rr, rr * 0.45, lip);
      } else {
        // Stones fallen to the foot of the bank.
        for (let j = 0; j < 3; j++) {
          const sc = 0.06 + rng() * 0.12;
          const p = trail.poseAt(s + (rng() - 0.5) * 1.2, side * (hw + 0.05 + sc + rng() * 0.3));
          if (!offTread(p.x, p.z, sc - 0.02) || blocked(p.x, p.z, 0.2)) continue;
          k.rocks[j % 3].add(p.x, ground(p.x, p.z) - sc * 0.25, p.z, rng() * TAU, sc * 1.2, sc * 0.7, sc, pickTint(theme.rockTint, rng(), 0.1));
        }
      }
    }
  }

  // ---- course tape round the outside of the tight corners, tied from trunk to trunk -----------------
  // On open trails the tape hangs from a line of poles (Life.ts buildCourseTape); here that line would
  // stand among the trunks, so the tape is tied to them at the far side of the clear strip beside the
  // tread, with a pole only where there is no tree to tie to. Only the tight corners: the trees line
  // the rest. Life.ts leaves these stretches out (CORRIDOR_TAPE).
  {
    const finishS = trail.markers.find((m) => m.kind === 'finish')?.s ?? trail.length;
    const onWood = (s: number): boolean => timber.some((t) => Math.abs(t.m.s - s) < t.m.data.len / 2 + 3);
    const accent = new THREE.Color(theme.accent);
    const white = new THREE.Color(0xf4f1ea);
    const poleParts: THREE.BufferGeometry[] = [];
    const tapePos: number[] = [];
    const tapeCol: number[] = [];
    type Anchor = { x: number; y: number; z: number; pole: boolean };
    let run: Anchor[] = [];
    let runSide = 0;
    let tied: SolidObstacle | null = null;
    let since = 0;
    const flush = (): void => {
      if (run.length >= 3) {
        for (let i = 0; i < run.length; i++) {
          const p = run[i];
          if (p.pole) poleParts.push(part(new THREE.CylinderGeometry(0.028, 0.034, 1.25, 6), 0x2b2e33, xf(p.x, p.y + 0.55, p.z)));
          if (i === 0) continue;
          const q = run[i - 1];
          if (Math.hypot(p.x - q.x, p.z - q.z) > 7) continue;
          // Two bands of tape, sagging a little between the ties.
          for (const [h, w] of [[1.05, 0.085], [0.62, 0.06]] as const) {
            const c = (i + (h > 1 ? 0 : 1)) % 2 === 0 ? accent : white;
            const mx = (p.x + q.x) / 2;
            const mz = (p.z + q.z) / 2;
            const my = (p.y + q.y) / 2 + h - 0.07;
            const quad = (ax: number, ay: number, az: number, bx: number, by: number, bz: number): void => {
              tapePos.push(ax, ay + w, az, ax, ay - w, az, bx, by + w, bz, bx, by + w, bz, ax, ay - w, az, bx, by - w, bz);
              for (let v = 0; v < 6; v++) tapeCol.push(c.r, c.g, c.b);
            };
            quad(q.x, q.y + h, q.z, mx, my, mz);
            quad(mx, my, mz, p.x, p.y + h, p.z);
          }
        }
      }
      run = [];
      tied = null;
      since = 4;
    };
    /** The nearest trunk on the outside within `reach` of (x, z), standing at least `minLat` from the centreline. */
    const trunkNear = (x: number, z: number, reach: number, pose: { x: number; z: number; rx: number; rz: number }, side: number, minLat: number): SolidObstacle | null => {
      let best: SolidObstacle | null = null;
      let bestD = Infinity;
      const cx = Math.floor(x / CELL);
      const cz = Math.floor(z / CELL);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const a = grid.get(cellKey(cx + ox, cz + oz));
          if (!a) continue;
          for (const o of a) {
            if (o.label !== 'a tree' && o.label !== 'a dead tree') continue;
            const d = Math.hypot(o.x - x, o.z - z) - o.radius;
            if (d > reach || d >= bestD) continue;
            if (((o.x - pose.x) * pose.rx + (o.z - pose.z) * pose.rz) * side < minLat + o.radius) continue;
            bestD = d;
            best = o;
          }
        }
      }
      return best;
    };
    flush();
    for (let s = 20; s < finishS - 14; s += 1) {
      const i = idx(s);
      const kc = pts[i].curv;
      const side = kc > 0 ? 1 : -1;
      const on = weight[i] >= CORRIDOR_TAPE && Math.abs(kc) >= 0.06 && !onWood(s);
      if (!on || side !== runSide) flush();
      if (!on) continue;
      runSide = side;
      const pose = trail.poseAt(s);
      const e = edgeS(s);
      // The far side of the clear strip on the outside of the corner (as `clearOf` keeps it).
      const b = bend(i);
      const clear = CORRIDOR_CLEAR + rough[i] * 0.35 + clamp((Math.abs(b) - 0.03) * 8, 0, 1.3);
      const lat = side * (e + Math.max(0.55, clear - 0.25));
      const px = pose.x + pose.rx * lat;
      const pz = pose.z + pose.rz * lat;
      const tree = trunkNear(px, pz, 2.4, pose, side, e + 0.45);
      if (tree && tree !== tied) {
        // Tied round the trunk on the side facing the trail.
        const dx = px - tree.x;
        const dz = pz - tree.z;
        const d = Math.hypot(dx, dz) || 1;
        const ax = tree.x + (dx / d) * tree.radius * 0.95;
        const az = tree.z + (dz / d) * tree.radius * 0.95;
        run.push({ x: ax, y: ground(ax, az), z: az, pole: false });
        tied = tree;
        since = 0;
      } else if (++since >= 4 && !blocked(px, pz, 0.1) && !crowded(px, pz, 0.12)) {
        run.push({ x: px, y: ground(px, pz), z: pz, pole: true });
        since = 0;
      }
    }
    flush();
    if (poleParts.length) {
      const m = new THREE.Mesh(merge(poleParts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
      m.castShadow = true;
      k.group.add(m);
    }
    if (tapePos.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(tapePos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(tapeCol, 3));
      geo.computeVertexNormals();
      const glow = !!theme.night;
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.7,
        side: THREE.DoubleSide,
        flatShading: true,
        emissive: glow ? theme.accent : 0x000000,
        emissiveIntensity: glow ? 0.5 : 0,
      });
      k.group.add(new THREE.Mesh(geo, mat));
    }
  }

  if (boughs.count) {
    const m = boughs.build(sprayGeo(), k.mats.foliage, true, true);
    if (m) k.group.add(m);
  }
  if (roots.count) {
    const m = roots.build(rootGeo(), k.mats.trunk, false, true);
    if (m) k.group.add(m);
  }
  if (links.count) {
    const m = links.build(rootLinkGeo(), k.mats.trunk, false, true);
    if (m) k.group.add(m);
  }
  if (logs.count) {
    const top = new THREE.Color(theme.palette.ground[1] ?? theme.palette.ground[0]);
    const m = logs.build(logGeo(top), k.mats.rock, true, true);
    if (m) k.group.add(m);
  }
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
  addWind(foliageMat, 0.02, windMaterials, 0.02, 0.5, 'leaf');
  // Trunks lean with their crowns, otherwise a larch's leader slides about inside its foliage.
  addWind(trunkMat, 0.02, windMaterials, 0, 0, 'bark');
  // Knee-high plants need far more sway per metre than a tree does for it to read at all.
  const lowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, flatShading: true });
  addWind(lowMat, 0.085, windMaterials, 0.06, 0.5, 'leaf');

  const propCache = new Map<string, PropGeo>();
  const propBatches = new Map<string, { foliage: Batch; trunk: Batch }>();
  /** Trees stand in a pool of shade and litter about as wide as the crown. */
  const newSlot = (kind: PropKind, geo: PropGeo): { foliage: Batch; trunk: Batch } => {
    const slot = { foliage: new Batch(), trunk: new Batch() };
    if (geo.height > 2 && geo.foliage) slot.trunk.shade = [kind === 'birch' || kind === 'juniper' ? 1.5 : 2.1, 0];
    return slot;
  };
  const shades: number[] = [];
  shadeSink = shades;
  let garnish = false;
  beginDetail();
  const VARIED: PropKind[] = ['pine', 'fir', 'larch', 'birch', 'juniper'];
  const getProp = (kind: PropKind, far: boolean, variant = 0, young = false): { geo: PropGeo; batch: { foliage: Batch; trunk: Batch } } => {
    const yg = young && far && (kind === 'pine' || kind === 'fir' || kind === 'larch');
    const v = !VARIED.includes(kind) || (far && !yg) ? 0 : variant;
    // (`garnish`: this round of placing is decoration that the cheap look leaves out.)
    const key = (garnish ? 'x:' : '') + (yg ? `${kind}:young${v}:far` : far ? `${kind}:far` : v ? `${kind}:v${v}` : kind);
    let geo = propCache.get(key);
    if (!geo) {
      geo = yg ? buildProp(kind, true, v, true) : far ? buildPropFar(kind) : buildProp(kind, false, v);
      propCache.set(key, geo);
      propBatches.set(key, newSlot(kind, geo));
    }
    return { geo, batch: propBatches.get(key)! };
  };
  // Edge trees: birch and snag are the same models as the forest's, so they share its batches.
  const getNear = (kind: PropKind, lifted: boolean): PropSlot | null => {
    if (!lifted || kind === 'birch' || kind === 'snag') return getProp(kind, false);
    const key = `${kind}:near`;
    let geo = propCache.get(key);
    if (!geo) {
      const built = buildPropNear(kind);
      if (!built) return null;
      geo = built;
      propCache.set(key, geo);
      propBatches.set(key, newSlot(kind, geo));
    }
    return { geo, batch: propBatches.get(key)! };
  };

  const place = (kind: PropKind, x: number, y: number, z: number, scale: number, tints: number[], r: number, solid: boolean, far = false): void => {
    // Which build of the tree: from the spot itself, so the placement stream is untouched.
    const { geo, batch } = getProp(kind, far, Math.floor(hash2(x * 1.31 + 7.7, z * 0.77 - 3.1) * TREE_VARIANTS), scale < 0.62);
    const yaw = r * 37.7;
    const sy = scale * (0.9 + hash2(x, z) * 0.25);
    const lean = geo.radius > 0 ? 0.05 : 0.12;
    const tx = (hash2(z, x) - 0.5) * lean;
    const tz = (hash2(x * 2, z * 3) - 0.5) * lean;
    // (New growth under its parents stands in their shade: a fresher green keeps it from going black.)
    if (geo.foliage) batch.foliage.add(x, y, z, yaw, scale, sy, scale, garnish ? pickTint(tints, r, 0.12).multiplyScalar(1.45) : pickTint(tints, r, 0.12), tx, tz);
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
      if (terrain.snowLine !== undefined && y > terrain.snowLine + 26) continue;

      const def = weighted(theme.trees, rng());
      const scale = 0.72 + rng() * 0.68;
      place(def.kind, px, y - 0.12, pz, scale, def.tint, rng(), nearTrail, far);
    }
  }

  // ---- understory & small rocks: only near the trail where the player can see them --------------
  const rockVariants = [rockGeo(1), rockGeo(2), rockGeo(3)];
  const rockBatches = [new Batch(), new Batch(), new Batch()];
  for (const rb of rockBatches) rb.shade = [1.25, 1];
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
  const shadeGrass = new THREE.Color(theme.palette.ground[0] ?? 0x3b5a2c).lerp(new THREE.Color(theme.palette.dry[0] ?? 0x6b5936), 0.35).multiplyScalar(0.8);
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
        const yaw = rng() * 6.28;
        const sy = sc * (0.8 + rng() * 0.7);
        const col = pickTint(theme.grassTint, rng(), 0.14);
        // Little grass grows on the shaded floor beside singletrack: the odd tuft, dulled toward moss.
        const under = terrain.floorAt(px, pz);
        if (under > 0) {
          if (hash2(px * 3.1, pz * 2.3) < under * 0.75) continue;
          col.lerp(shadeGrass, under * 0.55);
        }
        grass.add(px, g.height - 0.02, pz, yaw, sc, sy, sc, col);
      }
    }
  }

  // ---- short turf thickening the verge -------------------------------------------------------------
  // Visual only, from its own random stream so nothing placed above moves. Small tufts in loose
  // clumps from 0.7 m off the tread outward: the ground beside the trail reads as grown, not painted.
  if (theme.grassDensity > 0) {
    const trng = makeRng(seed * 2659 + 401);
    for (let s = 2; s < trail.length - 1; s += 0.75) {
      const pose = trail.poseAt(s);
      const perRow = Math.round(9 * Math.min(1, theme.grassDensity * 1.4));
      for (let k = 0; k < perRow; k++) {
        const side = trng() < 0.5 ? -1 : 1;
        const r1 = trng();
        const r2 = trng();
        const r3 = trng();
        const r4 = trng();
        const off = pose.halfW + 0.7 + r1 * r1 * 6.5;
        const px = pose.x + pose.rx * side * off + (r2 - 0.5) * 0.8;
        const pz = pose.z + pose.rz * side * off + (r3 - 0.5) * 0.8;
        // Clumps: thick here, bare there.
        if (fbm(px + 91, pz - 37, 3.2, 2) * 0.5 + 0.5 < 0.42) continue;
        const g = terrain.sample(px, pz);
        if (g.onTrail || g.trailDist < pose.halfW + 0.6) continue;
        if (waterY !== undefined && g.height < waterY + 0.1) continue;
        if (blocked(px, pz, 0.2)) continue;
        const under = terrain.floorAt(px, pz);
        if (under > 0 && hash2(px * 2.7, pz * 3.9) < under * 0.85) continue;
        const sc = 0.42 + r4 * 0.4;
        const col = pickTint(theme.grassTint, trng(), 0.16);
        if (under > 0) col.lerp(shadeGrass, under * 0.55);
        // Seated a little into the ground and darkened, so the blades grow out of the turf's colour.
        grass.add(px, g.height - 0.03, pz, trng() * 6.28, sc * 1.25, sc * (0.7 + trng() * 0.5), sc * 1.25, col.multiplyScalar(0.9));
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

  // ---- singletrack: the forest right up to the line -------------------------------------------------
  dressCorridor({
    group,
    trail,
    terrain,
    theme,
    seed,
    obstacles,
    keepOut,
    waterY,
    place,
    near: getNear,
    rocks: rockBatches,
    mats: { foliage: foliageMat, trunk: trunkMat, rock: rockMat },
  });

  // ---- saplings: the next generation coming up round the grown trees ---------------------------------
  // Visual only, never solid, from their own random stream; small copies of the stand's own species
  // a few metres from a parent, kept well off the tread.
  shadeSink = null;
  if (theme.trees.length) {
    garnish = true;
    const srng = makeRng(seed * 3571 + 977);
    for (let i = 0; i < shades.length; i += 4) {
      if (shades[i + 3] !== 0) continue;
      const r1 = srng();
      const r2 = srng();
      const r3 = srng();
      const r4 = srng();
      if (r1 > 0.42) continue;
      const tx = shades[i];
      const tz = shades[i + 1];
      const loc = trail.locate(tx, tz, 34);
      if (!loc) continue;
      const a = r2 * TAU;
      const d = 1.6 + r3 * 3.2;
      const x = tx + Math.sin(a) * d;
      const z = tz + Math.cos(a) * d;
      const g = terrain.sample(x, z);
      if (g.onTrail || (g.trailS >= 0 && g.trailDist < trail.halfWidthAt(loc) + 2.2)) continue;
      if (waterY !== undefined && g.height < waterY + 0.2) continue;
      if (blocked(x, z, 0.6)) continue;
      const def = weighted(theme.trees, r4);
      if (def.kind === 'snag') continue;
      place(def.kind, x, g.height - 0.05, z, 0.1 + srng() * 0.13, def.tint, srng(), false, true);
    }
    garnish = false;
  }

  // ---- build instanced meshes ---------------------------------------------------------------------
  for (const [key, batch] of propBatches) {
    const geo = propCache.get(key)!;
    const far = key.endsWith(':far');
    const tall = geo.height > 2 && !far;
    const sap = key.startsWith('x:');
    if (geo.foliage) {
      const m = batch.foliage.build(geo.foliage, geo.height > 2 ? foliageMat : lowMat, tall, true);
      if (m) {
        group.add(m);
        if (sap) registerDetail(m);
      }
    }
    if (geo.extra && !sap) {
      const m = batch.foliage.build(geo.extra, geo.height > 2 ? foliageMat : lowMat, false, true);
      if (m) {
        group.add(m);
        registerDetail(m);
      }
    }
    if (geo.trunk) {
      const m = batch.trunk.build(geo.trunk, trunkMat, !far, true);
      if (m) {
        group.add(m);
        if (sap) registerDetail(m);
      }
    }
  }
  rockBatches.forEach((batch, i) => {
    const m = batch.build(rockVariants[i], rockMat, true, true);
    if (m) group.add(m);
  });

  shadeSink = null;
  // ---- contact shade: a soft dark patch under every tree and rock, lying on the ground ---------------
  const shadeMesh = buildContactShade(shades, terrain, theme, waterY);
  if (shadeMesh) {
    group.add(shadeMesh);
    registerDetail(shadeMesh);
  }

  const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  addWind(grassMat, 0.16, windMaterials, 0, 0.6);
  const gm = grass.build(grassGeo(), grassMat, false, true);
  if (gm) group.add(gm);

  const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, flatShading: true });
  addWind(flowerMat, 0.12, windMaterials);
  const fm = flowers.build(flowerGeo(), flowerMat, false, true);
  if (fm) group.add(fm);

  return { windMaterials };
}

/**
 * Ambient occlusion you can afford: one instanced disc per tree and rock, laid on the slope, dark
 * in the middle and fading to nothing. Under trees it is tinted like the litter that collects there
 * (needles, leaves; blue shade on snow), under rocks like damp earth. Drawn over the ground, never solid.
 */
function buildContactShade(shades: number[], terrain: Terrain, theme: ZoneTheme, waterY: number | undefined): THREE.InstancedMesh | null {
  const n = shades.length / 4;
  if (n === 0) return null;
  const SEG = 12;
  const pos: number[] = [];
  const col: number[] = [];
  const ring = (i: number, r: number): [number, number, number] => {
    const a = (i / SEG) * TAU;
    // A lumpy outline, so the patches do not read as discs.
    const rr = r * (0.86 + 0.28 * hash2(i % SEG, r * 7.7));
    return [Math.sin(a) * rr, 0, Math.cos(a) * rr];
  };
  const put = (p: [number, number, number], a: number): void => {
    pos.push(p[0], p[1], p[2]);
    col.push(1, 1, 1, a);
  };
  for (let i = 0; i < SEG; i++) {
    put([0, 0, 0], 1);
    put(ring(i, 0.42), 0.8);
    put(ring(i + 1, 0.42), 0.8);
    put(ring(i, 0.42), 0.8);
    put(ring(i, 1), 0);
    put(ring(i + 1, 1), 0);
    put(ring(i, 0.42), 0.8);
    put(ring(i + 1, 1), 0);
    put(ring(i + 1, 0.42), 0.8);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10 });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const pal = theme.palette;
  const ground = new THREE.Color(pal.ground[0] ?? 0x3b5a2c);
  const hsl = { h: 0, s: 0, l: 0 };
  ground.getHSL(hsl);
  // Snow keeps its colour in shade; turf gives way to dark litter.
  const litter = hsl.l > 0.55 ? ground.clone().multiplyScalar(0.42) : new THREE.Color(pal.dry[0] ?? pal.dirt).lerp(new THREE.Color(pal.dirtDark), 0.6).multiplyScalar(0.3);
  const earth = new THREE.Color(pal.dirtDark).multiplyScalar(0.2);
  const up = new THREE.Vector3(0, 1, 0);
  const nrm = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  let k = 0;
  for (let i = 0; i < n; i++) {
    const x = shades[i * 4];
    const z = shades[i * 4 + 1];
    const r = shades[i * 4 + 2];
    const h = terrain.sample(x, z).height;
    if (waterY !== undefined && h < waterY) continue;
    const d = Math.max(0.5, r * 0.5);
    nrm.set(terrain.sample(x - d, z).height - terrain.sample(x + d, z).height, 2 * d, terrain.sample(x, z - d).height - terrain.sample(x, z + d).height).normalize();
    q.setFromUnitVectors(up, nrm);
    m.compose(V.set(x, h + 0.04, z), q, S.set(r, 1, r));
    mesh.setMatrixAt(k, m);
    mesh.setColorAt(k, shades[i * 4 + 3] === 0 ? litter : earth);
    k++;
  }
  mesh.count = k;
  mesh.matrixAutoUpdate = false;
  mesh.renderOrder = 1;
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Cheap vertex-shader wind. Everything leans downwind and rocks about that lean, scaled by height
 * above the instance's base so roots stay planted; gust fronts roll across the map so neighbours
 * move together rather than each plant nodding on its own; `flutter` adds a small quick bob to
 * whatever sticks out from the stem (branch tips, fronds). Shared `uTime` uniform is driven from
 * the world's update tick.
 */
export const windUniforms = { uTime: { value: 0 } };

function addWind(mat: THREE.MeshStandardMaterial, strength: number, registry: THREE.Material[], flutter = 0, leaf = 0, detail?: 'leaf' | 'bark'): void {
  mat.onBeforeCompile = (shader) => {
    withAtmo(shader);
    if (leaf > 0) foliageLight(shader, leaf);
    if (detail) plantDetail(shader, detail, detail === 'leaf' ? 0.5 : 0.6);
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
