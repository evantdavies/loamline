import * as THREE from 'three';
import { makeRng } from './noise';
import { merge, part } from './Scenery';
import type { KeepOut } from './Scenery';
import type { Trail } from './Trail';

export interface LandmarkContext {
  group: THREE.Group;
  /** Theme key: meadow, mesa, forest, quarry, alpine, autumn, night, winter, coast. */
  themeId: string;
  trail: Trail;
  heightAt: (x: number, z: number) => number;
  seed: number;
  /** Push a circle here and the scenery pass will not plant trees or rocks inside it. */
  keepOut: KeepOut[];
  waterY?: number;
}

// ---------------------------------------------------------------------------------------------
// Geometry kit: everything is baked into one vertex-coloured mesh (plus one small glow mesh).
// ---------------------------------------------------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);
const FWD = new THREE.Vector3(0, 0, 1);
const ONE = new THREE.Vector3(1, 1, 1);

const mat4 = (px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(px, py, pz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  );

class Kit {
  public lit: THREE.BufferGeometry[] = [];
  public glow: THREE.BufferGeometry[] = [];
  public tris = 0;
  private base = new THREE.Matrix4();

  /** Set the local frame for the following calls (y = ground, +z faces the trail). */
  public at(x: number, y: number, z: number, yaw = 0): this {
    this.base = mat4(x, y, z, 0, yaw, 0);
    return this;
  }

  public add(geo: THREE.BufferGeometry, color: number, m: THREE.Matrix4, glow = false): void {
    const g = part(geo, color, new THREE.Matrix4().multiplyMatrices(this.base, m));
    geo.dispose();
    this.tris += g.attributes.position.count / 3;
    (glow ? this.glow : this.lit).push(g);
  }

  /** Box sitting on y (base), centred on x/z. */
  public box(w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, glow = false): void {
    this.add(new THREE.BoxGeometry(w, h, d), c, mat4(x, y + h / 2, z, rx, ry, rz), glow);
  }

  /** Upright cylinder / cone sitting on y. */
  public cyl(rt: number, rb: number, h: number, seg: number, c: number, x = 0, y = 0, z = 0, ry = 0, glow = false): void {
    const smoothSeg = seg >= 5 ? Math.max(seg, 12) : seg;
    this.add(new THREE.CylinderGeometry(rt, rb, h, smoothSeg), c, mat4(x, y + h / 2, z, 0, ry, 0), glow);
  }

  /** Round bar between two points. */
  public tube(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, r: number, c: number, seg = 10, r2 = r): void {
    const d = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1);
    const len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
    const m = new THREE.Matrix4().compose(new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), q, ONE);
    const smoothSeg = seg >= 5 ? Math.max(seg, 10) : seg;
    this.add(new THREE.CylinderGeometry(r2, r, len, smoothSeg), c, m);
  }

  /** Square bar between two points (w across, h up). */
  public beam(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, w: number, h: number, c: number): void {
    const d = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1);
    const len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(FWD, d.normalize());
    const m = new THREE.Matrix4().compose(new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), q, ONE);
    this.add(new THREE.BoxGeometry(w, h, len), c, m);
  }

  /** Gable roof prism: ridge along z, eaves at y. */
  public gable(w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0, ry = 0): void {
    const shape = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
    const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    this.add(g, c, mat4(x, y, z, 0, ry, 0));
  }

  /** Faceted boulder centred on (x, y, z). */
  public rock(r: number, c: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rot = 0): void {
    this.add(new THREE.DodecahedronGeometry(r, 1), c, mat4(x, y, z, rot, rot * 1.7, rot * 0.6, sx, sy, sz));
  }

  public ball(r: number, c: number, x: number, y: number, z: number, detail = 2, sy = 1, glow = false): void {
    this.add(new THREE.IcosahedronGeometry(r, detail), c, mat4(x, y, z, 0, 0, 0, 1, sy, 1), glow);
  }
}

// ---------------------------------------------------------------------------------------------
// Placement
// ---------------------------------------------------------------------------------------------

interface Spot {
  x: number;
  y: number;
  z: number;
  /** Yaw that turns local +z toward the trail. */
  yaw: number;
  s: number;
  side: number;
  lo: number;
  hi: number;
}

type Pref = 'corner' | 'jump' | 'straight' | 'any';

class Placer {
  public used: KeepOut[] = [];
  /** Trail distance of each placed piece (debug / screenshots). */
  public at: number[] = [];
  private jumps: number[];

  constructor(
    private ctx: LandmarkContext,
    private rng: () => number
  ) {
    this.jumps = ctx.trail.feats.filter((f) => f.kind === 'table' || f.kind === 'double' || f.kind === 'ledge').map((f) => f.s0 + f.len * 0.5);
  }

  /** True when (x, z) is at least `c` metres beyond the tread edge of every part of the trail. */
  public clear(x: number, z: number, c: number): boolean {
    const t = this.ctx.trail;
    const loc = t.locate(x, z, c + 14);
    return !loc || loc.dist >= t.halfWidthAt(loc) + c;
  }

  /** True when (x, z) is inside the start or finish area, which stay uncluttered. */
  public nearEnds(x: number, z: number, r: number): boolean {
    const t = this.ctx.trail;
    const fin = t.markers.find((m) => m.kind === 'finish');
    const a = t.poseAt(0);
    const b = t.poseAt(fin ? fin.s : t.length);
    return Math.hypot(x - a.x, z - a.z) < 26 + r || Math.hypot(x - b.x, z - b.z) < 30 + r;
  }

  public free(x: number, z: number, r: number): boolean {
    for (const u of this.used) if (Math.hypot(u.x - x, u.z - z) < u.r + r) return false;
    return true;
  }

  public range(x: number, z: number, r: number): { lo: number; hi: number } {
    let lo = this.ctx.heightAt(x, z);
    let hi = lo;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const h = this.ctx.heightAt(x + Math.cos(a) * r, z + Math.sin(a) * r);
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
    return { lo, hi };
  }

  public claim(x: number, z: number, r: number): void {
    this.used.push({ x, z, r });
    this.ctx.keepOut.push({ x, z, r: r + 1 });
  }

  /** Find a buildable site between sFrom and sTo; `off` is the gap from the tread edge to the footprint. */
  public spot(sFrom: number, sTo: number, pref: Pref, r: number, off: number, maxRange: number): Spot | null {
    const { trail, waterY } = this.ctx;
    const a = Math.max(28, sFrom);
    const b = Math.min(trail.length - 34, sTo);
    const cands: { s: number; side: number; score: number }[] = [];
    for (let s = a; s <= b; s += 3) {
      const c = trail.pts[trail.poseAt(s).i].curv;
      let side = this.rng() < 0.5 ? 1 : -1;
      let score = this.rng() * 0.35;
      if (pref === 'corner') {
        side = c > 0 ? 1 : -1; // outside of the turn
        score += Math.min(Math.abs(c) * 22, 1.4);
      } else if (pref === 'straight') {
        score += 1 - Math.min(Math.abs(c) * 40, 1);
      } else if (pref === 'jump') {
        for (const j of this.jumps) if (Math.abs(j - s) < 14) score += 1.2;
      }
      cands.push({ s, side, score });
    }
    cands.sort((p, q) => q.score - p.score);
    for (const cand of cands.slice(0, 60)) {
      for (const extra of [0, 5, 11]) {
        for (const side of [cand.side, -cand.side]) {
          const base = trail.poseAt(cand.s);
          const lat = side * (base.halfW + off + r + 0.4 + extra);
          const p = trail.poseAt(cand.s, lat);
          if (!this.clear(p.x, p.z, off + r)) continue;
          if (!this.free(p.x, p.z, r + 2)) continue;
          if (this.nearEnds(p.x, p.z, r)) continue;
          const { lo, hi } = this.range(p.x, p.z, r);
          if (hi - lo > maxRange) continue;
          if (waterY !== undefined && lo < waterY + 0.3) continue;
          return { x: p.x, y: lo, z: p.z, yaw: Math.atan2(-side * base.rx, -side * base.rz), s: cand.s, side, lo, hi };
        }
      }
    }
    return null;
  }
}

interface Piece {
  /** Footprint radius, also the keep-out radius. */
  r: number;
  /** Gap between tread edge and footprint (>= 9 for anything solid). */
  off?: number;
  pref?: Pref;
  maxRange?: number;
  /** Level the site with a stone plinth of this half-size instead of sinking the prop. */
  plinth?: number;
  plinthColor?: number;
  build: (k: Kit, rng: () => number, spot: Spot) => void;
}

function placePieces(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number, pieces: Piece[]): void {
  const len = ctx.trail.length;
  const n = pieces.length;
  // Spread the pieces along the trail: one slot each, in a seeded order.
  const order = pieces.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const a = 30;
  const span = Math.max(10, len - 70);
  pieces.forEach((pc, idx) => {
    const slot = order[idx];
    const off = Math.max(9, pc.off ?? 9);
    const maxRange = pc.maxRange ?? 0.9 + pc.r * 0.28;
    const spot =
      pl.spot(a + (span * slot) / n, a + (span * (slot + 1)) / n, pc.pref ?? 'corner', pc.r, off, maxRange) ??
      pl.spot(a, a + span, pc.pref ?? 'corner', pc.r, off, maxRange * 1.3);
    if (!spot) return;
    pl.claim(spot.x, spot.z, pc.r);
    pl.at.push(Math.round(spot.s));
    if (pc.plinth) {
      k.at(spot.x, spot.hi + 0.04, spot.z, spot.yaw);
      const d = spot.hi - spot.lo + 0.7;
      k.box(pc.plinth * 2 + 0.7, d, pc.plinth * 2 + 0.7, pc.plinthColor ?? 0x8a8780, 0, -d, 0);
    } else {
      k.at(spot.x, spot.lo - 0.12, spot.z, spot.yaw);
    }
    pc.build(k, rng, spot);
  });
}

