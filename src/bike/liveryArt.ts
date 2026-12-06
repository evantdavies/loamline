import * as THREE from 'three';
import { LiveryPattern } from '../types';
import { RiderKit } from './riderKit';
import { FRAME_DRIVE, FRAME_OTHER, FrameMap, WRAP, WRAP_LO, WRAP_SPAN, WrapRegion } from './liverySheet';

/**
 * The drawings on a livery sheet. Each of the five patterns is one idea carried across the frame
 * and the kit:
 *   solid     factory finish: one colour, lettering and a few fine bands
 *   stripes   speed bars: a group of leaning bars that thin out, chevrons on the kit
 *   splatter  thrown paint: splats with flung droplets, thick at the ends and thinning between
 *   camo      large soft-cornered shapes in three tones
 *   racing    two-tone: the front of the bike and the top of the kit dipped in the accent colour
 * Shapes are big and few so they still read on a rider fifty metres away.
 */

type C2 = CanvasRenderingContext2D;
type Pt = [number, number];

export interface FramePalette {
  primary: THREE.Color;
  accent: THREE.Color;
  /** Darkened primary, the third camo tone. */
  deep: THREE.Color;
  white: THREE.Color;
  /** Lettering on the primary colour (always readable on it). */
  decal: THREE.Color;
  /** Lettering on the accent colour. */
  onAccent: THREE.Color;
}

function css(c: THREE.Color): string {
  return `#${c.getHexString()}`;
}

function mix(a: THREE.Color, b: THREE.Color, t: number): string {
  return css(a.clone().lerp(b, t));
}

