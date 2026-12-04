/**
 * The small course map on the ride HUD: the whole trail, the part already ridden, the jumps, drops
 * and checkpoints, and a marker for the rider (plus the ghost, a rival, or the other riders in a
 * race).
 *
 * The trail is turned so that riding forward runs up the map (or left to right when the box is
 * wide), which keeps the rider's left on the map's left: a left-hand bend bends left.
 *
 * `fitTrail` is pure (no DOM) so the projection can be tested in Node.
 */
import type { Trail } from '../world/Trail';

/** Another rider on the map: a ground position, or a distance down the trail. */
export type MapDot = { color: string; ring?: boolean } & ({ x: number; z: number } | { s: number });

export interface MapFit {
  /** True when forward runs left to right (wide box) instead of bottom to top. */
  wide: boolean;
  /** Pixels per metre. */
  scale: number;
  /** Size of the drawn area including padding: the box shrinks to this. */
  w: number;
  h: number;
  /** World (x, z) to map pixels. */
  px(x: number, z: number): number;
  py(x: number, z: number): number;
  /** Map angle (radians, canvas convention) of a world heading `yaw` (0 = +z, as in the physics). */
  angle(yaw: number): number;
}

/** Largest scale used: a very short trail is not blown up to fill the box. */
const MAX_SCALE = 1.1;

/**
 * Fit the trail from its start to `endS` (the finish) into a box of at most `maxW` x `maxH` pixels
 * with `pad` pixels around it. The returned size is the box shrunk to the trail's own shape.
 */
export function fitTrail(trail: Trail, endS: number, maxW: number, maxH: number, pad: number): MapFit {
  const wide = maxW > maxH * 1.2;
  // Map axes before scaling: u runs right, v runs down.
  const U = wide ? (_x: number, z: number): number => z : (x: number): number => -x;
  const V = wide ? (x: number): number => -x : (_x: number, z: number): number => -z;
  let u0 = Infinity;
  let u1 = -Infinity;
  let v0 = Infinity;
  let v1 = -Infinity;
  for (const p of trail.pts) {
    if (p.s > endS + 4) break;
    const u = U(p.x, p.z);
    const v = V(p.x, p.z);
    if (u < u0) u0 = u;
    if (u > u1) u1 = u;
    if (v < v0) v0 = v;
    if (v > v1) v1 = v;
  }
  if (!Number.isFinite(u0)) u0 = u1 = v0 = v1 = 0;
  const innerW = Math.max(8, maxW - pad * 2);
  const innerH = Math.max(8, maxH - pad * 2);
  const scale = Math.min(MAX_SCALE, innerW / Math.max(1, u1 - u0), innerH / Math.max(1, v1 - v0));
  // Never thinner than a marker needs, never larger than the box it was given.
  const w = Math.min(maxW, Math.max(pad * 2 + 22, Math.ceil((u1 - u0) * scale) + pad * 2));
  const h = Math.min(maxH, Math.max(pad * 2 + 22, Math.ceil((v1 - v0) * scale) + pad * 2));
  const ox = (w - (u1 - u0) * scale) / 2 - u0 * scale;
  const oy = (h - (v1 - v0) * scale) / 2 - v0 * scale;
  return {
    wide,
    scale,
    w,
    h,
    px: (x, z) => ox + U(x, z) * scale,
    py: (x, z) => oy + V(x, z) * scale,
    // Forward is (sin yaw, cos yaw) in (x, z).
    angle: (yaw) => (wide ? Math.atan2(-Math.sin(yaw), Math.cos(yaw)) : Math.atan2(-Math.cos(yaw), -Math.sin(yaw))),
  };
}

interface Layout {
  trail: Trail;
  key: string;
  fit: MapFit;
  finishS: number;
  /** The centreline in map pixels, one point every `step` metres from the start to the finish. */
  line: Float32Array;
  step: number;
  /** Jumps and drops: thicker beads on the line. */
  beads: Float32Array[];
  /** Checkpoint and finish bars across the trail: x0, y0, x1, y1. */
  bars: { x0: number; y0: number; x1: number; y1: number; finish: boolean }[];
}