// ---------------------------------------------------------------------------------------------
// Fence and wall lines beside the straights
// ---------------------------------------------------------------------------------------------

type FenceStyle = 'rail' | 'corral' | 'wall' | 'snow' | 'seawall' | 'tape';

interface P3 {
  x: number;
  y: number;
  z: number;
}

function buildFence(k: Kit, run: P3[], style: FenceStyle, rng: () => number): void {
  k.at(0, 0, 0, 0);
  for (let i = 0; i < run.length; i++) {
    const p = run[i];
    const q = i > 0 ? run[i - 1] : null;
    const lean = (rng() - 0.5) * 0.12;
    if (style === 'rail') {
      k.box(0.15, 1.2, 0.15, 0x7a5a3c, p.x, p.y - 0.15, p.z, rng() * 3, lean, lean);
      if (q) {
        k.beam(q.x, q.y + 0.42, q.z, p.x, p.y + 0.5, p.z, 0.07, 0.12, 0x94714b);
        k.beam(q.x, q.y + 0.9, q.z, p.x, p.y + 0.82, p.z, 0.07, 0.12, 0x8a6843);
      }
    } else if (style === 'corral') {
      k.box(0.17, 1.5, 0.17, 0x8c8072, p.x, p.y - 0.2, p.z, rng() * 3, lean * 1.6, lean * 1.6);
      if (q) {
        for (const h of [0.4, 0.78, 1.14]) {
          if (rng() < 0.16) continue; // weathered: the odd rail has gone
          k.beam(q.x, q.y + h + (rng() - 0.5) * 0.1, q.z, p.x, p.y + h + (rng() - 0.5) * 0.1, p.z, 0.05, 0.13, rng() < 0.5 ? 0xa3978a : 0x96897a);
        }
      }
    } else if (style === 'snow') {
      k.box(0.12, 1.6, 0.12, 0x6e4a32, p.x, p.y - 0.15, p.z);
      k.box(0.2, 0.1, 0.2, 0xf4f8ff, p.x, p.y + 1.45, p.z);
      if (q) for (const h of [0.5, 0.82, 1.14]) k.beam(q.x, q.y + h, q.z, p.x, p.y + h, p.z, 0.04, 0.2, 0xb5683a);
    } else if (q) {
      // dry-stone wall / sea wall: a course of blocks with a rough coping
      const sea = style === 'seawall';
      const h = (sea ? 0.6 : 0.85) + rng() * 0.14;
      const body = sea ? (rng() < 0.5 ? 0x9a9c98 : 0x8b8e8b) : rng() < 0.5 ? 0x8f8a80 : 0x7e7a72;
      k.beam(q.x, q.y + h / 2 - 0.15, q.z, p.x, p.y + h / 2 - 0.15, p.z, sea ? 0.75 : 0.62, h + 0.3, body);
      const mx = (q.x + p.x) / 2;
      const mz = (q.z + p.z) / 2;
      const my = (q.y + p.y) / 2;
      const yaw = Math.atan2(p.x - q.x, p.z - q.z);
      for (const t of [-0.3, 0.02, 0.33]) {
        const len = Math.hypot(p.x - q.x, p.z - q.z);
        k.box(0.44, 0.2 + rng() * 0.1, len * 0.3, sea ? 0xb1b3ae : 0xa49e92, mx + Math.sin(yaw) * t * len, my + h - 0.03, mz + Math.cos(yaw) * t * len, yaw + (rng() - 0.5) * 0.3, 0, (rng() - 0.5) * 0.2);
      }
    }
  }
}

function fenceLines(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number, style: FenceStyle, maxLen: number, chance = 0.7): number {
  const { trail, waterY } = ctx;
  const step = style === 'rail' || style === 'corral' || style === 'snow' ? 2.6 : 2.2;
  const avoid = trail.markers.filter((m) => m.kind === 'bridge' || m.kind === 'checkpoint' || m.kind === 'gate').map((m) => m.s);
  let total = 0;
  for (const side of [1, -1]) {
    let run: P3[] = [];
    const flush = (): void => {
      if (run.length >= 5 && total < maxLen && rng() < chance) {
        buildFence(k, run, style, rng);
        total += run.length * step;
        for (let i = 0; i < run.length; i += 2) ctx.keepOut.push({ x: run[i].x, z: run[i].z, r: 1.8 });
      }
      run = [];
    };
    for (let s = 32 + (side > 0 ? 0 : 9); s < trail.length - 36; s += step) {
      const p = trail.poseAt(s);
      const q = trail.poseAt(s, side * (p.halfW + 3.8));
      const y = ctx.heightAt(q.x, q.z);
      const ok =
        Math.abs(trail.pts[p.i].curv) < 0.02 &&
        Math.abs(y - p.y) < 1.2 &&
        (waterY === undefined || y > waterY + 0.25) &&
        !avoid.some((m) => Math.abs(m - s) < 7) &&
        pl.clear(q.x, q.z, 3.1) &&
        pl.free(q.x, q.z, 0.6);
      if (!ok) {
        flush();
        continue;
      }
      run.push({ x: q.x, y, z: q.z });
      if (run.length >= 12) {
        flush();
        s += step * (3 + Math.floor(rng() * 5));
      }
    }
    flush();
  }
  return total;
}

// ---------------------------------------------------------------------------------------------
// Shared set pieces
// ---------------------------------------------------------------------------------------------

interface CabinOpts {
  w: number;
  d: number;
  h: number;
  wall: number;
  roof: number;
  trim: number;
  chimney?: number;
  snow?: boolean;
  glow?: boolean;
  porch?: boolean;
  smoke?: boolean;
}

const WINDOW_DARK = 0x2b3640;
const WINDOW_GLOW = 0xffc46a;
const SNOW = 0xf2f6fc;

function cabin(k: Kit, o: CabinOpts): void {
  const { w, d, h } = o;
  const rh = w * 0.44;
  const win = o.glow ? WINDOW_GLOW : WINDOW_DARK;
  k.box(w, h, d, o.wall);
  k.box(w + 0.14, 0.22, d + 0.14, o.trim);
  k.box(w + 0.1, 0.14, d + 0.1, o.trim, 0, h - 0.14, 0);
  k.gable(w + 0.9, rh, d + 1.1, o.roof, 0, h, 0);
  if (o.snow) k.gable(w + 1.2, rh + 0.06, d + 0.8, SNOW, 0, h + 0.2, 0);
  // door and windows on the trail side
  k.box(0.95, 1.9, 0.1, o.trim, w * 0.18, 0.1, d / 2 + 0.01);
  k.box(1.0, 0.85, 0.1, win, -w * 0.24, h * 0.42, d / 2 + 0.01, 0, 0, 0, !!o.glow);
  k.box(0.6, 0.6, 0.1, win, 0, h + rh * 0.3, d / 2 + 0.52, 0, 0, 0, !!o.glow);
  for (const sx of [-1, 1]) {
    k.box(0.1, 0.85, 1.1, win, sx * (w / 2 + 0.01), h * 0.42, d * 0.12, 0, 0, 0, !!o.glow);
    k.box(0.14, 0.1, 1.3, o.trim, sx * (w / 2 + 0.02), h * 0.42 - 0.1, d * 0.12);
  }
  if (o.chimney !== undefined) {
    const ch = h + rh * 0.75 + 0.9;
    k.box(1.0, ch, 1.0, o.chimney, -(w / 2 + 0.35), 0, -d * 0.18);
    k.box(1.25, 0.9, 1.3, o.chimney, -(w / 2 + 0.35), 0, -d * 0.18);
    k.box(1.2, 0.18, 1.2, 0x55524d, -(w / 2 + 0.35), ch, -d * 0.18);
    if (o.snow) k.box(1.1, 0.14, 1.1, SNOW, -(w / 2 + 0.35), ch + 0.18, -d * 0.18);
    if (o.smoke) {
      for (let i = 0; i < 5; i++) {
        k.ball(0.32 + i * 0.16, i < 2 ? 0xd9dce1 : 0xeef0f3, -(w / 2 + 0.35) + i * i * 0.16, ch + 0.8 + i * 1.05, -d * 0.18 + i * 0.12, 0, 0.8);
      }
    }
  }
  if (o.porch) {
    k.box(w, 0.22, 1.7, o.trim, 0, 0, d / 2 + 0.85);
    for (const sx of [-1, 1]) k.box(0.14, h - 0.3, 0.14, o.trim, sx * (w / 2 - 0.12), 0.2, d / 2 + 1.55);
    k.box(w + 0.5, 0.1, 2.0, o.roof, 0, h - 0.5, d / 2 + 0.95, 0, 0.2);
    if (o.snow) k.box(w + 0.6, 0.12, 1.7, SNOW, 0, h - 0.4, d / 2 + 0.95, 0, 0.2);
  }
}

/** Stack of split logs between two end stakes. */
function woodpile(k: Kit, rng: () => number, x = 0, z = 0, rows = 3, cols = 7, snow = false): void {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - (r % 2); c++) {
      const px = x + (c - (cols - 1) / 2 + (r % 2) * 0.5) * 0.36;
      const py = 0.2 + r * 0.31;
      k.tube(px, py, z - 0.55 + (rng() - 0.5) * 0.08, px, py, z + 0.55 + (rng() - 0.5) * 0.08, 0.17, rng() < 0.5 ? 0x9c7448 : 0x7d5a38, 6);
      k.box(0.2, 0.2, 0.02, 0xd9b98a, px, py - 0.1, z + 0.56);
    }
  }
  for (const sx of [-1, 1]) k.box(0.1, rows * 0.31 + 0.5, 0.1, 0x5e4630, x + sx * (cols * 0.18 + 0.12), 0, z);
  if (snow) k.box(cols * 0.36 + 0.1, 0.14, 1.2, SNOW, x, rows * 0.31 + 0.05, z);
}

