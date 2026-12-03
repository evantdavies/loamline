/** Top-down map and elevation profile of a trail, drawn on a 2D canvas. */
import type { Trail } from '../world/Trail';

export interface MapMarks {
  /** Highlight this span of distance (selected piece). */
  highlight?: { s0: number; s1: number } | null;
  /** Places where the trail runs into itself. */
  clashes?: { s: number; other: number }[];
  accent?: string;
  /** Draw the elevation profile under the map, in this fraction of the height (0 = none). */
  profile?: number;
}

const FEATURE_COLOR: Record<string, string> = {
  table: '#f6c343',
  double: '#ff7a45',
  ledge: '#ff5a4a',
  rollers: '#38bdf8',
  rocks: '#cbd5e1',
  roots: '#a3866a',
  mud: '#8b5e34',
  log: '#d4a373',
  mound: '#f6c343',
};

/** Fit the canvas backing store to its CSS size (crisp on high-DPI screens). Returns the CSS size. */
function fitCanvas(c: HTMLCanvasElement): { w: number; h: number; ctx: CanvasRenderingContext2D } | null {
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const w = Math.max(10, c.clientWidth || Number(c.getAttribute('width')) || 300);
  const h = Math.max(10, c.clientHeight || Number(c.getAttribute('height')) || 150);
  const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { w, h, ctx };
}

/** Centreline height plus sculpted features (jumps, rollers) on the centre of the trail. */
function profileHeight(trail: Trail, i: number): number {
  const p = trail.pts[i];
  let h = p.y;
  for (const fi of p.feats) {
    const f = trail.feats[fi];
    const d = p.s - f.s0;
    if (d >= 0 && d <= f.len) h += f.height(d, 0, p.x, p.z);
  }
  return h;
}

