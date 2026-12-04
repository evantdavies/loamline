import * as THREE from 'three';
import { LiveryConfig } from '../types';
import { SAND, hash3 } from './bikeKit';
import { ColorArg, GeoBuilder, PipeNode, PipeOpts, Section, pipeRings, v3 } from './geo';

/**
 * Livery painter. A pattern is a set of paint breaks on the frame tubes:
 *  - 'stripes' and 'racing' slice every tube with the same family of slanted planes, so a band
 *    that crosses the down tube lines up with the one on the top tube: the frame reads as one
 *    graphic, with crisp diagonal edges that cost one ring each;
 *  - 'splatter' and 'camo' lay irregular patches of paint on the tubes. A patch is a polygon in
 *    the tube's unrolled surface, cut where it crosses a facet edge, so it wraps round corners
 *    the way sprayed and thrown paint does.
 */
export class Paint {
  public primary: THREE.Color;
  public accent: THREE.Color;
  /** Darkened primary, the third camo tone. */
  public deep: THREE.Color;
  public white = new THREE.Color(SAND);
  /** Colour for marks: always readable on the paint it sits on. */
  public decal: THREE.Color;
  public pattern: LiveryConfig['pattern'];

  /** Slant of the paint breaks: forward-leaning planes. */
  private m = v3(0, -0.24, 0.97).normalize();
  private vLo = 0;
  private vHi = 1;
  private hero: boolean;

  constructor(livery: LiveryConfig, hero: boolean) {
    this.primary = new THREE.Color(livery.primaryColor);
    this.accent = new THREE.Color(livery.accentColor);
    this.deep = this.primary.clone().multiplyScalar(0.32).lerp(new THREE.Color('#14181d'), 0.45);
    this.pattern = livery.pattern;
    this.hero = hero;
    const hslA = { h: 0, s: 0, l: 0 };
    const hslP = { h: 0, s: 0, l: 0 };
    this.accent.getHSL(hslA);
    this.primary.getHSL(hslP);
    this.decal = this.pattern === 'racing' ? this.white.clone() : this.accent.clone();
    const close = (a: { h: number; l: number }, b: { h: number; l: number }): boolean => Math.abs(a.l - b.l) < 0.14 && (Math.abs(a.h - b.h) < 0.06 || a.l < 0.12 || a.l > 0.9);
    if (close(hslA, hslP) || (this.pattern === 'racing' && hslP.l > 0.78)) {
      this.decal = hslP.l > 0.5 ? new THREE.Color('#1c1f23') : this.white.clone();
    }
  }

  /** Tell the painter where the front triangle sits, so bands land in the same place on every bike. */
  public setFrame(bb: THREE.Vector3, head: THREE.Vector3): void {
    this.vLo = bb.dot(this.m);
    this.vHi = head.dot(this.m);
  }

  /** 0 at the bottom bracket, 1 at the head tube, measured across the paint planes. */
  private along(v: number): number {
    return (v - this.vLo) / (this.vHi - this.vLo);
  }

  /** Band colour at plane coordinate v (plane patterns only). */
  private bandColor(v: number, main: boolean): THREE.Color {
    const t = this.along(v);
    if (this.pattern === 'stripes') {
      // Three bars that thin out toward the back: a mark, not wallpaper.
      if (!main) return t > -0.42 && t < -0.3 ? this.accent : this.primary;
      if ((t > 0.56 && t < 0.74) || (t > 0.4 && t < 0.5) || (t > 0.28 && t < 0.34)) return this.accent;
      return this.primary;
    }
    if (this.pattern === 'racing') {
      if (!main) return this.primary;
      if (t > 0.36 && t < 0.7) return this.accent;
      if ((t > 0.31 && t <= 0.36) || (t >= 0.7 && t < 0.75)) return this.white;
      return this.primary;
    }
    return this.primary;
  }

  private bandEdges(main: boolean): number[] {
    if (this.pattern === 'stripes') return main ? [0.28, 0.34, 0.4, 0.5, 0.56, 0.74] : [-0.42, -0.3];
    if (this.pattern === 'racing') return main ? [0.31, 0.36, 0.7, 0.75] : [];
    return [];
  }