function cairn(k: Kit, rng: () => number, x: number, z: number, h: number, c1: number, c2: number): void {
  const n = Math.max(3, Math.round(h / 0.38));
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const r = (0.62 - t * 0.42) * (h / 1.6 + 0.4);
    k.rock(r, i % 2 ? c1 : c2, x + (rng() - 0.5) * 0.12, t * h + r * 0.35, z + (rng() - 0.5) * 0.12, 1.15, 0.55, 1.05, rng() * 3);
  }
}

function signpost(k: Kit, rng: () => number, x = 0, z = 0): void {
  k.box(0.15, 2.9, 0.15, 0x6e5238, x, -0.2, z);
  const cols = [0xe7d9b4, 0xd96b3a, 0xe7d9b4];
  for (let i = 0; i < 3; i++) {
    const ry = rng() * Math.PI * 2;
    k.box(1.0, 0.22, 0.06, cols[i], x + Math.cos(ry) * 0.42, 2.2 - i * 0.32, z - Math.sin(ry) * 0.42, ry);
  }
  cairn(k, rng, x, z, 0.5, 0x8d8a84, 0x7a7771);
}

/** A line of lift pylons across the trail with a cable and a few chairs. Returns true when built. */
function liftLine(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number, steel: number, chairColor: number, snow: boolean): boolean {
  const { trail, waterY } = ctx;
  for (let tries = 0; tries < 30; tries++) {
    const s = 60 + rng() * Math.max(10, trail.length - 150);
    const p = trail.poseAt(s);
    if (Math.abs(trail.pts[p.i].curv) > 0.03) continue;
    const lats = [-74, -44, -(p.halfW + 13), p.halfW + 13, 44, 74];
    const tops: P3[] = [];
    let bad = false;
    for (const lat of lats) {
      const q = trail.poseAt(s, lat);
      const y = ctx.heightAt(q.x, q.z);
      if (!pl.clear(q.x, q.z, 9) || !pl.free(q.x, q.z, 3) || pl.nearEnds(q.x, q.z, 2) || (waterY !== undefined && y < waterY + 0.3)) {
        if (Math.abs(lat) < 40) bad = true;
        continue;
      }
      tops.push({ x: q.x, y, z: q.z });
    }
    if (bad || tops.length < 4) continue;
    const H = 9.5;
    // The cable must clear every bit of trail it passes over.
    for (let i = 1; i < tops.length && !bad; i++) {
      for (let t = 0; t <= 1; t += 0.08) {
        const x = tops[i - 1].x + (tops[i].x - tops[i - 1].x) * t;
        const z = tops[i - 1].z + (tops[i].z - tops[i - 1].z) * t;
        const y = tops[i - 1].y + (tops[i].y - tops[i - 1].y) * t + H;
        const loc = trail.locate(x, z, 12);
        if (loc && loc.dist < trail.halfWidthAt(loc) + 2 && y - trail.pts[loc.i].y < 6) bad = true;
        if (y - ctx.heightAt(x, z) < 4.5) bad = true;
      }
    }
    if (bad) continue;
    const yaw = Math.atan2(p.rx, p.rz); // local +z runs along the cable
    for (const t of tops) {
      pl.claim(t.x, t.z, 2.2);
      k.at(t.x, t.y - 0.3, t.z, yaw);
      k.box(1.5, 0.7, 1.5, 0x8d8f92);
      k.cyl(0.2, 0.34, H + 0.2, 6, steel, 0, 0.3, 0);
      k.box(3.4, 0.22, 0.3, steel, 0, H + 0.4, 0);
      for (const sx of [-1, 1]) {
        k.box(0.14, 0.5, 1.5, 0x33363a, sx * 1.55, H + 0.1, 0);
        k.beam(sx * 1.55, H + 0.4, 0, 0, H - 1.2, 0, 0.1, 0.1, steel);
      }
      if (snow) k.box(3.4, 0.12, 0.34, SNOW, 0, H + 0.62, 0);
    }
    k.at(0, 0, 0, 0);
    const ox = Math.cos(yaw) * 1.55;
    const oz = -Math.sin(yaw) * 1.55;
    for (let i = 1; i < tops.length; i++) {
      const a = tops[i - 1];
      const b = tops[i];
      for (const sx of [-1, 1]) {
        k.beam(a.x + ox * sx, a.y + H + 0.05, a.z + oz * sx, b.x + ox * sx, b.y + H + 0.05, b.z + oz * sx, 0.06, 0.06, 0x2a2c30);
        const chairs = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 15));
        for (let c = 0; c < chairs; c++) {
          const t = (c + (sx > 0 ? 0.3 : 0.7)) / chairs;
          const cx = a.x + (b.x - a.x) * t + ox * sx;
          const cz = a.z + (b.z - a.z) * t + oz * sx;
          const cy = a.y + (b.y - a.y) * t + H;
          k.at(cx, cy, cz, yaw);
          k.box(0.06, 2.0, 0.06, 0x2a2c30, 0, -2.0, 0);
          k.box(1.5, 0.08, 0.5, chairColor, 0, -2.5, 0.12);
          k.box(1.5, 0.6, 0.08, chairColor, 0, -2.45, -0.14);
          k.box(1.6, 0.05, 0.05, 0x2a2c30, 0, -2.05, 0.38);
          for (const e of [-1, 1]) k.box(0.05, 0.5, 0.05, 0x2a2c30, e * 0.78, -2.5, 0.12);
          k.at(0, 0, 0, 0);
        }
      }
    }
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------------------------

function meadow(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const bales = (kk: Kit, r: () => number): void => {
    for (let i = 0; i < 5; i++) {
      const a = r() * Math.PI * 2;
      const d = i === 0 ? 0 : 1.6 + r() * 2.2;
      const x = Math.cos(i * 1.9) * d;
      const z = Math.sin(i * 1.9) * d;
      kk.tube(x - Math.sin(a) * 0.7, 0.82, z - Math.cos(a) * 0.7, x + Math.sin(a) * 0.7, 0.82, z + Math.cos(a) * 0.7, 0.8, i % 2 ? 0xe2c466 : 0xd4b354, 10);
      kk.tube(x - Math.sin(a) * 0.72, 0.82, z - Math.cos(a) * 0.72, x + Math.sin(a) * 0.72, 0.82, z + Math.cos(a) * 0.72, 0.42, 0xb9963f, 8);
    }
  };
  placePieces(ctx, k, pl, rng, [
    {
      r: 5.5,
      plinth: 3.6,
      plinthColor: 0x8f8b82,
      build: (kk, r) => {
        cabin(kk, { w: 5.4, d: 4.6, h: 2.7, wall: 0x9b6b43, roof: 0x5d4a3c, trim: 0x5a3d28, chimney: 0x8f8b82, porch: true, smoke: true });
        woodpile(kk, r, 3.6, -1.2, 3, 5);
        // flower boxes under the windows
        kk.box(1.1, 0.16, 0.22, 0xd8504a, -5.4 * 0.24, 2.7 * 0.42 - 0.2, 2.42);
      },
    },
    { r: 4, pref: 'straight', build: bales },
    { r: 3.6, pref: 'jump', build: bales },
    { r: 1.6, pref: 'corner', build: (kk, r) => signpost(kk, r) },
    { r: 1.6, pref: 'any', build: (kk, r) => signpost(kk, r) },
    {
      r: 3,
      pref: 'any',
      build: (kk) => {
        // hay rack / drinking trough
        kk.box(2.6, 0.5, 0.8, 0x7a5a3c, 0, 0.35, 0);
        kk.box(2.3, 0.08, 0.55, 0x5f9fc0, 0, 0.8, 0);
        for (const sx of [-1, 1]) kk.box(0.16, 0.5, 0.9, 0x5e4630, sx * 1.1, 0, 0);
        kk.box(0.12, 1.5, 0.12, 0x5e4630, -1.6, 0, 0);
        kk.beam(-1.6, 1.4, 0, -1.0, 0.95, 0, 0.07, 0.07, 0x6f7479);
      },
    },
  ]);
  fenceLines(ctx, k, pl, rng, 'rail', 260);
}