const JUMP_KINDS = new Set(['table', 'double', 'ledge', 'mound']);
const PAD = 9;
const HALO = 'rgba(8, 12, 18, 0.62)';

export class MiniMap {
  private canvas: HTMLCanvasElement | null = null;
  private box: HTMLElement | null = null;
  private host: HTMLElement | null = null;
  private layout: Layout | null = null;
  private maxW = 0;
  private maxH = 0;
  private drawnKey = '';
  private accent = '#a3e635';

  constructor() {
    if (typeof window !== 'undefined') {
      // The box size comes from CSS and depends on the screen: measure again after a resize or a turn.
      window.addEventListener('resize', () => this.remeasure());
    }
  }

  /** Markup for the HUD shell. */
  public html(): string {
    return `<div class="h2-map" id="h2-map" aria-hidden="true"><canvas id="h2-mapc"></canvas></div>`;
  }

  /** Call after the HUD shell is (re)built. `host` gets `--mm-used-h`, the height the map takes. */
  public bind(root: HTMLElement, host: HTMLElement, accent: string): void {
    this.box = root.querySelector<HTMLElement>('#h2-map');
    this.canvas = root.querySelector<HTMLCanvasElement>('#h2-mapc');
    this.host = host;
    this.accent = accent;
    this.layout = null;
    this.drawnKey = '';
    this.maxW = 0;
  }

  private remeasure(): void {
    if (this.box) {
      this.box.style.width = '';
      this.box.style.height = '';
    }
    this.layout = null;
    this.maxW = 0;
    this.drawnKey = '';
  }

  private build(trail: Trail, finishS: number): Layout | null {
    const box = this.box;
    if (!box) return null;
    if (!this.maxW) {
      // The CSS size is the largest box allowed here; the map shrinks inside it.
      box.style.width = '';
      box.style.height = '';
      this.maxW = box.clientWidth;
      this.maxH = box.clientHeight;
    }
    if (this.maxW < 30 || this.maxH < 30) return null; // hidden by CSS on this screen
    const fit = fitTrail(trail, finishS, this.maxW, this.maxH, PAD);
    const step = Math.max(1, Math.min(4, 1.2 / fit.scale));
    const n = Math.max(2, Math.ceil(finishS / step) + 1);
    const line = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const q = trail.poseAt(Math.min(finishS, i * step));
      line[i * 2] = fit.px(q.x, q.z);
      line[i * 2 + 1] = fit.py(q.x, q.z);
    }
    const span = (s0: number, s1: number): Float32Array => {
      const m = Math.max(2, Math.ceil((s1 - s0) / 2) + 1);
      const a = new Float32Array(m * 2);
      for (let i = 0; i < m; i++) {
        const q = trail.poseAt(s0 + ((s1 - s0) * i) / (m - 1));
        a[i * 2] = fit.px(q.x, q.z);
        a[i * 2 + 1] = fit.py(q.x, q.z);
      }
      return a;
    };
    const beads: Float32Array[] = [];
    for (const f of trail.feats) {
      if (!JUMP_KINDS.has(f.kind) || f.s0 > finishS) continue;
      beads.push(span(f.s0, Math.min(finishS, f.s0 + f.len)));
    }
    for (const m of trail.markers) {
      if (m.kind !== 'kicker' || m.s > finishS) continue;
      const len = m.data.len ?? 6;
      beads.push(span(Math.max(0, m.s - len / 2), Math.min(finishS, m.s + len / 2)));
    }
    const bars: Layout['bars'] = [];
    const bar = (s: number, half: number, finish: boolean): void => {
      const q = trail.poseAt(s);
      // (rx, rz) is the trail's sideways unit vector; in pixels it has length `scale`.
      const x = fit.px(q.x, q.z);
      const y = fit.py(q.x, q.z);
      const dx = fit.px(q.x + q.rx, q.z + q.rz) - x;
      const dy = fit.py(q.x + q.rx, q.z + q.rz) - y;
      const k = half / Math.max(1e-6, Math.hypot(dx, dy));
      bars.push({ x0: x - dx * k, y0: y - dy * k, x1: x + dx * k, y1: y + dy * k, finish });
    };
    for (const m of trail.markers) if (m.kind === 'checkpoint' && m.s < finishS - 1) bar(m.s, 4, false);
    bar(finishS, 5.5, true);