  /**
   * Insert this livery's paint breaks into a tube's stations. Returns the new stations and one
   * colour per segment. `main` tubes (down tube, top tube) carry the bold graphics.
   */
  public split(nodes: PipeNode[], main: boolean): { nodes: PipeNode[]; colors: ColorArg[] } {
    const out: PipeNode[] = [];
    const colors: ColorArg[] = [];
    const plane = this.pattern === 'stripes' || this.pattern === 'racing';
    const edges = plane ? this.bandEdges(main).map((t) => this.vLo + t * (this.vHi - this.vLo)) : [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const len = a.p.distanceTo(b.p);
      const ts: Array<{ t: number; cut?: THREE.Vector3 }> = [];
      if (plane && edges.length) {
        const va = a.p.dot(this.m);
        const vb = b.p.dot(this.m);
        // Tubes that run nearly along the planes get square-cut breaks instead of long slivers.
        const slant = Math.abs(vb - va) / Math.max(1e-6, len);
        if (slant > 0.3) {
          for (const e of edges) {
            const t = (e - va) / (vb - va);
            if (t * len > 0.014 && (1 - t) * len > 0.014) ts.push({ t, cut: slant > 0.45 ? this.m : undefined });
          }
        }
      }
      ts.sort((p, q) => p.t - q.t);
      out.push(a);
      let prev = a.p;
      for (const s of ts) {
        const p = a.p.clone().lerp(b.p, s.t);
        out.push({ p, w: a.w + (b.w - a.w) * s.t, h: a.h + (b.h - a.h) * s.t, cut: s.cut });
        colors.push(this.bandColor(prev.clone().add(p).multiplyScalar(0.5).dot(this.m), main));
        prev = p;
      }
      colors.push(this.bandColor(prev.clone().add(b.p).multiplyScalar(0.5).dot(this.m), main));
    }
    out.push(nodes[nodes.length - 1]);
    return { nodes: out, colors };
  }

  /** A painted frame tube. */
  public pipe(builder: GeoBuilder, nodes: PipeNode[], sec: Section, main = false, opts: PipeOpts = {}): void {
    if (this.pattern === 'splatter' || this.pattern === 'camo') {
      builder.pipe(nodes, sec, this.primary, opts);
      const surface = new TubeSurface(pipeRings(nodes, sec, opts.hint));
      if (this.pattern === 'splatter') this.splatter(builder, surface, main);
      else this.camo(builder, surface, main);
      return;
    }
    const s = this.split(nodes, main);
    builder.pipe(s.nodes, sec, s.colors, opts);
  }

  /**
   * Thrown paint: a few hits along each tube. Each hit is a ragged splat with arms, a spray of
   * droplets flung to one side of it, and sometimes a run trailing off round the tube.
   */
  private splatter(builder: GeoBuilder, surf: TubeSurface, main: boolean): void {
    if (!surf.valid) return;
    const rnd = surf.rng(0.37);
    const hero = this.hero;
    const hits = Math.max(surf.length > 0.16 ? 1 : 0, Math.round((surf.length / (main ? 0.135 : 0.2)) * (hero ? 1 : 0.42)));
    for (let hIdx = 0; hIdx < hits; hIdx++) {
      const col = rnd() < 0.24 ? this.white : this.accent;
      const u = surf.length * ((hIdx + 0.2 + rnd() * 0.6) / hits);
      const v = rnd() * surf.girth;
      const r = Math.min(surf.girth * 0.19, 0.012 + rnd() * 0.013) * (main ? 1.15 : 0.85);
      // Main splat: alternate long arms and tucked-in bays.
      const n = hero ? 8 : 6;
      const pts: Array<[number, number]> = [];
      const spin = rnd() * 6.28;
      for (let k = 0; k < n; k++) {
        const a = spin + (k / n) * 6.283 + (rnd() - 0.5) * 0.3;
        const rad = r * (k % 2 === 0 ? 1.05 + rnd() * 0.75 : 0.5 + rnd() * 0.25);
        pts.push([u + Math.cos(a) * rad * 1.25, v + Math.sin(a) * rad]);
      }
      surf.patch(builder, pts, col, 0.0008);
      // Droplets flung in the direction of the throw, shrinking with distance.
      const dir = rnd() * 6.28;
      const drops = hero ? 3 + Math.floor(rnd() * 3) : 2;
      for (let k = 0; k < drops; k++) {
        const dist = r * (1.7 + rnd() * 3.4);
        const a = dir + (rnd() - 0.5) * 1.3;
        const dr = Math.max(0.0022, r * (0.34 - 0.06 * (dist / r - 1.7)) * (0.6 + rnd() * 0.7));
        const cu = u + Math.cos(a) * dist * 1.2;
        const cv = v + Math.sin(a) * dist;
        const dn = dr > 0.004 ? 5 : 4;
        const dp: Array<[number, number]> = [];
        const ds = rnd() * 6.28;
        for (let q = 0; q < dn; q++) {
          const b = ds + (q / dn) * 6.283;
          // Stretched along the line of flight.
          const ex = Math.cos(b) * dr * 1.5;
          const ey = Math.sin(b) * dr * 0.8;
          dp.push([cu + ex * Math.cos(a) - ey * Math.sin(a), cv + ex * Math.sin(a) + ey * Math.cos(a)]);
        }
        surf.patch(builder, dp, col, 0.0008);
      }
      // A run: paint that kept going, thin, ending in a bead.
      if (hero && rnd() < 0.6) {
        const a = rnd() < 0.5 ? Math.PI / 2 + (rnd() - 0.5) * 0.5 : dir;
        const len = r * (2.2 + rnd() * 2.6);
        const wd = 0.0019 + rnd() * 0.0012;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const at = (along: number, across: number): [number, number] => [u + ca * along - sa * across, v + sa * along + ca * across];
        surf.patch(builder, [at(r * 0.5, -wd * 1.4), at(len * 0.8, -wd), at(len * 0.92, -wd * 2), at(len, 0), at(len * 0.92, wd * 2), at(len * 0.8, wd), at(r * 0.5, wd * 1.4)], col, 0.0008);
      }
    }
  }