function mesa(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const c1 = 0xb5552e;
  const c2 = 0xcf7742;
  const c3 = 0x9c4428;
  const band = 0xe0a06a;
  const arch = (kk: Kit, r: () => number): void => {
    const span = 8 + r() * 3;
    const h = 6.5 + r() * 2;
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const w = 3.0 - i * 0.3;
        kk.box(w, h / 4 + 0.05, w * 0.9, [c1, c2, c3, c1][i], sx * (span / 2 + 0.5 - i * 0.12), (i * h) / 4 - 0.3, (r() - 0.5) * 0.3, (r() - 0.5) * 0.5);
        if (i === 1) kk.box(w + 0.1, 0.25, w * 0.9 + 0.1, band, sx * (span / 2 + 0.4), (i * h) / 4 + 0.6, 0, (r() - 0.5) * 0.3);
      }
      kk.box(2.6, 1.2, 2.3, c3, sx * (span / 2 - 1.5), h - 1.35, 0, 0, 0, sx * 0.55);
    }
    kk.box(span + 4.4, 1.5, 2.6, c2, 0, h - 0.4, 0, 0.06, 0, 0.03);
    kk.box(span + 4.5, 0.26, 2.7, band, 0, h + 0.5, 0, 0.06, 0, 0.03);
    kk.box(span + 2.2, 1.0, 2.2, c1, 0.4, h + 1.05, 0, -0.08, 0, 0.03);
    kk.box(span * 0.5, 0.7, 1.7, c3, -0.8, h + 2.0, 0.1, 0.2);
    kk.rock(1.3, c1, span / 2 + 3, 0.5, 1.2, 1.2, 0.8, 1, 1.3);
    kk.rock(0.9, c2, -span / 2 - 2.6, 0.3, -1.4, 1.1, 0.8, 1, 2.1);
  };
  const hoodoos = (kk: Kit, r: () => number): void => {
    const n = 3 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 2.5 + (r() - 0.5);
      const z = (r() - 0.5) * 3;
      const h = 4.5 + r() * 4.5;
      const w = 0.8 + r() * 0.35;
      kk.cyl(w * 0.72, w * 1.25, h * 0.45, 6, c1, x, -0.3, z, r() * 3);
      kk.cyl(w * 0.6, w * 0.72, 0.3, 6, band, x, h * 0.45 - 0.3, z, r() * 3);
      kk.cyl(w * 0.45, w * 0.62, h * 0.4, 6, c2, x, h * 0.45, z, r() * 3);
      kk.cyl(w * 0.95, w * 0.78, 0.55, 6, c3, x, h * 0.85, z, r() * 3);
      kk.cyl(w * 0.4, w * 0.7, 0.4, 5, c1, x, h * 0.85 + 0.55, z, r() * 3);
    }
  };
  const windpump = (kk: Kit): void => {
    const steel = 0x8d9499;
    const H = 9;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) kk.beam(sx * 1.4, -0.3, sz * 1.4, sx * 0.28, H, sz * 0.28, 0.11, 0.11, steel);
    }
    for (const t of [0.25, 0.5, 0.75]) {
      const y = H * t;
      const e = 1.4 - (1.4 - 0.28) * t;
      kk.beam(-e, y, -e, e, y, -e, 0.07, 0.07, steel);
      kk.beam(-e, y, e, e, y, e, 0.07, 0.07, steel);
      kk.beam(-e, y, -e, -e, y, e, 0.07, 0.07, steel);
      kk.beam(e, y, -e, e, y, e, 0.07, 0.07, steel);
      const e2 = 1.4 - (1.4 - 0.28) * (t - 0.25);
      kk.beam(-e2, y - H * 0.25, e2, e, y, e, 0.05, 0.05, steel);
      kk.beam(e2, y - H * 0.25, -e2, -e, y, -e, 0.05, 0.05, steel);
    }
    kk.box(1.0, 0.1, 1.0, 0x7a5a3c, 0, H - 0.6, 0);
    kk.box(0.3, 0.3, 1.1, 0x5c6166, 0, H, 0.2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      kk.box(0.42, 1.45, 0.04, i % 2 ? 0xb9c0c4 : 0xa3abb0, Math.cos(a) * 1.05, H + 0.15 + Math.sin(a) * 1.05 - 0.725, 0.8, 0, 0, a - Math.PI / 2);
    }
    kk.cyl(0.2, 0.2, 0.2, 6, 0x5c6166, 0, H + 0.05, 0.85);
    kk.beam(0, H + 0.15, 0, 0, H + 0.15, -2.2, 0.06, 0.06, steel);
    kk.box(0.05, 1.1, 1.3, 0xb5552e, 0, H - 0.4, -2.6);
    // stock tank
    kk.cyl(1.7, 1.7, 1.2, 10, 0x9aa2a6, 3.6, -0.2, 0.4);
    kk.cyl(1.55, 1.55, 0.05, 10, 0x3f7f96, 3.6, 0.98, 0.4);
    kk.beam(0, 0.6, 0, 3.6, 1.2, 0.4, 0.07, 0.07, 0x5c6166);
  };
  const corral = (kk: Kit, r: () => number): void => {
    const R = 4.6;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      const x0 = Math.cos(a0) * R;
      const z0 = Math.sin(a0) * R;
      kk.box(0.18, 1.7, 0.18, 0x8c8072, x0, -0.3, z0, a0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1);
      if (i === 2) continue; // gate gap, facing the trail
      for (const h of [0.35, 0.75, 1.15]) {
        if (r() < 0.12) continue;
        kk.beam(x0, h, z0, Math.cos(a1) * R, h + (r() - 0.5) * 0.12, Math.sin(a1) * R, 0.05, 0.13, r() < 0.5 ? 0xa3978a : 0x96897a);
      }
    }
    // sun-bleached skull on the gate post
    const gx = Math.cos(((2 / n) * Math.PI * 2)) * R;
    const gz = Math.sin(((2 / n) * Math.PI * 2)) * R;
    kk.box(0.2, 2.3, 0.2, 0x8c8072, gx, -0.3, gz);
    kk.box(0.34, 0.26, 0.3, 0xece5d3, gx, 1.9, gz + 0.2);
    kk.box(0.2, 0.2, 0.36, 0xe0d8c4, gx, 1.76, gz + 0.42);
    for (const sx of [-1, 1]) kk.tube(gx + sx * 0.15, 2.1, gz + 0.2, gx + sx * 0.6, 2.4, gz + 0.25, 0.06, 0xd9d0b8, 5, 0.01);
    kk.box(1.6, 0.5, 0.7, 0x7a6a58, -1.5, 0, -1.2, 0.5);
  };
  placePieces(ctx, k, pl, rng, [
    { r: 8, off: 10, pref: 'corner', maxRange: 3.4, build: arch },
    { r: 7.5, off: 12, pref: 'straight', maxRange: 3.4, build: arch },
    { r: 5, pref: 'corner', maxRange: 2.6, build: hoodoos },
    { r: 5, pref: 'jump', maxRange: 2.6, build: hoodoos },
    { r: 5, pref: 'any', maxRange: 2.6, build: hoodoos },
    { r: 4.5, pref: 'corner', plinth: 2.2, plinthColor: 0xa8774f, build: (kk) => windpump(kk) },
    { r: 5.6, pref: 'straight', maxRange: 1.6, build: corral },
  ]);
  fenceLines(ctx, k, pl, rng, 'corral', 180, 0.55);
}

// ---------------------------------------------------------------------------------------------

function forest(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const bark = 0x5b4331;
  const moss = 0x5f8a3a;
  const trunk = (kk: Kit, r: () => number): void => {
    const L = 6.5;
    kk.tube(-L, 1.0, 0, L, 1.05, 0.6, 1.2, bark, 9, 0.8);
    kk.tube(L, 1.05, 0.6, L + 0.06, 1.05, 0.6, 0.78, 0xc9a877, 9);
    kk.tube(-L - 0.5, 1.0, -0.02, -L, 1.0, 0, 2.3, 0x3d2c20, 8, 1.3);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      kk.tube(-L - 0.3, 1.0, 0, -L - 0.9, 1.0 + Math.sin(a) * 2.7, Math.cos(a) * 2.7, 0.24, 0x4a3626, 5, 0.05);
    }
    for (let i = 0; i < 7; i++) {
      const x = -L + 1.2 + i * 1.7 + r() * 0.6;
      const rr = 1.2 - ((x + L) / (2 * L)) * 0.4;
      kk.ball(0.75 + r() * 0.4, i % 2 ? moss : 0x4f7a34, x, 1.0 + rr * 0.72, 0.03 * (x + L) + (r() - 0.5) * 0.7, 0, 0.4);
    }
    kk.tube(1.5, 1.6, 0.2, 2.4, 3.6, -0.6, 0.26, bark, 5, 0.1);
    kk.tube(-2.2, 1.6, 0, -2.9, 3.1, 0.9, 0.22, bark, 5, 0.08);
    kk.tube(4.2, 1.5, 0.5, 4.6, 2.6, 1.4, 0.18, bark, 5, 0.06);
  };
  const stump = (kk: Kit, r: () => number): void => {
    const R = 1.5;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      if (i === 2) continue; // the split you can see into
      kk.box(1.05, 1.5 + r() * 1.9, 0.3, i % 2 ? bark : 0x4f3a2a, Math.cos(a) * R, -0.3, Math.sin(a) * R, -a - Math.PI / 2, 0, (r() - 0.5) * 0.08);
    }
    kk.cyl(1.4, 1.5, 0.3, 10, 0x2a2018);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.4;
      kk.tube(Math.cos(a) * 1.3, 0.5, Math.sin(a) * 1.3, Math.cos(a) * 3.0, -0.1, Math.sin(a) * 3.0, 0.4, bark, 5, 0.12);
      kk.ball(0.5, moss, Math.cos(a) * 1.7, 0.55, Math.sin(a) * 1.7, 0, 0.4);
    }
    for (let i = 0; i < 5; i++) {
      const x = 1.9 + r() * 1.3;
      const z = 1.2 + r() * 1.6;
      kk.cyl(0.05, 0.06, 0.3, 5, 0xe8e0cf, x, 0, z);
      kk.cyl(0.04, 0.2, 0.14, 6, 0xc8402f, x, 0.3, z);
    }
  };
  const footbridge = (kk: Kit): void => {
    const L = 5.5;
    const sag = (x: number): number => 1.15 - 0.55 * (1 - (x / L) * (x / L));
    for (const sx of [-1, 1]) {
      kk.box(1.6, 1.5, 2.4, 0x6f6d66, sx * (L + 0.8), -0.4, 0);
      kk.box(1.5, 0.1, 1.5, 0x8a6b46, sx * (L + 2.1), 0.5, 0, 0, 0, sx * -0.42);
      for (const sz of [-1, 1]) kk.box(0.18, 1.7, 0.18, 0x5e4630, sx * L, 1.0, sz * 0.8);
    }
    const n = 16;
    for (let i = 0; i < n; i++) {
      const x = -L + ((i + 0.5) / n) * 2 * L;
      kk.box(0.52, 0.07, 1.4, i % 3 ? 0x8a6b46 : 0x775a3a, x, sag(x) - 0.05, 0, 0, 0, (-1.1 * x) / (L * L));
    }
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const x0 = -L + (i / 8) * 2 * L;
        const x1 = -L + ((i + 1) / 8) * 2 * L;
        kk.beam(x0, sag(x0) + 1.25, sz * 0.8, x1, sag(x1) + 1.25, sz * 0.8, 0.05, 0.05, 0xc9b58c);
        kk.beam(x0, sag(x0), sz * 0.74, x1, sag(x1), sz * 0.74, 0.05, 0.05, 0xc9b58c);
        if (i > 0) kk.box(0.03, 1.25, 0.03, 0xc9b58c, x0, sag(x0), sz * 0.78);
      }
    }
  };
  placePieces(ctx, k, pl, rng, [
    {
      r: 5.5,
      plinth: 3.5,
      plinthColor: 0x6f6d66,
      build: (kk, r) => {
        cabin(kk, { w: 5.2, d: 4.4, h: 2.6, wall: 0x5a4632, roof: 0x3d5a3a, trim: 0x33271c, chimney: 0x77756e, porch: true });
        woodpile(kk, r, 3.5, -1, 4, 5);
        kk.box(0.1, 4.2, 0.1, 0x8a8f94, 2.3, 2.6, -1.6);
      },
    },
    { r: 7.5, pref: 'corner', maxRange: 2.4, build: trunk },
    { r: 7.5, pref: 'jump', maxRange: 2.4, build: trunk },
    { r: 3.4, pref: 'corner', maxRange: 1.6, build: stump },
    { r: 3.4, pref: 'any', maxRange: 1.6, build: stump },
    {
      r: 3,
      pref: 'straight',
      build: (kk, r) => {
        woodpile(kk, r, -1.4, 0, 4, 7);
        woodpile(kk, r, 1.5, 0.3, 3, 6);
        kk.cyl(0.42, 0.46, 0.6, 8, 0x7d5a38, 0.2, 0, 2.0);
        kk.beam(0.2, 0.6, 2.0, 0.75, 1.3, 2.1, 0.05, 0.05, 0x9c7448);
        kk.box(0.06, 0.22, 0.3, 0x8a8f94, 0.2, 0.55, 2.0);
      },
    },
    { r: 8.5, pref: 'straight', maxRange: 1.5, build: footbridge },
  ]);
}

