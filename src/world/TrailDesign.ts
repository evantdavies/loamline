import { GRAVITY } from '../physics/BikePhysics';

/**
 * Trail design maths: jump geometry solved from a design speed, berm banking from radius and speed,
 * roller spacing from speed. Pure functions, no state, so the trail builder, the trailcheck tool
 * and the tests all use the same numbers.
 *
 * Conventions: x is horizontal distance, y is height, angles are measured from the horizontal,
 * grades are rise per metre (negative = downhill). A jump is designed around the speed of the bike
 * AT THE LIP: `v` is the middle of the sweet spot, `window` its width.
 */

const DEG = Math.PI / 180;
const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);

/** Polynomial smooth minimum: rounds the convex corner where two falling lines meet. */
export function smin(a: number, b: number, k: number): number {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export type JumpShape = 'table' | 'gap' | 'drop';

export interface JumpOpts {
  /** Design speed at the lip, m/s: the middle of the sweet spot. Take it from trailcheck, not by hand. */
  v: number;
  /** Width of the sweet spot in m/s of lip speed. Green 3.5-4, blue 3, black 1.5-2.5. Default 3.5. */
  window?: number;
  /** Lip angle above the horizontal, degrees. Default 24 (drops: -2). */
  lip?: number;
  /** Lip height above the ground under it, metres. A minimum: fast lips need a big radius, so they grow. */
  h?: number;
  /** Landing angle below the horizontal, degrees. Default: matched to the flight path at the design speed. */
  land?: number;
  /**
   * Step: how far the knuckle sits below (+) or above (-) the line of the trail through the lip, metres.
   * 0 is a plain table or gap, positive a step-down, negative a step-up. Drops: the height of the face.
   */
  step?: number;
  /** Grade of the trail the jump is built on (the grade arriving at it and leaving it). */
  grade?: number;
  /** Grade the run-out hands back to, if different from `grade`. */
  gradeOut?: number;
  /** Spare landing beyond where the fastest rider in the window touches down, metres. Default 1.5. */
  margin?: number;
  /**
   * How far below the line of the trail's grade the landing may finish, metres (default 0.4; a
   * step-down adds its step). More sink = a steeper landing from the same lip, and more speed out.
   */
  sink?: number;
}

export interface JumpGeom {
  shape: JumpShape;
  /** Design lip speed and the sweet-spot window, m/s. */
  v: number;
  vMin: number;
  vMax: number;
  /** Lip angle (degrees above horizontal) and its tangent. */
  lipDeg: number;
  /** Lip height above the ground line of the incoming grade, metres. */
  lipH: number;
  /**
   * Height of the lip above the lowest point of its transition, metres: what a builder calls the
   * lip height. Under 2.6 m for any lip up to 10 m/s, and above that while the lip angle stays
   * realistic for the speed (about 26 degrees at 12 m/s, 22 at 14 m/s).
   */
  faceH: number;
  /** Radius of the take-off transition, metres. */
  lipR: number;
  /** Horizontal distance from the start of the piece to the lip. */
  lipAt: number;
  /** Height of the lip top above the start of the piece. */
  lipY: number;
  /** Horizontal distance lip to knuckle: the deck of a table, the gap of a double. */
  gap: number;
  /** Height of the knuckle relative to the lip top (negative = lower). */
  knuckleY: number;
  /** Landing angle (degrees below horizontal) and horizontal length of its straight part. */
  landDeg: number;
  landLen: number;
  /** Radius and horizontal length of the run-out transition. */
  runR: number;
  runLen: number;
  /** Total horizontal length of the piece, and the height it loses start to end (negative). */
  len: number;
  fall: number;
  /** Local distances (from the start of the piece) of the knuckle and the end of the landing straight. */
  knuckleAt: number;
  landEndAt: number;
  /** Flight at the design speed: horizontal distance from the lip, time in the air, height above the lip at the top. */
  flight: number;
  airTime: number;
  apex: number;
  /** Equivalent fall height of the landing (speed into the surface, as a drop to flat) at vMin, v, vMax. */
  efh: [number, number, number];
  gradeIn: number;
  gradeOut: number;
  /** How far below the line of the incoming grade the piece ends, metres: height the rider is given for free. */
  sink: number;
  /** Centreline height relative to the start of the piece. `fill` 0..1 blends a gap toward a rollable table. */
  profile: (d: number, fill?: number) => number;
  /** Local distances where the profile has corners or tight curvature: the mesh puts rows here. */
  breaks: number[];
}

/** Height of a ballistic flight above the lip, x metres (horizontal) after leaving it at speed u. */
export function flightY(x: number, u: number, lipDeg: number): number {
  const a = lipDeg * DEG;
  const c = Math.cos(a);
  return x * Math.tan(a) - (GRAVITY * x * x) / (2 * u * u * c * c);
}

/**
 * Take-off radius for a lip ridden at speed v: about 1.35 g of extra load at the bottom. Tighter
 * than this and the suspension is still rebounding at the lip, which throws the bike off early and
 * flat instead of along the lip.
 */
export function lipRadius(v: number): number {
  return Math.max(4.5, (v * v) / (GRAVITY * 1.35));
}

/**
 * Solve a jump for a design lip speed. The slowest rider in the window just clears the knuckle, the
 * fastest touches down `margin` short of the end of the landing, and the landing angle follows the
 * flight path of the design speed so the bike meets it nearly parallel.
 */
export function designJump(shape: JumpShape, o: JumpOpts): JumpGeom {
  const G = GRAVITY;
  const v = Math.max(2.5, o.v);
  const win = o.window ?? 3.5;
  const vMin = Math.max(shape === 'drop' ? 1.6 : 2.2, v - win / 2);
  const vMax = v + win / 2;
  const gIn = o.grade ?? -0.08;
  const gOut = o.gradeOut ?? gIn;
  const margin = o.margin ?? 1.5;
  const step = o.step ?? 0;

  // ---- take-off ------------------------------------------------------------------------------
  const isDrop = shape === 'drop';
  const lipDeg = clamp(o.lip ?? (isDrop ? -2 : 24), isDrop ? -12 : 8, isDrop ? 6 : 40);
  const th = lipDeg * DEG;
  const tanT = Math.tan(th);
  const cosT = Math.cos(th);
  // The transition's slope eases from the incoming grade to the lip angle along a smoothstep, so its
  // curvature starts and ends at zero (tightest in the middle, where it equals 1 / lipR). A plain
  // circular arc drops the load from 2 g to 1 g in one step where it meets the lip, and the
  // suspension's rebound throws the bike off early. The last stretch is straight, so the bike
  // leaves at the lip angle rather than along the chord of a curve.
  const straight = isDrop ? 2.6 : 1.0;
  const dSlope = tanT - gIn;
  let lipR = 0;
  let arcLen = 0;
  if (dSlope > 1e-3) {
    lipR = isDrop ? 7 : lipRadius(v);
    arcLen = 1.5 * dSlope * lipR;
    // A taller lip than the radius alone gives is a longer, gentler transition.
    if (!isDrop && o.h !== undefined) arcLen = Math.max(arcLen, (2 * (o.h - straight * dSlope)) / dSlope);
    lipR = arcLen / (1.5 * dSlope);
  }
  const arcRise = gIn * arcLen + (dSlope * arcLen) / 2;
  const lipAt = arcLen + straight;
  const lipY = arcRise + straight * tanT;
  const lipH = lipY - gIn * lipAt;
  const up = (d: number): number => {
    if (d <= 0) return gIn * d;
    if (d < arcLen) {
      const u = d / arcLen;
      return gIn * d + dSlope * arcLen * (u * u * u - (u * u * u * u) / 2);
    }
    return arcRise + (d - arcLen) * tanT;
  };

  // ---- gap / deck: the slowest rider in the window just reaches the knuckle -------------------
  const A = (u: number): number => G / (2 * u * u * cosT * cosT);
  let gap: number;
  let knuckleY: number;
  if (isDrop) {
    // A drop has no knuckle to clear: the landing starts at the foot of the face.
    gap = 0.22;
    knuckleY = -Math.max(0.4, o.h ?? (step || 1.2));
  } else {
    // Knuckle on the line y = gIn * x - c (c > 0 lower than the line of the trail through the lip).
    const c = lipH * 0.1 + step;
    const b = tanT - gIn;
    const disc = b * b + 4 * A(vMin) * c;
    // A step-up taller than the flight can reach is capped at 85 % of the apex.
    gap = disc >= 0 ? (b + Math.sqrt(disc)) / (2 * A(vMin)) : b / (2 * A(vMin));
    gap = Math.max(1.6, gap);
    knuckleY = disc >= 0 ? gIn * gap - c : flightY(gap, vMin, lipDeg) * 0.85;
  }

  const touch = (u: number, tb: number): number => {
    const b = tanT + tb;
    const c = knuckleY + tb * gap;
    const disc = b * b - 4 * A(u) * c;
    return disc > 0 ? (b + Math.sqrt(disc)) / (2 * A(u)) : gap;
  };
  // ---- landing and run-out ---------------------------------------------------------------------
  // The piece has to hand the rider back near the line of the trail's own grade: every metre the
  // landing ends below that line is free speed, and a jump line that gains speed at every jump
  // cannot be ridden at one rolling speed. So the landing angle is whatever brings the landing
  // (long enough to catch the fastest rider in the window) down from the knuckle to `sink` metres
  // under the grade line. A taller lip buys a steeper landing; a wider window makes it longer and
  // flatter. Drops are different: the face is the fall, and the landing is a fixed, steeper slope.
  const dOut = Math.atan(-gOut);
  const sinkWant = (o.sink ?? 0.4) + Math.max(0, step) * 1.6;
  const vLand = Math.sqrt(v * v + 2 * G * Math.max(0.5, lipH + sinkWant));
  const runR = Math.max(7, (vLand * vLand) / (G * 1.6));
  const shapeFor = (deg: number): { landLen: number; runLen: number; runFall: number; need: number } => {
    const tb = Math.tan(deg * DEG);
    const be = deg * DEG;
    const landLen0 = Math.max(touch(vMax, tb) - gap + margin, isDrop ? 3 : 2.4);
    const runLen0 = be > dOut ? runR * (Math.sin(be) - Math.sin(dOut)) : 0;
    const runFall0 = be > dOut ? runR * (Math.cos(dOut) - Math.cos(be)) : 0;
    // Height the landing and run-out lose relative to the grade line.
    return { landLen: landLen0, runLen: runLen0, runFall: runFall0, need: landLen0 * (tb + gIn) + runFall0 + gIn * runLen0 };
  };
  // Knuckle height above the grade line through the start of the piece.
  const knuckleH = lipH + knuckleY - gIn * gap;
  // A step-down's landing has to be steeper than the slope down to it, or there is nothing to land on.
  const bMin = Math.max(isDrop ? 18 : 12, Math.atan(-gIn) / DEG + 6, isDrop || step <= 0 ? 0 : Math.atan(-knuckleY / gap) / DEG + 4);
  const bMax = isDrop ? 36 : step > 0.8 ? 36 : 32;
  let landDeg = o.land ?? (isDrop ? 24 : bMin);
  if (o.land === undefined && !isDrop) {
    for (let b = bMin; b <= bMax + 1e-6; b += 0.25) {
      if (shapeFor(b).need > knuckleH + sinkWant) break;
      landDeg = b;
    }
  }
  landDeg = clamp(landDeg, 6, 45);
  const tanB = Math.tan(landDeg * DEG);
  const beta = landDeg * DEG;
  const { landLen, runLen, runFall } = shapeFor(landDeg);
  const xMin = touch(vMin, tanB);
  const xDes = touch(v, tanB);
  const xMax = touch(vMax, tanB);
  const tail = 0.6;

  const knuckleAt = lipAt + gap;
  const landEndAt = knuckleAt + landLen;
  const runEndAt = landEndAt + runLen;
  const len = runEndAt + tail;
  const yKnuckle = lipY + knuckleY;
  const yLandEnd = yKnuckle - landLen * tanB;
  const yRunEnd = yLandEnd - runFall;
  const fall = yRunEnd + gOut * tail;
  // How far under the grade line the piece ends (positive = the rider comes out with extra speed).
  const sink = gIn * len - fall;

  // Knuckle rounding: radius about 3 m on a table, tighter on a gap (its front face is steep).
  const deckSlope = isDrop ? 0 : knuckleY / gap;
  const kTable = (3.0 * (deckSlope + tanB) * (deckSlope + tanB)) / 2;
  const frontTan = Math.tan(56 * DEG);
  const backTan = Math.tan(66 * DEG);
  const kGap = Math.min(1.1, (0.5 * (frontTan + tanB) * (frontTan + tanB)) / 2);
  const sag = isDrop ? 0 : Math.min(0.32, lipH * 0.22) * Math.min(1, gap / 4);
  const groundAtLip = gIn * lipAt;
  // Floor of an open gap: the ground running on from under the lip, kept below the knuckle.
  const floorEnd = Math.min(groundAtLip + gIn * gap, yKnuckle - 0.35);
  // Centre of the run-out circle (above the surface).
  const rcx = landEndAt + runR * Math.sin(beta);
  const rcy = yLandEnd + runR * Math.cos(beta);

  const landing = (d: number): number => {
    if (d <= landEndAt) return yKnuckle - (d - knuckleAt) * tanB;
    if (d < runEndAt) return rcy - Math.sqrt(Math.max(0, runR * runR - (d - rcx) * (d - rcx)));
    return yRunEnd + gOut * (d - runEndAt);
  };
  const tableAt = (d: number): number => {
    const x = d - lipAt;
    const deck = lipY + deckSlope * x - (x < gap ? sag * Math.sin((Math.PI * x) / gap) : 0);
    if (d > landEndAt) return landing(d);
    // The knuckle is a crest (deck flatter than the landing) on every sane table; if a step-down's
    // deck comes out steeper than its landing the corner is a hollow instead, rounded the other way.
    return deckSlope > -tanB ? smin(deck, landing(d), kTable) : -smin(-deck, -landing(d), 0.15);
  };
  const gapAt = (d: number): number => {
    const x = d - lipAt;
    // Rounded knuckle: the crest ends up a little under the design corner, so the slowest rider in
    // the window clears it with a few centimetres to spare.
    if (d > landEndAt) return landing(d);
    const front = yKnuckle + (x - gap) * frontTan;
    const block = smin(front, landing(d), kGap);
    if (x >= gap) return block;
    const floor = groundAtLip + ((floorEnd - groundAtLip) * x) / gap;
    return Math.max(floor, lipY - x * backTan, block);
  };
  const dropAt = (d: number): number => {
    const x = d - lipAt;
    if (x < gap) return lipY + (knuckleY * x) / gap;
    return landing(d);
  };

  const profile = (d: number, fill = 0): number => {
    if (d <= lipAt) return up(d);
    if (d >= len) return fall + gOut * (d - len);
    if (shape === 'table') return tableAt(d);
    if (shape === 'drop') return dropAt(d);
    if (fill >= 1) return tableAt(d);
    const g = gapAt(d);
    return fill > 0 ? g + (tableAt(d) - g) * fill : g;
  };

  const efhOf = (u: number, x: number): number => {
    const vx = u * cosT;
    const vy = u * Math.sin(th) - (G * x) / vx;
    const into = vx * Math.sin(beta) + vy * Math.cos(beta); // negative = into the slope
    return (into * into) / (2 * G);
  };

  let lowest = 0;
  for (let d = 0; d <= lipAt; d += 0.05) lowest = Math.min(lowest, up(d));
  const faceH = lipY - lowest;

  const breaks: number[] = [];
  const span = (a: number, b: number, stepLen: number): void => {
    const n = Math.max(1, Math.ceil((b - a) / stepLen));
    for (let i = 0; i <= n; i++) breaks.push(a + ((b - a) * i) / n);
  };
  span(0, lipAt, 0.45);
  if (shape === 'gap') breaks.push(lipAt + 0.02, lipAt + lipH / backTan, knuckleAt - 0.9, knuckleAt - 0.45);
  if (shape === 'drop') breaks.push(lipAt + 0.02, lipAt + gap);
  else span(lipAt, knuckleAt, 0.9);
  span(knuckleAt - 0.6, knuckleAt + 1.6, 0.3);
  span(knuckleAt + 1.6, runEndAt, 0.75);
  breaks.push(len);

  return {
    shape,
    v,
    vMin,
    vMax,
    lipDeg,
    lipH,
    faceH,
    lipR,
    lipAt,
    lipY,
    gap,
    knuckleY,
    landDeg,
    landLen,
    runR,
    runLen,
    len,
    fall,
    knuckleAt,
    landEndAt,
    flight: xDes,
    airTime: xDes / (v * cosT),
    apex: th > 0 ? (v * v * Math.sin(th) * Math.sin(th)) / (2 * G) : 0,
    efh: [efhOf(vMin, xMin), efhOf(v, xDes), efhOf(vMax, xMax)],
    gradeIn: gIn,
    gradeOut: gOut,
    sink,
    profile,
    breaks,
  };
}

/**
 * Where a ballistic rider leaving the lip of `g` at speed u first meets the built profile.
 * Returns the local distance from the start of the piece (`len` if it flies past the end).
 */
export function ballisticTouchdown(g: JumpGeom, u: number, fill = 0): number {
  const stepLen = 0.02;
  for (let x = 0.3; g.lipAt + x < g.len + 30; x += stepLen) {
    if (g.lipY + flightY(x, u, g.lipDeg) <= g.profile(g.lipAt + x, fill)) return g.lipAt + x;
  }
  return g.len + 30;
}

// ---------------------------------------------------------------------------------------------
// Corners
// ---------------------------------------------------------------------------------------------

/** Bank angle (radians) at which a corner of this radius needs no side grip at speed v. */
export function neutralBank(v: number, radius: number): number {
  return Math.atan((v * v) / (GRAVITY * radius));
}

/**
 * Speed a corner can hold: side grip `mu` (lateral g on the flat) plus banking.
 * Unbanked this is sqrt(mu g R); a berm at the neutral angle for v holds well over v.
 */
export function cornerHoldSpeed(radius: number, bankRad: number, mu: number): number {
  const t = Math.tan(bankRad);
  const den = 1 - mu * t;
  if (den <= 0.05) return 99;
  return Math.sqrt((GRAVITY * radius * (mu + t)) / den);
}

/** Fraction of the half-width, outward from the centre, where a rider carries a berm. */
export const BERM_LINE = 0.45;

/**
 * The trail's berm wall is a parabola across the tread: h(lat) = berm * u^2 with
 * u = (lat / halfW + 0.35) / 1.35 toward the outside. Its cross slope on the riding line is
 * 2 * berm * u / (1.35 * halfW).
 */
export function bermSlopeAtLine(berm: number, halfW: number): number {
  const u = (BERM_LINE + 0.35) / 1.35;
  return (2 * Math.abs(berm) * u) / (1.35 * halfW);
}

/** Wall height that banks the riding line of a berm for speed v on this radius (capped at 40 degrees). */
export function bermHeightFor(v: number, radius: number, halfW: number, share = 0.8): number {
  // `share` of the neutral angle: tyres do the rest, as on a real berm.
  const want = Math.min(Math.tan(40 * DEG), Math.tan(neutralBank(v, radius) * share));
  const u = (BERM_LINE + 0.35) / 1.35;
  return (want * 1.35 * halfW) / (2 * u);
}

// ---------------------------------------------------------------------------------------------
// Rollers
// ---------------------------------------------------------------------------------------------

/**
 * Shortest roller wavelength that keeps the wheels on the ground over a crest of this height at
 * speed v (crest curvature times v^2 stays under `keep` g). Shorter than this and the bike floats.
 */
export function rollerWavelength(v: number, amp: number, keep = 0.75): number {
  return v * Math.PI * Math.sqrt((2 * amp) / (keep * GRAVITY));
}

// ---------------------------------------------------------------------------------------------
// Steep pitches: chutes and rock rolls
// ---------------------------------------------------------------------------------------------

export interface SteepGeom {
  len: number;
  /** Height lost start to end (negative). */
  fall: number;
  /** Grade of the straight face and its horizontal length. */
  face: number;
  faceLen: number;
  entryR: number;
  exitR: number;
  /** Local distances where the roll-over ends and the compression begins. */
  faceAt: number;
  exitAt: number;
  profile: (d: number) => number;
  breaks: number[];
}

/**
 * A steep pitch that loses `drop` metres: a rolled-over entry from the incoming grade, a straight
 * face, and a compression back out. The entry radius keeps the wheels on the ground at the entry
 * speed `v` (the crest never asks for more than 0.6 g), so the pitch is rolled, not jumped.
 */
export function designSteep(
  drop: number,
  o: { gradeIn: number; gradeOut: number; face: number; v: number; entryR?: number; exitR?: number; exitLoad?: number }
): SteepGeom {
  const G = GRAVITY;
  const a0 = Math.atan(o.gradeIn);
  const af = Math.atan(Math.min(o.face, o.gradeIn - 0.05, o.gradeOut - 0.05));
  const a1 = Math.atan(o.gradeOut);
  let entryR = o.entryR ?? Math.max(4, (o.v * o.v) / (G * 0.6));
  const vx = o.v + 2.5;
  let exitR = o.exitR ?? Math.max(4.5, (vx * vx) / (G * (o.exitLoad ?? 1.4)));
  const perE = Math.cos(a0) - Math.cos(af);
  const perX = Math.cos(a1) - Math.cos(af);
  const arcs = entryR * perE + exitR * perX;
  if (arcs > drop * 0.98) {
    const k = (drop * 0.98) / arcs;
    entryR *= k;
    exitR *= k;
  }
  const fallE = entryR * perE;
  const lenE = entryR * (Math.sin(a0) - Math.sin(af));
  const fallX = exitR * perX;
  const lenX = exitR * (Math.sin(a1) - Math.sin(af));
  const face = Math.tan(af);
  const faceLen = Math.max(0, drop - fallE - fallX) / -face;
  const tail = 0.5;
  const faceAt = lenE;
  const exitAt = lenE + faceLen;
  const endAt = exitAt + lenX;
  const len = endAt + tail;
  // Entry: convex arc, centre below the surface. Exit: concave arc, centre above it.
  const ecx = entryR * Math.sin(a0);
  const ecy = -entryR * Math.cos(a0);
  const yFace = -fallE;
  const yExit = yFace + face * faceLen;
  const xcx = exitAt - exitR * Math.sin(af);
  const xcy = yExit + exitR * Math.cos(af);
  const yEnd = yExit - fallX;
  const profile = (d: number): number => {
    if (d <= 0) return o.gradeIn * d;
    if (d < faceAt) return ecy + Math.sqrt(Math.max(0, entryR * entryR - (d - ecx) * (d - ecx)));
    if (d < exitAt) return yFace + face * (d - faceAt);
    if (d < endAt) return xcy - Math.sqrt(Math.max(0, exitR * exitR - (d - xcx) * (d - xcx)));
    return yEnd + o.gradeOut * (d - endAt);
  };
  const breaks: number[] = [];
  const n = Math.max(2, Math.ceil(len / 0.55));
  for (let i = 0; i <= n; i++) breaks.push((len * i) / n);
  breaks.push(faceAt, exitAt, endAt);
  return { len, fall: yEnd + o.gradeOut * tail, face, faceLen, entryR, exitR, faceAt, exitAt, profile, breaks };
}