    box.style.width = `${fit.w}px`;
    box.style.height = `${fit.h}px`;
    this.host?.style.setProperty('--mm-used-h', `${fit.h}px`);
    const c = this.canvas;
    if (c) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(fit.w * dpr);
      c.height = Math.round(fit.h * dpr);
      c.style.width = `${fit.w}px`;
      c.style.height = `${fit.h}px`;
    }
    return { trail, key: `${trail.signature()}:${finishS}`, fit, finishS, line, step, beads, bars };
  }

  /**
   * Draw the map for this frame. `s` is the rider's distance down the trail (negative when off it),
   * `x`/`z`/`yaw` the rider's position and heading.
   */
  public update(trail: Trail, finishS: number, rider: { x: number; z: number; yaw: number; s: number }, dots: MapDot[]): void {
    const c = this.canvas;
    if (!c || !c.isConnected) return;
    if (!this.layout || this.layout.trail !== trail || this.layout.finishS !== finishS) {
      this.layout = this.build(trail, finishS);
      this.drawnKey = '';
    }
    const L = this.layout;
    if (!L) return;
    const fit = L.fit;
    const clampX = (v: number): number => Math.max(4, Math.min(fit.w - 4, v));
    const clampY = (v: number): number => Math.max(4, Math.min(fit.h - 4, v));
    const rx = clampX(fit.px(rider.x, rider.z));
    const ry = clampY(fit.py(rider.x, rider.z));
    const ang = fit.angle(rider.yaw);
    const done = Math.max(0, Math.min(L.finishS, rider.s));
    const pts: number[] = [];
    for (const d of dots) {
      let x: number;
      let z: number;
      if ('s' in d) {
        const q = trail.poseAt(Math.max(0, Math.min(L.finishS, d.s)));
        x = q.x;
        z = q.z;
      } else {
        x = d.x;
        z = d.z;
      }
      pts.push(clampX(fit.px(x, z)), clampY(fit.py(x, z)));
    }
    // Half-pixel positions and a coarse heading: nothing is redrawn while the picture is the same.
    const key = `${Math.round(rx * 2)},${Math.round(ry * 2)},${Math.round(ang * 12)},${Math.round(done / L.step)}|${pts.map((v) => Math.round(v * 2)).join(',')}|${dots.map((d) => d.color).join(',')}`;
    if (key === this.drawnKey) return;
    this.drawnKey = key;

    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = c.width / fit.w;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, fit.w, fit.h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const path = (a: Float32Array, count = a.length / 2): void => {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      for (let i = 1; i < count; i++) ctx.lineTo(a[i * 2], a[i * 2 + 1]);
    };
    // The whole trail: dark edge, then the pale line still to ride.
    path(L.line);
    ctx.strokeStyle = HALO;
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Ridden so far.
    const nDone = Math.min(L.line.length / 2, Math.floor(done / L.step) + 1);
    if (nDone >= 2) {
      path(L.line, nDone);
      ctx.strokeStyle = this.accent;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    // Jumps and drops.
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4.6;
    for (const b of L.beads) {
      path(b);
      ctx.stroke();
    }
    // Checkpoints and the finish.
    for (const b of L.bars) {
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(b.x1, b.y1);
      ctx.strokeStyle = HALO;
      ctx.lineWidth = b.finish ? 5.5 : 4;
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = b.finish ? 3 : 1.6;
      ctx.stroke();
    }
    // Ghost, rival, other riders.
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      ctx.beginPath();
      ctx.arc(pts[i * 2], pts[i * 2 + 1], d.ring ? 2.6 : 3.1, 0, Math.PI * 2);
      if (d.ring) {
        ctx.strokeStyle = HALO;
        ctx.lineWidth = 3.4;
        ctx.stroke();
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        ctx.fillStyle = d.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(8, 12, 18, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    // The rider: an arrow along the heading.
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4.6, 4.6);
    ctx.lineTo(-2.2, 0);
    ctx.lineTo(-4.6, -4.6);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(8, 12, 18, 0.9)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();
  }
}