export function drawTrailMap(canvas: HTMLCanvasElement, trail: Trail, marks: MapMarks = {}): void {
  const fit = fitCanvas(canvas);
  if (!fit) return;
  const { w, h, ctx } = fit;
  const pts = trail.pts;
  if (pts.length < 2) return;
  const profH = marks.profile ? Math.round(h * marks.profile) : 0;
  const mapH = h - profH;
  const pad = 12;

  // The trail runs down +z. On a tall area draw it top to bottom (x across, mirrored so the
  // rider's left is screen left); on a wide area turn it so downhill runs left to right.
  let ax0 = Infinity;
  let ax1 = -Infinity;
  let az0 = Infinity;
  let az1 = -Infinity;
  for (const p of pts) {
    ax0 = Math.min(ax0, -p.x);
    ax1 = Math.max(ax1, -p.x);
    az0 = Math.min(az0, p.z);
    az1 = Math.max(az1, p.z);
  }
  const wide = (w - pad * 2) / Math.max(1, mapH - pad * 2) > 1.15 && az1 - az0 > ax1 - ax0;
  const [minX, maxX, minZ, maxZ] = wide ? [az0, az1, ax0, ax1] : [ax0, ax1, az0, az1];
  const scale = Math.min((w - pad * 2) / Math.max(1, maxX - minX), (mapH - pad * 2) / Math.max(1, maxZ - minZ));
  const ox = (w - (maxX - minX) * scale) / 2;
  const oy = (mapH - (maxZ - minZ) * scale) / 2;
  // X / Y take world (x, z).
  const X = (x: number, z?: number): number => ox + ((wide ? (z ?? 0) : -x) - minX) * scale;
  const Y = (z: number, x?: number): number => oy + ((wide ? -(x ?? 0) : z) - minZ) * scale;

  const finish = trail.markers.find((m) => m.kind === 'finish');
  const finishS = finish ? finish.s : trail.length;

  // Base line.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(245,244,240,0.16)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(X(p.x, p.z), Y(p.z, p.x)) : ctx.moveTo(X(p.x, p.z), Y(p.z, p.x))));
  ctx.stroke();
  ctx.strokeStyle = marks.accent ?? '#f5f4f0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let started = false;
  for (const p of pts) {
    if (p.s > finishS) break;
    if (started) ctx.lineTo(X(p.x, p.z), Y(p.z, p.x));
    else ctx.moveTo(X(p.x, p.z), Y(p.z, p.x));
    started = true;
  }
  ctx.stroke();

  // Features.
  ctx.lineWidth = 4.5;
  for (const f of trail.feats) {
    ctx.strokeStyle = FEATURE_COLOR[f.kind] ?? '#fff';
    ctx.beginPath();
    let first = true;
    for (let s = f.s0; s <= f.s0 + f.len; s += 1) {
      const q = trail.poseAt(s);
      if (first) ctx.moveTo(X(q.x, q.z), Y(q.z, q.x));
      else ctx.lineTo(X(q.x, q.z), Y(q.z, q.x));
      first = false;
    }
    ctx.stroke();
  }
  for (const m of trail.markers) {
    if (m.kind !== 'bridge' && m.kind !== 'kicker') continue;
    const len = m.data.len ?? 6;
    ctx.strokeStyle = '#d4a373';
    ctx.beginPath();
    for (let s = m.s - len / 2, first = true; s <= m.s + len / 2; s += 1, first = false) {
      const q = trail.poseAt(s);
      if (first) ctx.moveTo(X(q.x, q.z), Y(q.z, q.x));
      else ctx.lineTo(X(q.x, q.z), Y(q.z, q.x));
    }
    ctx.stroke();
  }

  // Selected piece.
  if (marks.highlight && marks.highlight.s1 > marks.highlight.s0) {
    ctx.strokeStyle = 'rgba(163,230,53,0.95)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let s = marks.highlight.s0, first = true; s <= marks.highlight.s1; s += 1, first = false) {
      const q = trail.poseAt(s);
      if (first) ctx.moveTo(X(q.x, q.z), Y(q.z, q.x));
      else ctx.lineTo(X(q.x, q.z), Y(q.z, q.x));
    }
    ctx.stroke();
  }

  // Checkpoints, start, finish.
  const dot = (s: number, r: number, fill: string): void => {
    const q = trail.poseAt(s);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(X(q.x, q.z), Y(q.z, q.x), r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const m of trail.markers) if (m.kind === 'checkpoint') dot(m.s, 3.5, '#38bdf8');
  dot(6, 4.5, '#a3e635');
  dot(finishS, 5, '#f5f4f0');

  for (const c of marks.clashes ?? []) {
    for (const s of [c.s, c.other]) {
      const q = trail.poseAt(s);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(X(q.x, q.z), Y(q.z, q.x), 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (!profH) return;
  // Elevation profile.
  const top = mapH + 6;
  const ph = profH - 10;
  let minY = Infinity;
  let maxY = -Infinity;
  const hs: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const y = profileHeight(trail, i);
    hs.push(y);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const PX = (s: number): number => pad + (s / Math.max(1, trail.length)) * (w - pad * 2);
  // Vertical scale exaggerated, but never so much that a gentle trail looks like a cliff.
  const vs = Math.min(ph / Math.max(1, maxY - minY), ((w - pad * 2) / Math.max(1, trail.length)) * 6);
  const PY = (y: number): number => top + ph - (y - minY) * vs - (ph - (maxY - minY) * vs) / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  ctx.moveTo(PX(0), top + ph);
  hs.forEach((y, i) => ctx.lineTo(PX(pts[i].s), PY(y)));
  ctx.lineTo(PX(trail.length), top + ph);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,244,240,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  hs.forEach((y, i) => (i ? ctx.lineTo(PX(pts[i].s), PY(y)) : ctx.moveTo(PX(pts[i].s), PY(y))));
  ctx.stroke();
  if (marks.highlight && marks.highlight.s1 > marks.highlight.s0) {
    ctx.fillStyle = 'rgba(163,230,53,0.18)';
    ctx.fillRect(PX(marks.highlight.s0), top, Math.max(2, PX(marks.highlight.s1) - PX(marks.highlight.s0)), ph);
  }
}