function quarry(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const rust = 0x8a4b2c;
  const rust2 = 0xa65f33;
  const yellow = 0xc9952b;
  const dark = 0x2b2e31;
  const slate = 0x4d5560;
  const derrick = (kk: Kit): void => {
    const H = 12;
    kk.box(3.0, 0.7, 3.0, 0x8f9093, 0, -0.3, 0);
    kk.box(0.4, H, 0.4, yellow, 0, 0.4, 0);
    kk.cyl(1.1, 1.1, 0.25, 10, dark, 0, 0.45, 0);
    kk.beam(0, 1.6, 0, 8.5, 10, 0, 0.32, 0.32, yellow);
    for (let i = 1; i < 7; i++) kk.box(0.42, 0.1, 0.42, dark, (8.5 * i) / 7, 1.6 + (8.4 * i) / 7 - 0.05, 0, 0, 0, 0.78);
    kk.beam(0, H + 0.3, 0, 8.5, 10, 0, 0.05, 0.05, dark);
    kk.beam(0, H + 0.3, 0, 4.2, 5.8, 0, 0.05, 0.05, dark);
    for (const sz of [-1, 1]) kk.beam(0, H + 0.3, 0, -6, 0, sz * 4.5, 0.2, 0.2, rust);
    kk.beam(-6, 0.2, -4.5, -6, 0.2, 4.5, 0.2, 0.2, rust);
    kk.box(0.04, 4.6, 0.04, dark, 8.5, 5.4, 0);
    kk.box(0.4, 0.5, 0.3, yellow, 8.5, 5.0, 0);
    kk.box(2.4, 0.22, 1.5, slate, 8.5, 4.3, 0, 0.3, 0, 0.05);
    for (const sz of [-1, 1]) kk.beam(8.5, 5.0, 0, 8.5 + sz * 0.9, 4.5, sz * 0.5, 0.03, 0.03, dark);
    kk.box(2.0, 1.9, 1.8, rust, -1.7, 0.4, 0);
    kk.box(2.2, 0.12, 2.0, 0x5d6166, -1.7, 2.3, 0, 0, 0, 0.08);
    kk.box(0.06, 0.8, 1.2, WINDOW_DARK, -0.68, 1.2, 0);
  };
  const hopper = (kk: Kit, r: () => number): void => {
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) kk.box(0.24, 5.6, 0.24, rust, sx * 1.7, -0.3, sz * 1.7);
      kk.beam(sx * 1.7, 2.6, -1.7, sx * 1.7, 0.4, 1.7, 0.1, 0.1, rust2);
      kk.beam(-1.7, 2.6, sx * 1.7, 1.7, 0.4, sx * 1.7, 0.1, 0.1, rust2);
    }
    kk.cyl(2.75, 0.75, 2.6, 4, rust2, 0, 2.7, 0, Math.PI / 4);
    kk.box(4.0, 0.5, 4.0, rust, 0, 5.3, 0);
    kk.box(3.6, 0.08, 3.6, 0x3a3d42, 0, 5.75, 0);
    kk.box(0.9, 0.7, 0.9, dark, 0, 2.0, 0);
    kk.cyl(0, 2.3, 1.6, 7, 0x5b6470, 0, -0.2, 0, r() * 3);
    // inclined conveyor feeding the hopper
    kk.beam(11, 0.5, 0.3, 1.2, 6.3, 0.1, 1.2, 0.22, dark);
    for (const sz of [-1, 1]) kk.beam(11, 0.75, 0.3 + sz * 0.62, 1.2, 6.55, 0.1 + sz * 0.62, 0.07, 0.3, rust);
    for (const t of [0.3, 0.62]) {
      const x = 11 - 9.8 * t;
      const y = 0.5 + 5.8 * t;
      for (const sz of [-1, 1]) kk.beam(x, y, 0.25 + sz * 0.6, x + 0.5, -0.3, 0.25 + sz * 1.2, 0.14, 0.14, rust2);
      kk.beam(x + 0.25, y * 0.5, -0.6, x + 0.25, y * 0.5, 1.1, 0.08, 0.08, rust2);
    }
    kk.box(1.6, 1.0, 1.6, yellow, 11.4, -0.2, 0.3);
    kk.cyl(0, 1.8, 1.3, 6, slate, 13.2, -0.2, -0.5, r() * 3);
  };
  const carts = (kk: Kit, r: () => number): void => {
    const L = 8;
    for (const sz of [-1, 1]) kk.beam(-L, 0.26, sz * 0.48, L, 0.26, sz * 0.48, 0.08, 0.12, 0x6b5a4e);
    for (let x = -L + 0.4; x < L; x += 1.0) kk.box(0.24, 0.14, 1.5, 0x5e4630, x, 0.06, 0, (r() - 0.5) * 0.1);
    kk.box(0.3, 1.0, 1.5, rust, L + 0.2, 0, 0);
    kk.box(0.5, 0.3, 1.7, yellow, L + 0.05, 0.75, 0);
    [-4.6, -1.9, 2.6].forEach((x, i) => {
      kk.box(1.9, 0.14, 1.0, dark, x, 0.56, 0);
      kk.cyl(1.2, 0.8, 0.95, 4, i % 2 ? 0x6f5a4a : rust, x, 0.7, 0, Math.PI / 4);
      for (const sx of [-1, 1]) kk.tube(x + sx * 0.6, 0.54, -0.55, x + sx * 0.6, 0.54, 0.55, 0.24, dark, 7);
      if (i < 2) {
        kk.rock(0.62, 0x6c7884, x - 0.15, 1.65, 0.05, 1.3, 0.7, 1.1, i + 0.6);
        kk.rock(0.4, slate, x + 0.4, 1.72, -0.2, 1.1, 0.8, 1, i + 2.2);
      }
      kk.box(0.5, 0.08, 0.08, dark, x + 1.2, 0.62, 0);
    });
  };
  const shed = (kk: Kit, r: () => number): void => {
    const w = 7;
    const d = 4.6;
    kk.box(w, 3.1, d, 0x87919a);
    kk.box(w, 0.9, d + 0.02, 0x7a858e, 0, 3.1, -0.3, 0, 0.0, 0);
    kk.box(w + 0.7, 0.12, d + 1.2, 0x6a757e, 0, 3.75, 0, 0, 0.17);
    for (let i = 0; i <= 14; i++) {
      const x = -w / 2 + (i / 14) * w;
      if (Math.abs(x + 1.2) < 1.5) continue;
      kk.box(0.09, 3.0, 0.06, 0x727c85, x, 0.05, d / 2 + 0.02);
    }
    for (let i = 0; i < 12; i++) kk.box(0.1, 0.07, d + 1.1, 0x5c6770, -w / 2 + ((i + 0.5) / 12) * w, 3.82, 0, 0, 0.17);
    kk.box(2.7, 2.6, 0.1, 0x1f2224, -1.2, 0, d / 2 + 0.02);
    kk.box(1.3, 2.6, 0.08, rust, -3.1, 0, d / 2 + 0.12, 0.1);
    kk.box(1.6, 1.1, 0.08, rust2, 2.2, 1.6, d / 2 + 0.05);
    kk.box(0.9, 0.7, 0.08, rust, 1.4, 0.3, d / 2 + 0.05);
    kk.box(1.0, 0.8, 0.1, WINDOW_DARK, 2.4, 1.4, d / 2 + 0.08);
    [0x3d7fa6, rust, yellow].forEach((c, i) => kk.cyl(0.36, 0.36, 1.0, 8, c, w / 2 + 0.6 + (i % 2) * 0.5, 0, 1.4 - i * 0.8 + r() * 0.1));
  };
  const stacks = (kk: Kit, r: () => number): void => {
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const x = (sIdx - 1.5) * 2.5 + (r() - 0.5) * 0.3;
      const z = (r() - 0.5) * 1.6;
      const ry = (r() - 0.5) * 0.5;
      kk.box(2.0, 0.18, 1.4, 0x8a6b46, x, 0, z, ry);
      const n = 3 + Math.floor(r() * 6);
      for (let i = 0; i < n; i++) kk.box(1.8 - r() * 0.2, 0.17, 1.25, i % 2 ? slate : 0x5b6470, x + (r() - 0.5) * 0.12, 0.2 + i * 0.18, z + (r() - 0.5) * 0.12, ry + (r() - 0.5) * 0.14);
    }
    kk.box(1.7, 0.16, 1.2, slate, 0.3, 0.9, 2.2, 0.3, 1.15);
  };
  placePieces(ctx, k, pl, rng, [
    { r: 9.5, off: 10, pref: 'corner', plinth: 1.6, plinthColor: 0x8f9093, maxRange: 3.2, build: (kk) => derrick(kk) },
    { r: 7, off: 13, pref: 'corner', maxRange: 2.6, build: hopper },
    { r: 9, pref: 'straight', maxRange: 1.3, build: carts },
    { r: 6, pref: 'corner', plinth: 4.1, plinthColor: 0x7e8388, build: shed },
    { r: 6, pref: 'jump', plinth: 4.1, plinthColor: 0x7e8388, build: shed },
    { r: 5.5, pref: 'any', maxRange: 1.4, build: stacks },
    { r: 5.5, pref: 'straight', maxRange: 1.4, build: stacks },
  ]);
}