/** Repeatable random numbers: the same paint job every time it is drawn. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function poly(c: C2, pts: Pt[], color: string): void {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

/** Closed smooth curve through points (corners rounded off through the edge midpoints). */
function smoothPath(c: C2, pts: Pt[]): void {
  const n = pts.length;
  const mid = (i: number): Pt => {
    const a = pts[i % n];
    const b = pts[(i + 1) % n];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  const m0 = mid(n - 1);
  c.beginPath();
  c.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(i);
    c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  c.closePath();
}

/** An organic patch: `lobes` bumps round a centre, stretched along `rot`. */
function blob(c: C2, x: number, y: number, r: number, rnd: () => number, lobes: number, stretch: number, rot: number, color: string, rough = 0.42): void {
  const pts: Pt[] = [];
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const spin = rnd() * 6.283;
  for (let k = 0; k < lobes; k++) {
    const a = spin + (k / lobes) * 6.283;
    const rad = r * (1 - rough + rnd() * rough * 2);
    const px = Math.cos(a) * rad * stretch;
    const py = Math.sin(a) * rad;
    pts.push([x + px * cr - py * sr, y + px * sr + py * cr]);
  }
  smoothPath(c, pts);
  c.fillStyle = color;
  c.fill();
}

/**
 * A paint hit: a ragged body with arms, and droplets flung off to one side that shrink with
 * distance. Nothing is drawn finer than `min` (the smallest dot that survives the sheet's grain).
 */
function splat(c: C2, x: number, y: number, r: number, rnd: () => number, color: string, min: number): void {
  const n = 9;
  const pts: Pt[] = [];
  const spin = rnd() * 6.283;
  for (let k = 0; k < n; k++) {
    const a = spin + (k / n) * 6.283 + (rnd() - 0.5) * 0.25;
    const rad = r * (k % 2 === 0 ? 1.0 + rnd() * 0.7 : 0.48 + rnd() * 0.2);
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  smoothPath(c, pts);
  c.fillStyle = color;
  c.fill();
  const dir = rnd() * 6.283;
  const drops = 4 + Math.floor(rnd() * 4);
  for (let k = 0; k < drops; k++) {
    const dist = r * (1.7 + rnd() * 2.8);
    const a = dir + (rnd() - 0.5) * 1.5;
    const dr = Math.max(min, r * (0.34 - 0.07 * (dist / r - 1.7)) * (0.6 + rnd() * 0.6));
    c.beginPath();
    c.ellipse(x + Math.cos(a) * dist, y + Math.sin(a) * dist, dr * 1.35, dr * 0.85, a, 0, 6.283);
    c.fill();
  }
}

// ---- Lettering: the wordmark is drawn from strokes, so it needs no font ----------------------
/** Strokes per letter in a unit cap-height box (y up), and the letter's width. */
const GLYPH: Record<string, { w: number; strokes: Pt[][]; closed?: boolean }> = {
  L: { w: 0.52, strokes: [[[0, 1], [0, 0], [0.52, 0]]] },
  O: { w: 0.74, strokes: [[[0.2, 0], [0.54, 0], [0.74, 0.2], [0.74, 0.8], [0.54, 1], [0.2, 1], [0, 0.8], [0, 0.2]]], closed: true },
  A: { w: 0.8, strokes: [[[0, 0], [0.27, 1], [0.53, 1], [0.8, 0]], [[0.14, 0.34], [0.66, 0.34]]] },
  M: { w: 0.94, strokes: [[[0, 0], [0, 1], [0.47, 0.3], [0.94, 1], [0.94, 0]]] },
  I: { w: 0, strokes: [[[0, 0], [0, 1]]] },
  N: { w: 0.72, strokes: [[[0, 0], [0, 1], [0.72, 0], [0.72, 1]]] },
  E: { w: 0.54, strokes: [[[0.54, 1], [0, 1], [0, 0], [0.54, 0]], [[0, 0.5], [0.44, 0.5]]] },
};
const WORD = 'LOAMLINE';
const STROKE = 0.2;
const TRACK = 0.38;
const SLANT = 0.2;

/** Width of the wordmark for a cap height of 1. */
export const WORD_WIDTH = WORD.split('').reduce((s, ch) => s + GLYPH[ch].w, 0) + TRACK * (WORD.length - 1) + STROKE + SLANT;

/**
 * The wordmark, centred on (x, y), reading along `angle`. `h` is the cap height. Works under any
 * transform: a mirrored context gives mirrored lettering, which is why each side of the frame has
 * its own drawing.
 */
function wordmark(c: C2, x: number, y: number, h: number, color: string, angle = 0): void {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(h, -h);
  c.transform(1, 0, SLANT, 1, 0, 0);
  c.translate(-(WORD_WIDTH - SLANT) / 2 + STROKE / 2, -0.5);
  c.strokeStyle = color;
  c.lineWidth = STROKE;
  c.lineJoin = 'miter';
  c.miterLimit = 3;
  c.lineCap = 'butt';
  let pen = 0;
  for (const ch of WORD) {
    const g = GLYPH[ch];
    for (const s of g.strokes) {
      c.beginPath();
      c.moveTo(pen + s[0][0], s[0][1]);
      for (let i = 1; i < s.length; i++) c.lineTo(pen + s[i][0], s[i][1]);
      if (g.closed) c.closePath();
      c.stroke();
    }
    pen += g.w + TRACK;
  }
  c.restore();
}

/** The house mark: three leaning bars, wide to narrow. `h` is its height; it is `h * 3.9` long. */
export const BARS_WIDTH = 3.9;
function bars(c: C2, x: number, y: number, h: number, color: string, angle = 0): void {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(h, -h);
  c.translate(-BARS_WIDTH / 2, -0.5);
  let pen = 0;
  for (const w of [1.5, 0.9, 0.45]) {
    poly(c, [[pen, 0], [pen + w, 0], [pen + w + 0.35, 1], [pen + 0.35, 1]], color);
    pen += w + 0.35;
  }
  c.restore();
}

// =====================================================================================
// Frame
// =====================================================================================
/** Lean of the frame's paint breaks, as a side-view direction [z, y] across them. */
const BREAK_Z = 0.97;
const BREAK_Y = -0.24;

/** 0 at the bottom bracket, 1 at the top of the head tube, measured across the paint breaks. */
export function breakCoord(f: FrameMap, z: number, y: number): number {
  const lo = f.bb[0] * BREAK_Z + f.bb[1] * BREAK_Y;
  const hi = f.headTop[0] * BREAK_Z + f.headTop[1] * BREAK_Y;
  return (z * BREAK_Z + y * BREAK_Y - lo) / (hi - lo);
}

/** Bars of the 'stripes' scheme as [from, to] break coordinates; the first group is the main one. */
export const STRIPE_BARS: Array<[number, number]> = [
  [0.52, 0.66],
  [0.7, 0.77],
  [0.81, 0.84],
  [-0.66, -0.56],
  [-0.51, -0.47],
];
/** 'racing': everything ahead of this is dipped in the accent colour, behind a pair of keylines. */
export const RACE_DIP = 0.64;
export const RACE_KEY: [number, number] = [0.585, 0.64];
export const RACE_PIN: [number, number] = [0.54, 0.562];

/** Paint colour of a small unprinted part (a boss, a tab) at a side-view point. */
export function frameColorAt(pal: FramePalette, pattern: LiveryPattern, f: FrameMap, z: number, y: number): THREE.Color {
  const t = breakCoord(f, z, y);
  if (pattern === 'stripes') {
    for (const [a, b] of STRIPE_BARS) if (t > a && t < b) return pal.accent;
  } else if (pattern === 'racing') {
    if (t >= RACE_DIP) return pal.accent;
    if (t > RACE_KEY[0]) return pal.white;
  }
  return pal.primary;
}

export function paintFrame(c: C2, pal: FramePalette, pattern: LiveryPattern, f: FrameMap, other: boolean, hero: boolean): void {
  const r = other ? FRAME_OTHER : FRAME_DRIVE;
  const W = r.w / f.scale;
  const H = r.h / f.scale;
  /** Chassis side view -> drawing (metres, y down; the far side's drawing is mirrored). */
  const P = (p: Pt): Pt => [other ? W - (p[0] - f.z0) : p[0] - f.z0, f.yTop - p[1]];
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const primary = css(pal.primary);
  const accent = css(pal.accent);
  const white = css(pal.white);
  const decal = css(pal.decal);
  const grain = (hero ? 1.6 : 3) / f.scale;

  c.save();
  c.beginPath();
  c.rect(r.x, r.y, r.w, r.h);
  c.clip();
  c.translate(r.x, r.y);
  c.scale(f.scale, f.scale);
  c.fillStyle = primary;
  c.fillRect(0, 0, W, H);

  // A band between two break coordinates, running right across the drawing.
  const lo = f.bb[0] * BREAK_Z + f.bb[1] * BREAK_Y;
  const hi = f.headTop[0] * BREAK_Z + f.headTop[1] * BREAK_Y;
  const reach = (hi - lo) / (BREAK_Z * BREAK_Z + BREAK_Y * BREAK_Y);
  const onBreak = (t: number, s: number): Pt => P([f.bb[0] + BREAK_Z * reach * t - BREAK_Y * s, f.bb[1] + BREAK_Y * reach * t + BREAK_Z * s]);
  const breakBand = (t0: number, t1: number, color: string): void => poly(c, [onBreak(t0, -2), onBreak(t1, -2), onBreak(t1, 2), onBreak(t0, 2)], color);
  // A band square across a tube, between two fractions of its length.
  const ring = (a: Pt, b: Pt, t0: number, t1: number, color: string, half = 0.06): void => {
    const pa = P(a);
    const pb = P(b);
    const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    const nx = (-(pb[1] - pa[1]) / len) * half;
    const ny = ((pb[0] - pa[0]) / len) * half;
    const q0 = lerp(pa, pb, t0);
    const q1 = lerp(pa, pb, t1);
    poly(c, [[q0[0] + nx, q0[1] + ny], [q1[0] + nx, q1[1] + ny], [q1[0] - nx, q1[1] - ny], [q0[0] - nx, q0[1] - ny]], color);
  };
  // Lettering along a tube, reading left to right whichever side this is.
  const along = (a: Pt, b: Pt): number => {
    const pa = P(a);
    const pb = P(b);
    const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
    return other ? ang + Math.PI : ang;
  };
  const dtLen = Math.hypot(f.dtB[0] - f.dtA[0], f.dtB[1] - f.dtA[1]);
  const dtWord = (at: number, color: string, size = 1): void => {
    const h = Math.min(f.dtHalf * 1.08, (dtLen * 0.46) / WORD_WIDTH) * size;
    const p = P(lerp(f.dtA, f.dtB, at));
    wordmark(c, p[0], p[1], h, color, along(f.dtA, f.dtB));
  };
  const ttMark = (at: number, color: string): void => {
    const p = P(lerp(f.ttA, f.ttB, at));
    bars(c, p[0], p[1], f.ttHalf * 0.9, color, along(f.ttA, f.ttB));
  };
  const axle = P(f.axle);
  const disc = (p: Pt, rad: number, color: string): void => {
    c.beginPath();
    c.arc(p[0], p[1], rad, 0, 6.283);
    c.fillStyle = color;
    c.fill();
  };

  if (pattern === 'solid') {
    // Factory finish: the name on the down tube, the mark on the top tube, a pair of fine bands
    // round the seat tube and the stay ends dipped.
    disc(axle, 0.105, accent);
    ring(f.stA, f.stB, 0.74, 0.8, accent);
    ring(f.stA, f.stB, 0.825, 0.84, accent);
    dtWord(0.5, decal);
    ttMark(0.74, decal);
  } else if (pattern === 'stripes') {
    for (const [a, b] of STRIPE_BARS) breakBand(a, b, accent);
    breakBand(0.455, 0.475, css(pal.onAccent));
    dtWord(0.27, decal, 0.82);
    ttMark(0.2, decal);
  } else if (pattern === 'racing') {
    breakBand(RACE_DIP, 3, accent);
    breakBand(RACE_KEY[0], RACE_KEY[1], white);
    breakBand(RACE_PIN[0], RACE_PIN[1], accent);
    disc(axle, 0.085, accent);
    dtWord(0.3, decal, 0.86);
    ttMark(0.2, decal);
  } else if (pattern === 'splatter') {
    // Thrown paint: heavy toward the head tube and the rear axle, thinning toward the middle.
    const rnd = rng(0x51a7);
    // Two colours of paint: the accent, and white (or, under a pale accent, the dark tone).
    const hsl = { h: 0, s: 0, l: 0 };
    pal.accent.getHSL(hsl);
    const second = hsl.l > 0.8 ? css(pal.deep) : white;
    const tubes: Array<[Pt, Pt, number]> = [
      [f.dtA, f.dtB, 1],
      [f.ttA, f.ttB, 1],
      [f.stA, f.stB, 0.6],
      [f.bb, f.axle, 0.8],
      [f.axle, lerp(f.stA, f.stB, 0.8), 0.8],
    ];
    for (const [a, b, weight] of tubes) {
      const main = a === f.dtA;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const count = Math.round((len / 0.05) * weight);
      for (let i = 0; i < count; i++) {
        const t = rnd();
        // (The lettering on the down tube is left clear.)
        if (main && t > 0.24 && t < 0.7) continue;
        const [z, y] = lerp(a, b, t);
        // Density follows distance from the middle of the bike.
        const u = breakCoord(f, z, y);
        const edge = Math.min(1, Math.abs(u - 0.3) / 0.6);
        if (rnd() > 0.25 + edge * 0.75) continue;
        const p = P([z + (rnd() - 0.5) * 0.05, y + (rnd() - 0.5) * 0.05]);
        const size = 0.011 + rnd() * 0.018 * (0.5 + edge);
        splat(c, p[0], p[1], size, rnd, rnd() < 0.3 ? second : accent, grain);
      }
    }
    dtWord(0.46, decal, 0.9);
  } else {
    // Camo: three tones in big soft shapes, laid over the whole drawing so they flow from tube to tube.
    const rnd = rng(0xca30);
    const tones = [css(pal.deep), mix(pal.primary, pal.white, 0.22), accent];
    const step = 0.11;
    for (let gy = 0; gy < H + step; gy += step) {
      for (let gx = 0; gx < W + step; gx += step) {
        const pick = rnd();
        const tone = pick < 0.5 ? 0 : pick < 0.8 ? 1 : 2;
        const x = gx + (rnd() - 0.5) * step;
        const y = gy + (rnd() - 0.5) * step;
        // (Mirrored for the far side so both sides wear the same shapes.)
        const px = other ? W - x : x;
        const rad = (tone === 2 ? 0.03 : 0.052) + rnd() * 0.026;
        if (rnd() < (tone === 2 ? 0.45 : 0.2)) {
          rnd();
          rnd();
          continue;
        }
        const rot = (rnd() - 0.5) * 1.2;
        blob(c, px, y, rad, rnd, 7, 1.5 + rnd() * 0.7, other ? -rot : rot, tones[tone]);
      }
    }
    dtWord(0.5, decal, 0.9);
  }
  c.restore();
}

// =====================================================================================
// Kit
// =====================================================================================
interface Wrap {
  /** Metres across the surface for a direction in degrees, and down from the top for a height. */
  x: (deg: number) => number;
  y: (y: number) => number;
  girth: number;
  height: number;
}

/**
 * Draw on an unrolled surface in metres (x across as seen from outside, y down). The drawing is
 * repeated a full turn to each side, so anything crossing the seam continues over it.
 */
function onWrap(c: C2, r: WrapRegion, draw: (w: Wrap) => void): void {
  const height = r.y1 - r.y0;
  const total = (r.girth * WRAP_SPAN) / 360;
  const w: Wrap = {
    x: (deg) => ((WRAP_LO + WRAP_SPAN - deg) / 360) * r.girth,
    y: (y) => r.y1 - y,
    girth: r.girth,
    height,
  };
  c.save();
  c.beginPath();
  c.rect(r.x, r.y, r.w, r.h);
  c.clip();
  c.translate(r.x, r.y);
  c.scale(r.w / total, r.h / height);
  for (const turn of [-1, 0, 1]) {
    c.save();
    c.translate(turn * r.girth, 0);
    draw(w);
    c.restore();
  }
  c.restore();
}

/** Fill the surface between two heights, all the way round. */
function hoop(c: C2, w: Wrap, y0: number, y1: number, color: string): void {
  c.fillStyle = color;
  c.fillRect(w.x(360) - 0.001, w.y(y1), w.girth + 0.002, y1 - y0);
}

/** Fill a patch between two directions and two heights. */
function panel(c: C2, w: Wrap, d0: number, d1: number, y0: number, y1: number, color: string): void {
  c.fillStyle = color;
  c.fillRect(w.x(d1), w.y(y1), w.x(d0) - w.x(d1), y1 - y0);
}

/** Chevron bars pointing down at direction `deg`: [offset below the first bar's top edge, thickness]. */
function chevrons(c: C2, w: Wrap, deg: number, yTip: number, halfW: number, rise: number, list: Array<[number, number, string]>): void {
  const cx = w.x(deg);
  for (const [off, th, color] of list) {
    const y = w.y(yTip - off);
    poly(c, [[cx - halfW, y - rise], [cx, y], [cx + halfW, y - rise], [cx + halfW, y - rise + th], [cx, y + th], [cx - halfW, y - rise + th]], color);
  }
}

export function paintKit(c: C2, kit: RiderKit, pattern: LiveryPattern, hero: boolean): void {
  const jersey = css(kit.jersey);
  const shade = css(kit.jerseyShade);
  const side = css(kit.panel);
  const mark = css(kit.mark);
  const onDark = css(kit.markOnDark);
  const ink = css(kit.cuff);
  const trouser = css(kit.trouser);
  const racing = pattern === 'racing';
  const top = racing ? css(kit.top) : jersey;
  const onTop = racing ? css(kit.onTop) : mark;
  const grain = hero ? 0.0032 : 0.006;

  // ---- Jersey ---------------------------------------------------------------------------------
  onWrap(c, WRAP.torso, (w) => {
    hoop(c, w, -0.1, 0.62, jersey);
    if (pattern === 'solid') {
      hoop(c, w, 0.272, 0.318, mark);
      hoop(c, w, 0.25, 0.26, mark);
    } else if (pattern === 'stripes') {
      for (const deg of [90, 270]) {
        chevrons(c, w, deg, 0.2, 0.2, 0.13, [
          [0, 0.062, mark],
          [0.082, 0.03, mark],
          [0.128, 0.012, mark],
        ]);
      }
    } else if (racing) {
      // The top of the jersey is dipped: a yoke that drops to a point on the chest and the back.
      for (const deg of [90, 270]) {
        const cx = w.x(deg);
        const yTip = w.y(0.33);
        poly(c, [[cx - 0.27, 0], [cx - 0.27, yTip - 0.085], [cx, yTip], [cx + 0.27, yTip - 0.085], [cx + 0.27, 0]], top);
        chevrons(c, w, deg, 0.33, 0.27, 0.085, [
          [0.012, 0.016, css(kit.keyline)],
          [0.042, 0.007, top],
        ]);
      }
    } else if (pattern === 'splatter') {
      const rnd = rng(0x77a1);
      for (let i = 0; i < 46; i++) {
        const u = rnd();
        // Thick at the hem, gone by the chest.
        const y = -0.05 + 0.33 * u * u;
        const x = w.x(360) + rnd() * w.girth;
        const size = 0.012 + rnd() * 0.02 * (1.2 - u);
        splat(c, x, w.y(y), size, rnd, rnd() < 0.25 ? side : mark, grain);
      }
    } else if (pattern === 'camo') {
      const rnd = rng(0xc4a0);
      const tones = [side, shade, mark];
      for (let gy = -0.06; gy < 0.42; gy += 0.075) {
        for (let gx = 0; gx < w.girth; gx += 0.085) {
          const pick = rnd();
          const tone = pick < 0.5 ? 0 : pick < 0.84 ? 1 : 2;
          const x = w.x(360) + gx + (rnd() - 0.5) * 0.08;
          const y = gy + (rnd() - 0.5) * 0.07;
          const rad = (tone === 2 ? 0.024 : 0.04) + rnd() * 0.022;
          const rot = (rnd() - 0.5) * 1.2;
          const str = 1.4 + rnd() * 0.7;
          if (rnd() < (tone === 2 ? 0.5 : 0.25)) continue;
          blob(c, x, w.y(y), rad, rnd, 7, str, rot, tones[tone]);
        }
      }
    }
    // Side panels from the hem to under the arm, piped down both edges.
    for (const deg of [0, 180, 360]) {
      const cx = w.x(deg);
      const y0 = w.y(-0.1);
      const y1 = w.y(0.3);
      poly(c, [[cx - 0.046, y0], [cx + 0.046, y0], [cx + 0.02, y1], [cx - 0.02, y1]], side);
      for (const s of [-1, 1]) poly(c, [[cx + s * 0.046, y0], [cx + s * 0.053, y0], [cx + s * 0.027, y1], [cx + s * 0.02, y1]], mark);
    }
    hoop(c, w, -0.1, -0.028, shade);
    hoop(c, w, -0.028, -0.02, mark);
    // Collar.
    hoop(c, w, 0.562, 0.582, css(kit.collar));
    hoop(c, w, 0.582, 0.63, mark);
    // Lettering: the name across the chest and, larger, between the shoulders.
    wordmark(c, w.x(90), w.y(racing ? 0.4 : 0.385), 0.026, onTop);
    wordmark(c, w.x(270), w.y(racing ? 0.415 : 0.4), 0.032, onTop);
    bars(c, w.x(270), w.y(0.475), 0.02, onTop);
  });

  // ---- Sleeves --------------------------------------------------------------------------------
  onWrap(c, WRAP.upperArm, (w) => {
    hoop(c, w, -0.07, 0.33, jersey);
    if (racing) {
      hoop(c, w, -0.07, 0.11, top);
      hoop(c, w, 0.122, 0.138, css(kit.keyline));
      hoop(c, w, 0.164, 0.171, top);
    } else {
      hoop(c, w, 0.2, 0.238, mark);
      hoop(c, w, 0.25, 0.258, mark);
    }
  });
  for (const name of ['forearmL', 'forearmR'] as const) {
    onWrap(c, WRAP[name], (w) => {
      hoop(c, w, -0.06, 0.3, jersey);
      // Under-sleeve panel on the palm side.
      panel(c, w, 222, 318, 0.04, 0.186, side);
      // Cuff, then the glove's own cuff.
      hoop(c, w, 0.166, 0.186, mark);
      hoop(c, w, 0.186, 0.208, ink);
      hoop(c, w, 0.208, 0.3, css(kit.glove));
      hoop(c, w, 0.208, 0.214, css(kit.gloveBack));
      // No lettering here: the forearms fill the first-person view, so they stay plain.
    });
  }

  // ---- Shorts ---------------------------------------------------------------------------------
  onWrap(c, WRAP.pelvis, (w) => {
    hoop(c, w, -0.14, 0.11, trouser);
    panel(c, w, 208, 332, -0.062, 0.022, css(kit.trouserPanel));
    hoop(c, w, 0.045, 0.11, ink);
    hoop(c, w, 0.037, 0.045, onDark);
  });
  for (const name of ['thighL', 'thighR'] as const) {
    // The outside of the leg: 180 on the left leg, 0 on the right.
    const out = name === 'thighL' ? 180 : 0;
    onWrap(c, WRAP[name], (w) => {
      hoop(c, w, -0.11, 0.5, trouser);
      for (const d of [out, out + 360]) {
        const cx = w.x(d);
        c.fillStyle = css(kit.trouserPanel);
        c.fillRect(cx - 0.036, w.y(0.338), 0.072, 0.338 + 0.02);
        c.fillStyle = onDark;
        c.fillRect(cx - 0.036, w.y(0.338), 0.007, 0.338 + 0.02);
        c.fillRect(cx + 0.029, w.y(0.338), 0.007, 0.338 + 0.02);
        wordmark(c, cx, w.y(0.17), 0.024, onDark, name === 'thighL' ? Math.PI / 2 : -Math.PI / 2);
      }
      // Hem, the top of the knee sleeve and its strap.
      hoop(c, w, 0.338, 0.5, css(kit.knee));
      hoop(c, w, 0.322, 0.352, ink);
      hoop(c, w, 0.326, 0.334, onDark);
      hoop(c, w, 0.3865, 0.4095, ink);
    });
  }

  // ---- Knee sleeve and sock --------------------------------------------------------------------
  onWrap(c, WRAP.shin, (w) => {
    hoop(c, w, -0.08, 0.46, css(kit.knee));
    hoop(c, w, 0.0925, 0.1155, ink);
    hoop(c, w, 0.193, 0.46, css(kit.sock));
    hoop(c, w, 0.193, 0.214, css(kit.sockBand));
    hoop(c, w, 0.224, 0.231, css(kit.sockBand));
    for (const d of [0, 180, 360]) wordmark(c, w.x(d), w.y(0.31), 0.018, css(kit.sockBand), Math.PI / 2);
  });

  // ---- Helmet shell -----------------------------------------------------------------------------
  onWrap(c, WRAP.helmet, (w) => {
    hoop(c, w, -0.16, 0.17, css(kit.helmet));
    // The sweep: the accent wraps the jaw, then runs up and back in one line to the nape, with
    // a keyline of the second colour following its edge.
    const stripe = css(kit.helmetStripe);
    const sweep: Pt[] = [
      [-0.16, 162],
      [-0.118, 162],
      [-0.108, 150],
      [-0.096, 124],
      [-0.08, 106],
      [-0.06, 94],
      [-0.035, 80],
      [-0.008, 60],
      [0.018, 40],
      [0.04, 20],
      [0.054, 0],
    ];
    const sweepPath = (grow: number): void => {
      const edge: Pt[] = [];
      for (const [y, half] of sweep) edge.push([w.x(270 - half) - (half > 0 ? grow : 0), w.y(y + grow)]);
      for (let i = sweep.length - 1; i >= 0; i--) edge.push([w.x(270 + sweep[i][1]) + (sweep[i][1] > 0 ? grow : 0), w.y(sweep[i][0] + grow)]);
      c.beginPath();
      c.moveTo(edge[0][0], edge[0][1]);
      for (let i = 1; i < edge.length; i++) c.lineTo(edge[i][0], edge[i][1]);
      c.closePath();
    };
    sweepPath(0.024);
    c.fillStyle = css(kit.helmetSecond);
    c.fill();
    sweepPath(0.012);
    c.fillStyle = css(kit.helmet);
    c.fill();
    sweepPath(0);
    c.fillStyle = stripe;
    c.fill();
    if (pattern === 'stripes') {
      for (const deg of [0, 180, 360]) chevrons(c, w, deg, 0.066, 0.09, -0.05, [[0, 0.02, css(kit.helmetStripe)], [0.028, 0.009, css(kit.helmetStripe)]]);
    } else if (pattern === 'splatter') {
      const rnd = rng(0x4e11);
      for (let i = 0; i < 16; i++) splat(c, w.x(360) + rnd() * w.girth, w.y(0.05 + rnd() * 0.1), 0.008 + rnd() * 0.012, rnd, css(kit.helmetStripe), grain);
    } else if (pattern === 'camo') {
      const rnd = rng(0xc4a7);
      for (let i = 0; i < 26; i++) {
        const tone = rnd() < 0.7 ? css(kit.peakUnder) : css(kit.helmetStripe);
        blob(c, w.x(360) + rnd() * w.girth, w.y(0.04 + rnd() * 0.12), 0.022 + rnd() * 0.02, rnd, 7, 1.5, (rnd() - 0.5) * 1.2, tone);
      }
    }
    // The name on each side, above the goggle strap.
    for (const deg of [322, 218]) wordmark(c, w.x(deg), w.y(0.092), 0.015, stripe);
    // Vents: flush slots at the brow and the back of the crown.
    const vent = css(kit.vent);
    const slot = (deg: number, y: number, len: number, th: number, lean: number): void => {
      c.save();
      c.translate(w.x(deg), w.y(y));
      c.rotate(lean);
      c.beginPath();
      c.roundRect(-len / 2, -th / 2, len, th, th / 2);
      c.fillStyle = vent;
      c.fill();
      c.restore();
    };
    for (const s of [-1, 1]) {
      slot(90 + s * 14, 0.088, 0.03, 0.01, 0);
      slot(270 + s * 22, 0.1, 0.012, 0.036, s * -0.25);
    }
    // Eyeport: liner inside, rubber trim round it; rubber edge along the bottom of the shell.
    const trim = css(kit.helmetTrim);
    panel(c, w, 22, 158, -0.052, 0.058, trim);
    panel(c, w, 37, 143, -0.043, 0.045, css(kit.liner));
    hoop(c, w, -0.16, -0.12, trim);
  });
}
