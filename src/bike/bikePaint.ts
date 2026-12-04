import * as THREE from 'three';
import { LiveryConfig } from '../types';
import { SAND, hash3 } from './bikeKit';
import { ColorArg, ColorFn, GeoBuilder, PipeNode, PipeOpts, Section, pipeRings, v3 } from './geo';

/** Smooth value noise in 0..1 (bilinear over a hashed lattice). */
function vnoise(u: number, v: number): number {
  const iu = Math.floor(u);
  const iv = Math.floor(v);
  const fu = u - iu;
  const fv = v - iv;
  const su = fu * fu * (3 - 2 * fu);
  const sv = fv * fv * (3 - 2 * fv);
  const a = hash3(iu, iv, 1.7);
  const b = hash3(iu + 1, iv, 1.7);
  const c = hash3(iu, iv + 1, 1.7);
  const d = hash3(iu + 1, iv + 1, 1.7);
  return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
}

/**
 * Livery painter. A pattern is a set of paint breaks on the frame tubes:
 *  - 'stripes' and 'racing' slice every tube with the same family of slanted planes, so a band
 *    that crosses the down tube lines up with the one on the top tube: the frame reads as one
 *    graphic, with crisp diagonal edges that cost one ring each;
 *  - 'splatter' and 'camo' divide tubes into short lengths and colour each facet on its own.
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
  private step: number;
  private fleckScale: number;

  constructor(livery: LiveryConfig, hero: boolean) {
    this.primary = new THREE.Color(livery.primaryColor);
    this.accent = new THREE.Color(livery.accentColor);
    this.deep = this.primary.clone().multiplyScalar(0.32).lerp(new THREE.Color('#14181d'), 0.45);
    this.pattern = livery.pattern;
    this.step = hero ? 0.042 : 0.11;
    this.fleckScale = hero ? 1 : 0.45;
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

  private facetColor(): ColorFn {
    const { primary, accent, deep } = this;
    // Camo: three tones in broad, wandering patches.
    return (x, y, z) => {
      const side = x > 0 ? 5.3 : 0;
      const n = vnoise(z * 9 + side, y * 9 - side);
      const n2 = vnoise(z * 17 - 4.1 + side, y * 17 + 2.3);
      if (n > 0.6) return accent;
      if (n < 0.36 || (n < 0.46 && n2 > 0.6)) return deep;
      return primary;
    };
  }

  /**
   * Insert this livery's paint breaks into a tube's stations. Returns the new stations and one
   * colour per segment. `main` tubes (down tube, top tube) carry the bold graphics.
   */
  public split(nodes: PipeNode[], main: boolean): { nodes: PipeNode[]; colors: ColorArg[] } {
    const out: PipeNode[] = [];
    const colors: ColorArg[] = [];
    const plane = this.pattern === 'stripes' || this.pattern === 'racing';
    const facets = this.pattern === 'camo';
    const edges = plane ? this.bandEdges(main).map((t) => this.vLo + t * (this.vHi - this.vLo)) : [];
    const facetFn = facets ? this.facetColor() : null;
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
      } else if (facets) {
        const count = Math.max(1, Math.round(len / this.step));
        for (let k = 1; k < count; k++) ts.push({ t: k / count });
      }
      ts.sort((p, q) => p.t - q.t);
      out.push(a);
      let prev = a.p;
      for (const s of ts) {
        const p = a.p.clone().lerp(b.p, s.t);
        out.push({ p, w: a.w + (b.w - a.w) * s.t, h: a.h + (b.h - a.h) * s.t, cut: s.cut });
        colors.push(facetFn ?? this.bandColor(prev.clone().add(p).multiplyScalar(0.5).dot(this.m), main));
        prev = p;
      }
      colors.push(facetFn ?? this.bandColor(prev.clone().add(b.p).multiplyScalar(0.5).dot(this.m), main));
    }
    out.push(nodes[nodes.length - 1]);
    return { nodes: out, colors };
  }

  /** A painted frame tube. */
  public pipe(builder: GeoBuilder, nodes: PipeNode[], sec: Section, main = false, opts: PipeOpts = {}): void {
    if (this.pattern === 'splatter') {
      builder.pipe(nodes, sec, this.primary, opts);
      this.scatter(builder, pipeRings(nodes, sec, opts.hint), main);
      return;
    }
    const s = this.split(nodes, main);
    builder.pipe(s.nodes, sec, s.colors, opts);
  }

  /**
   * Splatter: flecks and runs of thrown paint, each a small diamond lying on a tube facet. Costs
   * two triangles a fleck instead of cutting every tube into short lengths.
   */
  private scatter(builder: GeoBuilder, rings: THREE.Vector3[][], main: boolean): void {
    if (rings.length < 2) return;
    const first = rings[0][0];
    let seed = (Math.floor(hash3(first.x * 31 + 1.3, first.y * 17, first.z * 13) * 1e6) | 1) >>> 0;
    const rnd = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const density = (main ? 520 : 380) * this.fleckScale; // flecks per square metre of tube
    const n = rings[0].length;
    const eu = new THREE.Vector3();
    const ev = new THREE.Vector3();
    const nrm = new THREE.Vector3();
    const mid = new THREE.Vector3();
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      mid.set(0, 0, 0);
      for (const q of r0) mid.add(q);
      for (const q of r1) mid.add(q);
      mid.multiplyScalar(1 / (n * 2));
      for (let k = 0; k < n; k++) {
        const a = r0[k];
        const b = r0[(k + 1) % n];
        const d = r1[k];
        const c = r1[(k + 1) % n];
        eu.subVectors(d, a);
        ev.subVectors(b, a);
        const len = eu.length();
        const wid = ev.length();
        if (wid < 0.007 || len < 0.02) continue;
        eu.multiplyScalar(1 / len);
        ev.multiplyScalar(1 / wid);
        // Narrow facets (round steel tubes) get more, bolder flecks so the pattern still reads.
        const want = len * wid * density * Math.min(2.6, Math.max(1, 0.024 / wid));
        const count = Math.floor(want) + (rnd() < want - Math.floor(want) ? 1 : 0);
        for (let j = 0; j < count; j++) {
          const pale = rnd() < 0.18;
          const hw = wid * (pale ? 0.12 + rnd() * 0.12 : 0.2 + rnd() * 0.24);
          const run = rnd() < 0.3;
          const hl = Math.min(len * 0.42, hw * (run ? 2.4 + rnd() * 3.4 : 1 + rnd() * 0.7));
          const u = hl / len + rnd() * (1 - (2 * hl) / len);
          const v = (hw / wid) * 1.05 + rnd() * (1 - (2.1 * hw) / wid);
          // Bilinear point on the facet.
          const p = a.clone().lerp(b, v).lerp(d.clone().lerp(c, v), u);
          nrm.crossVectors(eu, ev);
          if (nrm.dot(p.clone().sub(mid)) < 0) nrm.multiplyScalar(-1);
          p.addScaledVector(nrm, 0.0007);
          const skew = (rnd() - 0.5) * hw * 0.9;
          const t0 = p.clone().addScaledVector(eu, -hl).addScaledVector(ev, skew);
          const t1 = p.clone().addScaledVector(eu, hl * (0.7 + rnd() * 0.5)).addScaledVector(ev, -skew);
          const s0 = p.clone().addScaledVector(ev, -hw).addScaledVector(eu, (rnd() - 0.5) * hl * 0.5);
          const s1 = p.clone().addScaledVector(ev, hw).addScaledVector(eu, (rnd() - 0.5) * hl * 0.5);
          builder.quad(t0, s0, t1, s1, pale ? this.white : this.accent, mid);
        }
      }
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