function alpine(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const g1 = 0x8f8e8a;
  const g2 = 0x77777a;
  const flags = [0x3d7fc4, 0xf1efe8, 0xd9503a, 0x4c9a57, 0xf2c94c];
  const summit = (kk: Kit, r: () => number): void => {
    cairn(kk, r, 0, 0, 2.6, g1, g2);
    kk.box(0.12, 4.6, 0.12, 0x5e4630, 0, 0, 0);
    kk.box(1.3, 0.12, 0.12, 0x5e4630, 0, 3.7, 0);
    for (const [ex, ez] of [
      [5.5, 2.5],
      [-5, 3.5],
      [0.5, -6],
    ]) {
      kk.box(0.1, 1.0, 0.1, 0x5e4630, ex, -0.1, ez);
      const n = 9;
      for (let i = 0; i < n; i++) {
        const t0 = i / n;
        const t1 = (i + 1) / n;
        const y = (t: number): number => 4.5 - 3.7 * t - 1.1 * Math.sin(Math.PI * t);
        kk.beam(ex * t0, y(t0), ez * t0, ex * t1, y(t1), ez * t1, 0.025, 0.025, 0x2a2c30);
        const tm = (t0 + t1) / 2;
        kk.box(0.34, 0.3, 0.02, flags[i % 5], ex * tm, y(tm) - 0.31, ez * tm, Math.atan2(ex, ez) + Math.PI / 2);
      }
    }
  };
  placePieces(ctx, k, pl, rng, [
    { r: 6.5, pref: 'corner', maxRange: 3.5, build: summit },
    {
      r: 5,
      pref: 'corner',
      plinth: 3.3,
      plinthColor: g2,
      build: (kk, r) => {
        cabin(kk, { w: 4.8, d: 4.2, h: 2.4, wall: g1, roof: 0x4a5560, trim: 0x8c3327, chimney: g2, smoke: true });
        woodpile(kk, r, 3.3, -0.8, 3, 5);
        kk.box(1.8, 0.4, 0.5, 0x7a5a3c, -1.3, 0, 2.9);
      },
    },
    { r: 1.8, pref: 'corner', maxRange: 2, build: (kk, r) => cairn(kk, r, 0, 0, 1.9, g1, g2) },
    { r: 1.8, pref: 'jump', maxRange: 2, build: (kk, r) => cairn(kk, r, 0, 0, 1.5, g2, g1) },
    { r: 1.8, pref: 'any', maxRange: 2, build: (kk, r) => cairn(kk, r, 0, 0, 2.2, g1, g2) },
    { r: 1.6, pref: 'straight', build: (kk, r) => signpost(kk, r) },
  ]);
  liftLine(ctx, k, pl, rng, 0x6d7780, 0xd9503a, false);
}

function autumn(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const leaves = [0xd9722b, 0xc8402f, 0xe2a52e, 0xb5562a];
  const leafPiles = (kk: Kit, r: () => number): void => {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.4 + r();
      const d = i === 0 ? 0 : 1.4 + r() * 1.8;
      const rr = 0.8 + r() * 0.7;
      kk.ball(rr, leaves[i % 4], Math.cos(a) * d, 0.12, Math.sin(a) * d, 1, 0.42);
      kk.ball(rr * 0.5, leaves[(i + 1) % 4], Math.cos(a) * d + 0.2, rr * 0.36, Math.sin(a) * d - 0.1, 0, 0.5);
    }
    // rake left leaning on a barrow
    kk.box(1.3, 0.5, 0.8, 0x4c7a55, 2.6, 0.35, 0.4, 0.4);
    kk.tube(2.6, 0.3, 1.0, 2.6, 0.3, -0.2, 0.3, 0x2b2e31, 7);
    kk.beam(1.6, 0, 0.9, 2.3, 1.9, 0.5, 0.05, 0.05, 0x9c7448);
    kk.box(0.6, 0.06, 0.08, 0x5c6166, 1.6, 0.02, 0.9, 0.4);
  };
  const covered = (kk: Kit): void => {
    const L = 4.2;
    for (const sx of [-1, 1]) {
      kk.box(1.6, 1.3, 3.4, 0x857f74, sx * (L + 0.2), -0.4, 0);
      kk.box(2.4, 0.14, 2.3, 0x7a5a3c, sx * (L + 1.9), 0.35, 0, 0, 0, sx * -0.37);
    }
    kk.box(L * 2 + 0.4, 0.24, 2.5, 0x7a5a3c, 0, 0.66, 0);
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 5; i++) kk.box(0.18, 2.5, 0.18, 0x5a3d28, -L + i * (L / 2), 0.9, sz * 1.15);
      kk.box(L * 2 + 0.3, 0.16, 0.16, 0x5a3d28, 0, 3.3, sz * 1.15);
      kk.box(L * 2, 0.75, 0.08, 0x8c2f25, 0, 1.0, sz * 1.2);
      kk.box(L * 2, 0.1, 0.14, 0x5a3d28, 0, 1.75, sz * 1.2);
    }
    kk.gable(3.5, 1.25, L * 2 + 1.0, 0x6d2a22, 0, 3.45, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) kk.rock(0.5, i % 2 ? 0x8d8a84 : 0x77756e, (i - 2.5) * 1.1, -0.05, 2.2 + (i % 3) * 0.5, 1.2, 0.5, 1, i * 1.3);
    for (let i = 0; i < 4; i++) kk.ball(0.55, leaves[i], -3 + i * 2, 4.25 - Math.abs(i - 1.5) * 0.12, (i % 2 ? 1 : -1) * 0.8, 0, 0.25);
  };
  placePieces(ctx, k, pl, rng, [
    { r: 7.5, pref: 'corner', maxRange: 1.7, build: (kk) => covered(kk) },
    {
      r: 3.4,
      pref: 'straight',
      build: (kk, r) => {
        woodpile(kk, r, -1.5, 0, 4, 8);
        woodpile(kk, r, 1.7, 0.2, 3, 6);
        kk.cyl(0.42, 0.46, 0.6, 8, 0x7d5a38, 0, 0, 2.1);
        kk.beam(0, 0.6, 2.1, 0.6, 1.3, 2.2, 0.05, 0.05, 0x9c7448);
        kk.ball(0.7, leaves[0], -2.4, 0.1, 1.6, 0, 0.4);
      },
    },
    { r: 4, pref: 'corner', build: leafPiles },
    { r: 4, pref: 'jump', build: leafPiles },
    { r: 4, pref: 'any', build: leafPiles },
    {
      r: 5,
      pref: 'any',
      plinth: 3,
      plinthColor: 0x857f74,
      build: (kk) => {
        // small apple store: stone shed with a red door
        cabin(kk, { w: 4.2, d: 3.6, h: 2.3, wall: 0x9a9388, roof: 0x5b3a2c, trim: 0x8c2f25, chimney: 0x857f74 });
        for (let i = 0; i < 3; i++) kk.box(0.7, 0.45, 0.5, 0xb98a54, -1.6 + i * 0.75, 0.1, 2.3 + (i % 2) * 0.2, i * 0.3);
        for (let i = 0; i < 3; i++) kk.ball(0.2, i % 2 ? 0xc8402f : 0xd9722b, -1.6 + i * 0.75, 0.6, 2.35, 0);
      },
    },
  ]);
  fenceLines(ctx, k, pl, rng, 'wall', 300, 0.75);
}