  /** Camouflage: overlapping lobed patches in two tones, stretched along the tube and wrapping round it. */
  private camo(builder: GeoBuilder, surf: TubeSurface, main: boolean): void {
    if (!surf.valid) return;
    const rnd = surf.rng(0.71);
    const hero = this.hero;
    const spacing = (main ? 0.105 : 0.13) / (hero ? 1 : 0.42);
    const count = Math.max(1, Math.round(surf.length / spacing));
    for (let i = 0; i < count; i++) {
      // Three tones: the dark one in long sweeps, the bright one in smaller islands.
      const dark = rnd() < 0.58;
      const u = surf.length * ((i + 0.2 + rnd() * 0.6) / count);
      const v = rnd() * surf.girth;
      const r = Math.min(surf.girth * 0.33, (dark ? 0.032 : 0.024) + rnd() * 0.022);
      const n = hero ? 11 : 7;
      const p1 = rnd() * 6.28;
      const p2 = rnd() * 6.28;
      const stretch = (dark ? 1.9 : 1.4) + rnd() * 0.9;
      const lean = (rnd() - 0.5) * 1.6;
      const pts: Array<[number, number]> = [];
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283;
        const rad = r * (0.74 + 0.3 * Math.sin(2 * a + p1) + 0.2 * Math.sin(3 * a + p2));
        const x = Math.cos(a) * rad * stretch;
        const y = Math.sin(a) * rad;
        pts.push([u + x + y * lean, v + y]);
      }
      surf.patch(builder, pts, dark ? this.deep : this.accent, dark ? 0.0006 : 0.001);
    }
  }

  /** Colour for a small painted part (a tab, a boss) at a point: follows facet patterns, ignores bands. */
  public at(p: THREE.Vector3): ColorArg {
    if (this.pattern === 'splatter' || this.pattern === 'camo') return this.primary;
    return this.bandColor(p.dot(this.m), false);
  }

  /**
   * The house mark: three slanted bars, stuck on a flat side face. `o` is the mark's rear lower
   * corner, `dir` runs along the tube, `up` across it, `nrm` points out of the surface.
   */
  public mark(builder: GeoBuilder, o: THREE.Vector3, dir: THREE.Vector3, up: THREE.Vector3, nrm: THREE.Vector3, size: number, color: ColorArg = this.decal): void {
    const lift = 0.0008;
    const widths = [1.5, 0.9, 0.45];
    let x = 0;
    const lean = 0.5 * size;
    const ref = o.clone().addScaledVector(nrm, -0.05);
    for (const w of widths) {
      const p = (dx: number, dy: number): THREE.Vector3 =>
        o
          .clone()
          .addScaledVector(dir, (x + dx) * size + dy * lean)
          .addScaledVector(up, dy * size)
          .addScaledVector(nrm, lift);
      builder.quad(p(0, 0), p(w, 0), p(w, 1), p(0, 1), color, ref);
      x += w + 0.42;
    }
  }
}