function night(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const steel = 0x4a4f57;
  const tower = (kk: Kit): void => {
    const H = 12.5;
    kk.box(1.8, 0.6, 1.8, 0x6a6d72, 0, -0.3, 0);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) kk.beam(sx * 0.55, 0.2, sz * 0.55, sx * 0.2, H, sz * 0.2, 0.09, 0.09, steel);
    }
    for (let i = 1; i <= 6; i++) {
      const y = (H * i) / 6.4;
      const e = 0.55 - (0.35 * y) / H;
      kk.box(e * 2 + 0.08, 0.06, e * 2 + 0.08, steel, 0, y, 0);
      kk.beam(-e, y, e, e, y - H / 6.4, e, 0.05, 0.05, steel);
    }
    kk.box(3.3, 2.0, 0.3, 0x24272c, 0, H - 0.2, 0.25);
    for (let ix = 0; ix < 4; ix++) {
      for (let iy = 0; iy < 2; iy++) kk.box(0.62, 0.7, 0.1, 0xfff0c8, (ix - 1.5) * 0.78, H + 0.05 + iy * 0.9, 0.42, 0, 0, 0, true);
    }
    kk.box(1.4, 1.0, 0.9, 0xc9952b, 1.6, 0, -0.4);
    kk.box(0.12, 0.12, 0.04, 0x7dff9a, 1.3, 0.7, 0.07, 0, 0, 0, true);
  };
  const hut = (kk: Kit): void => {
    cabin(kk, { w: 4.6, d: 3.4, h: 2.6, wall: 0x35414f, roof: 0x1f252d, trim: 0xd8dde3, glow: true, porch: true });
    kk.box(0.08, 4.5, 0.08, 0x8a8f94, 1.8, 2.6, -1.2);
    kk.ball(0.14, 0xff4433, 1.8, 7.2, -1.2, 0, 1, true);
    kk.box(2.2, 0.08, 0.08, 0x8a8f94, 1.8, 6.2, -1.2);
    for (let i = 0; i < 4; i++) {
      kk.cyl(0.12, 0.16, 0.9, 6, 0x24272c, -3.6 + i * 2.4, 0, 3.6);
      kk.box(0.2, 0.2, 0.2, 0x8fd8ff, -3.6 + i * 2.4, 0.9, 3.6, 0, 0, 0, true);
    }
  };
  const festoon = (kk: Kit): void => {
    const L = 7;
    const cols = [0xffd27a, 0xff8a5c, 0x9ad8ff, 0xffd27a];
    for (const sx of [-1, 0, 1]) kk.box(0.14, 4.6, 0.14, 0x3a3f46, sx * L, -0.3, 0);
    for (let seg = 0; seg < 2; seg++) {
      const x0 = -L + seg * L;
      for (let i = 0; i < 8; i++) {
        const t0 = i / 8;
        const t1 = (i + 1) / 8;
        const y = (t: number): number => 4.2 - 1.0 * Math.sin(Math.PI * t);
        kk.beam(x0 + t0 * L, y(t0), 0, x0 + t1 * L, y(t1), 0, 0.03, 0.03, 0x1c1e22);
        kk.box(0.2, 0.24, 0.2, cols[(i + seg) % 4], x0 + ((t0 + t1) / 2) * L, y((t0 + t1) / 2) - 0.3, 0, 0.6, 0, 0, true);
      }
    }
  };
  placePieces(ctx, k, pl, rng, [
    { r: 2.4, pref: 'corner', plinth: 0.8, plinthColor: 0x6a6d72, maxRange: 2.5, build: (kk) => tower(kk) },
    { r: 2.4, pref: 'corner', plinth: 0.8, plinthColor: 0x6a6d72, maxRange: 2.5, build: (kk) => tower(kk) },
    { r: 2.4, pref: 'jump', plinth: 0.8, plinthColor: 0x6a6d72, maxRange: 2.5, build: (kk) => tower(kk) },
    { r: 2.4, pref: 'corner', plinth: 0.8, plinthColor: 0x6a6d72, maxRange: 2.5, build: (kk) => tower(kk) },
    { r: 2.4, pref: 'straight', plinth: 0.8, plinthColor: 0x6a6d72, maxRange: 2.5, build: (kk) => tower(kk) },
    { r: 2.4, pref: 'jump', plinth: 0.8, plinthColor: 0x6a6d72, maxRange: 2.5, build: (kk) => tower(kk) },
    { r: 5, pref: 'corner', plinth: 3.2, plinthColor: 0x4a4f57, build: (kk) => hut(kk) },
    { r: 7.5, pref: 'straight', maxRange: 1.8, build: (kk) => festoon(kk) },
    { r: 7.5, pref: 'straight', maxRange: 1.8, build: (kk) => festoon(kk) },
  ]);
}

function winter(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const snowman = (kk: Kit, r: () => number): void => {
    kk.ball(0.8, SNOW, 0, 0.6, 0);
    kk.ball(0.58, 0xe9eef6, 0, 1.6, 0);
    kk.ball(0.4, SNOW, 0, 2.35, 0);
    kk.tube(0, 2.35, 0.35, 0, 2.3, 0.85, 0.08, 0xe8762c, 5, 0.01);
    for (const sx of [-1, 1]) {
      kk.box(0.07, 0.07, 0.05, 0x1c1e22, sx * 0.15, 2.45, 0.36);
      kk.tube(sx * 0.5, 1.7, 0, sx * 1.35, 2.2 + r() * 0.3, 0.1, 0.035, 0x5e4630, 4);
    }
    kk.cyl(0.42, 0.42, 0.14, 8, 0xc8402f, 0, 2.0, 0);
    kk.box(0.16, 0.5, 0.06, 0xc8402f, 0.25, 1.55, 0.36);
    kk.cyl(0.46, 0.46, 0.05, 8, 0x24272c, 0, 2.68, 0);
    kk.cyl(0.28, 0.3, 0.4, 8, 0x24272c, 0, 2.7, 0);
    for (let i = 0; i < 3; i++) kk.box(0.07, 0.07, 0.05, 0x1c1e22, 0, 1.4 + i * 0.25, 0.56 - Math.abs(i - 1) * 0.05);
  };
  placePieces(ctx, k, pl, rng, [
    {
      r: 5.5,
      plinth: 3.6,
      plinthColor: 0x8a8780,
      build: (kk, r) => {
        cabin(kk, { w: 5.4, d: 4.6, h: 2.7, wall: 0x7a4a34, roof: 0x4b3a33, trim: 0x3d2a1f, chimney: 0x8a8780, porch: true, snow: true, smoke: true, glow: true });
        woodpile(kk, r, 3.6, -1.2, 3, 5, true);
        for (let i = 0; i < 4; i++) kk.ball(0.8 + r() * 0.5, SNOW, -3.8 + i * 2.6, 0.05, -3 + (i % 2) * 5.6, 0, 0.45);
        // skis leaning by the door
        kk.beam(2.0, 0.1, 2.5, 2.1, 1.9, 2.35, 0.1, 0.03, 0xd9503a);
        kk.beam(2.25, 0.1, 2.5, 2.3, 1.9, 2.35, 0.1, 0.03, 0xd9503a);
      },
    },
    { r: 1.8, pref: 'corner', build: snowman },
    { r: 1.8, pref: 'jump', build: snowman },
    { r: 1.8, pref: 'straight', build: snowman },
    {
      r: 1.8,
      pref: 'any',
      build: (kk, r) => {
        signpost(kk, r);
        kk.box(0.3, 0.12, 0.3, SNOW, 0, 2.7, 0);
        kk.ball(0.9, SNOW, 0.3, 0, 0.2, 0, 0.4);
      },
    },
  ]);
  liftLine(ctx, k, pl, rng, 0x59636e, 0x2f6fb5, true);
  fenceLines(ctx, k, pl, rng, 'snow', 220, 0.65);
}

function coast(ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number): void {
  const white = 0xf1efe8;
  const red = 0xc8402f;
  const lighthouse = (kk: Kit): void => {
    const H = 15;
    const rad = (y: number): number => 2.5 - (1.05 * y) / H;
    kk.cyl(3.1, 3.3, 0.8, 10, 0x8d8a84, 0, -0.3, 0);
    for (let i = 0; i < 5; i++) {
      const y0 = 0.5 + (i * (H - 0.5)) / 5;
      const y1 = 0.5 + ((i + 1) * (H - 0.5)) / 5;
      kk.cyl(rad(y1), rad(y0), y1 - y0, 10, i % 2 ? red : white, 0, y0, 0);
    }
    kk.cyl(2.1, 1.9, 0.3, 10, 0x33363a, 0, H, 0);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const b = ((i + 1) / 10) * Math.PI * 2;
      kk.box(0.06, 0.8, 0.06, 0x33363a, Math.cos(a) * 1.95, H + 0.3, Math.sin(a) * 1.95);
      kk.beam(Math.cos(a) * 1.95, H + 1.1, Math.sin(a) * 1.95, Math.cos(b) * 1.95, H + 1.1, Math.sin(b) * 1.95, 0.05, 0.05, 0x33363a);
    }
    kk.cyl(1.05, 1.05, 1.7, 8, 0xfff0b8, 0, H + 0.3, 0, 0, true);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2 + Math.PI / 8;
      kk.box(0.08, 1.7, 0.08, 0x33363a, Math.cos(a) * 1.08, H + 0.3, Math.sin(a) * 1.08);
    }
    kk.cyl(0, 1.5, 1.2, 8, red, 0, H + 2.0, 0);
    kk.cyl(0.12, 0.12, 0.6, 5, 0x33363a, 0, H + 3.1, 0);
    kk.box(0.95, 1.9, 0.2, 0x2f5f7a, 0, 0.5, rad(1) + 0.0);
    for (const y of [5, 8.6, 11.8]) kk.box(0.5, 0.75, 0.2, WINDOW_DARK, 0, y, rad(y) - 0.02);
  };
  const hut = (kk: Kit, r: () => number): void => {
    cabin(kk, { w: 4.2, d: 3.6, h: 2.4, wall: 0x5d7f8f, roof: 0x4a4f55, trim: 0xe9e4d6, chimney: 0x8d8a84 });
    [0xe8552d, 0xf2c94c, white, 0xe8552d].forEach((c, i) => {
      kk.ball(0.22, c, 0.9 + i * 0.36, 1.5 - (i % 2) * 0.25, 1.95, 0);
      kk.box(0.02, 0.6, 0.02, 0x2a2c30, 0.9 + i * 0.36, 1.6 - (i % 2) * 0.25, 1.9);
    });
    for (let i = 0; i < 3; i++) {
      kk.box(0.9, 0.5, 0.6, 0x7a6a50, 2.9 + (i % 2) * 0.2, i * 0.5, 0.6 - (i === 2 ? 0.1 : 0), (r() - 0.5) * 0.3);
      kk.box(0.92, 0.06, 0.62, 0x4f6b5e, 2.9 + (i % 2) * 0.2, i * 0.5 + 0.5, 0.6 - (i === 2 ? 0.1 : 0), (r() - 0.5) * 0.3);
    }
    kk.beam(-2.5, 0, 2.2, -2.2, 2.6, 1.9, 0.07, 0.07, 0xc9b58c);
    kk.beam(-2.8, 0, 2.2, -2.45, 2.6, 1.9, 0.07, 0.07, 0xc9b58c);
    kk.box(0.3, 0.6, 0.05, 0xc9b58c, -2.2, 2.4, 1.9);
  };
  const nets = (kk: Kit): void => {
    const net = 0x4f6b5e;
    for (let i = 0; i < 4; i++) {
      kk.box(0.14, 3.0, 0.14, 0x6e5a44, (i - 1.5) * 3, -0.3, 0);
      if (i === 0) continue;
      const x0 = (i - 2.5) * 3;
      kk.beam(x0, 2.6, 0, x0 + 3, 2.6, 0, 0.08, 0.08, 0x6e5a44);
      for (let j = 0; j < 6; j++) {
        const t = j / 6;
        kk.beam(x0 + t * 3, 2.55, 0.02, x0 + 3, 2.55 - (1 - t) * 2.0, 0.02, 0.025, 0.025, net);
        kk.beam(x0 + 3 - t * 3, 2.55, 0.02, x0, 2.55 - (1 - t) * 2.0, 0.02, 0.025, 0.025, net);
        if (j) kk.beam(x0, 2.55 - t * 2.0, 0.02, x0 + t * 3, 0.55, 0.02, 0.025, 0.025, net);
        if (j) kk.beam(x0 + 3, 2.55 - t * 2.0, 0.02, x0 + 3 - t * 3, 0.55, 0.02, 0.025, 0.025, net);
      }
      for (let j = 0; j < 4; j++) kk.ball(0.13, j % 2 ? 0xe8552d : 0xf2c94c, x0 + 0.4 + j * 0.75, 0.5, 0.03, 0);
    }
    kk.box(1.2, 0.6, 0.9, 0x7a6a50, 5.5, 0, 0.8, 0.4);
  };
  const boat = (kk: Kit, hull: number, x: number, y: number, z: number): void => {
    kk.box(1.4, 0.6, 3.2, hull, x, y - 0.2, z);
    kk.box(1.0, 0.6, 1.0, hull, x, y - 0.2, z + 1.6, Math.PI / 4);
    kk.box(1.5, 0.08, 3.2, white, x, y + 0.4, z);
    kk.box(1.06, 0.08, 1.06, white, x, y + 0.4, z + 1.6, Math.PI / 4);
    kk.box(1.1, 0.04, 2.9, 0x8a6b46, x, y + 0.45, z);
    for (const dz of [-0.7, 0.5]) kk.box(1.3, 0.08, 0.3, 0xc9b58c, x, y + 0.48, z + dz);
    kk.box(0.3, 0.5, 0.25, 0x2a2c30, x, y + 0.2, z - 1.7);
    kk.beam(x - 0.6, y + 0.55, z - 0.9, x + 0.5, y + 0.6, z + 1.2, 0.05, 0.05, 0xc9b58c);
  };
  placePieces(ctx, k, pl, rng, [
    { r: 5, off: 13, pref: 'corner', plinth: 3.1, plinthColor: 0x8d8a84, maxRange: 3, build: (kk) => lighthouse(kk) },
    { r: 5, pref: 'corner', plinth: 3, plinthColor: 0x8d8a84, build: hut },
    { r: 6.5, pref: 'straight', maxRange: 1.6, build: (kk) => nets(kk) },
    { r: 6.5, pref: 'any', maxRange: 1.6, build: (kk) => nets(kk) },
    {
      r: 3.2,
      pref: 'jump',
      build: (kk, r) => {
        // boat hauled out on trestles
        boat(kk, 0xd9503a, 0, 0.75, 0);
        for (const dz of [-1, 1]) kk.box(1.8, 0.5, 0.2, 0x6e5a44, 0, 0, dz);
        cairn(kk, r, 2.2, 1.0, 0.6, 0x8d8a84, 0x77756e);
      },
    },
    { r: 1.6, pref: 'any', build: (kk, r) => signpost(kk, r) },
  ]);

  // Pier and moored boat: find the nearest place where the ground runs out into open water.
  const { trail, waterY } = ctx;
  if (waterY !== undefined) {
    let best: { s: number; side: number; lat: number } | null = null;
    for (let s = 45; s < trail.length - 80; s += 5) {
      for (const side of [1, -1]) {
        const p = trail.poseAt(s);
        for (let lat = p.halfW + 9; lat < 70; lat += 1.5) {
          const q = trail.poseAt(s, side * lat);
          if (!pl.clear(q.x, q.z, 8) || !pl.free(q.x, q.z, 2)) break;
          if (ctx.heightAt(q.x, q.z) < waterY - 0.1) {
            const e = trail.poseAt(s, side * (lat + 14));
            const m = trail.poseAt(s, side * (lat + 7));
            if (ctx.heightAt(e.x, e.z) < waterY - 0.5 && ctx.heightAt(m.x, m.z) < waterY - 0.3 && pl.clear(e.x, e.z, 10) && (!best || lat < best.lat)) {
              best = { s, side, lat };
            }
            break;
          }
        }
      }
    }
    if (best) {
      const p = trail.poseAt(best.s);
      const q = trail.poseAt(best.s, best.side * (best.lat - 1.5));
      pl.at.push(Math.round(best.s));
      k.at(q.x, waterY, q.z, Math.atan2(best.side * p.rx, best.side * p.rz)); // +z runs out to sea
      for (let i = 0; i < 11; i++) k.box(1.9, 0.12, 1.42, i % 3 ? 0x8a7458 : 0x7a6549, 0, 0.75, -1 + i * 1.45 + 0.7);
      for (let z = 0; z <= 15; z += 3.6) {
        for (const sx of [-1, 1]) k.cyl(0.13, 0.16, z > 13 ? 4.4 : 3.6, 6, 0x5e4a38, sx * 0.9, -2.7, z);
        k.box(2.0, 0.14, 0.14, 0x5e4a38, 0, 0.6, z);
      }
      for (const sx of [-1, 1]) k.beam(sx * 0.9, 0.7, -1, sx * 0.9, 0.7, 15, 0.1, 0.14, 0x6e5a44);
      k.box(0.5, 0.4, 0.5, 0x7a6a50, 0.5, 0.87, 13.4, 0.3);
      boat(k, 0x2f6fb5, 2.1, 0.0, 10.5);
      k.beam(0.9, 1.3, 13.6, 2.1, 0.45, 12.1, 0.03, 0.03, 0xc9b58c);
      boat(k, 0xe9e4d6, -2.3, 0.0, 5.5);
    }
  }
  fenceLines(ctx, k, pl, rng, 'seawall', 240, 0.7);
}

const THEMES: Record<string, (ctx: LandmarkContext, k: Kit, pl: Placer, rng: () => number) => void> = {
  meadow,
  mesa,
  forest,
  quarry,
  alpine,
  autumn,
  night,
  winter,
  coast,
};

/** Set-piece props that give each trail its own identity. Called once per world, before the scenery pass. */
export function buildLandmarks(ctx: LandmarkContext): void {
  const build = THEMES[ctx.themeId];
  if (!build) return;
  const rng = makeRng((ctx.seed ^ 0x51a7e) + 977);
  const k = new Kit();
  const pl = new Placer(ctx, rng);
  build(ctx, k, pl, rng);

  if (k.lit.length) {
    const mesh = new THREE.Mesh(merge(k.lit), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 }));
    mesh.name = 'landmarks';
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    ctx.group.add(mesh);
  }
  if (k.glow.length) {
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    mat.color.setRGB(2.4, 2.4, 2.4); // over 1 so the bloom pass picks the lamps up
    const glow = new THREE.Mesh(merge(k.glow), mat);
    glow.name = 'landmark-glow';
    ctx.group.add(glow);
  }
  ctx.group.userData.landmarks = { tris: k.tris, at: pl.at, sites: pl.used.map((u) => ({ x: Math.round(u.x), z: Math.round(u.z), r: u.r })) };
  (globalThis as unknown as { __landmarks?: unknown }).__landmarks = ctx.group.userData.landmarks;
}