/**
 * A tube's skin as a flat sheet: u runs along the tube in metres, v round it in metres. Patches
 * are polygons in (u, v); `patch` cuts them along ring and facet edges and lays each piece on its
 * facet, lifted a hair so it sits on the paint.
 */
class TubeSurface {
  public readonly length: number;
  public readonly girth: number;
  public readonly valid: boolean;
  private rings: THREE.Vector3[][];
  /** Cumulative length at each ring and cumulative girth at each facet edge (measured mid-tube). */
  private us: number[] = [0];
  private vs: number[] = [0];
  private centres: THREE.Vector3[];

  constructor(rings: THREE.Vector3[][]) {
    this.rings = rings;
    this.centres = rings.map((ring) => {
      const c = new THREE.Vector3();
      for (const p of ring) c.add(p);
      return c.multiplyScalar(1 / ring.length);
    });
    for (let i = 1; i < rings.length; i++) this.us.push(this.us[i - 1] + this.centres[i].distanceTo(this.centres[i - 1]));
    const n = rings.length ? rings[0].length : 0;
    const mid = rings[Math.floor(rings.length / 2)] ?? [];
    for (let k = 0; k < n; k++) this.vs.push(this.vs[k] + mid[k].distanceTo(mid[(k + 1) % n]));
    this.length = this.us[this.us.length - 1];
    this.girth = this.vs[this.vs.length - 1];
    this.valid = rings.length >= 2 && n >= 3 && this.length > 0.03 && this.girth > 0.02;
  }

  /** Repeatable random numbers for this tube. */
  public rng(salt: number): () => number {
    const f = this.rings[0][0];
    let seed = (Math.floor(hash3(f.x * 31 + salt, f.y * 17 + this.length, f.z * 13) * 1e6) | 1) >>> 0;
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  public patch(builder: GeoBuilder, poly: Array<[number, number]>, color: ColorArg, lift: number): void {
    const n = this.vs.length - 1;
    let uMin = Infinity;
    let uMax = -Infinity;
    let vMin = Infinity;
    let vMax = -Infinity;
    for (const [u, v] of poly) {
      uMin = Math.min(uMin, u);
      uMax = Math.max(uMax, u);
      vMin = Math.min(vMin, v);
      vMax = Math.max(vMax, v);
    }
    if (vMax - vMin > this.girth * 0.95) return;
    const wraps = [0];
    if (vMin < 0) wraps.push(this.girth);
    if (vMax > this.girth) wraps.push(-this.girth);
    const nrm = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    for (let i = 0; i < this.us.length - 1; i++) {
      const u0 = this.us[i];
      const u1 = this.us[i + 1];
      if (uMax <= u0 || uMin >= u1) continue;
      const r0 = this.rings[i];
      const r1 = this.rings[i + 1];
      for (const shift of wraps) {
        for (let k = 0; k < n; k++) {
          const v0 = this.vs[k] - shift;
          const v1 = this.vs[k + 1] - shift;
          if (vMax <= v0 || vMin >= v1) continue;
          let piece = clipHalf(poly, 0, u0, 1);
          piece = clipHalf(piece, 0, u1, -1);
          piece = clipHalf(piece, 1, v0, 1);
          piece = clipHalf(piece, 1, v1, -1);
          if (piece.length < 3) continue;
          const a = r0[k];
          const b = r0[(k + 1) % n];
          const c = r1[(k + 1) % n];
          const d = r1[k];
          e1.subVectors(d, a);
          e2.subVectors(b, a);
          nrm.crossVectors(e1, e2).normalize();
          const ref = this.centres[i];
          if (nrm.dot(e1.copy(a).sub(ref)) < 0) nrm.multiplyScalar(-1);
          const pts = piece.map(([u, v]) => {
            const s = (u - u0) / (u1 - u0);
            const t = (v - v0) / (v1 - v0);
            return a.clone().lerp(b, t).lerp(d.clone().lerp(c, t), s).addScaledVector(nrm, lift);
          });
          for (let q = 1; q < pts.length - 1; q++) builder.tri(pts[0], pts[q], pts[q + 1], color, ref);
        }
      }
    }
  }
}

/** Keep the part of a polygon on one side of an axis-aligned line (Sutherland-Hodgman). */
function clipHalf(poly: Array<[number, number]>, axis: 0 | 1, at: number, sign: 1 | -1): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % n];
    const dp = (p[axis] - at) * sign;
    const dq = (q[axis] - at) * sign;
    if (dp >= 0) out.push(p);
    if ((dp >= 0) !== (dq >= 0)) {
      const t = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}
