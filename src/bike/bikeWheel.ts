import * as THREE from 'three';
import { BuildCtx, DARK, DARKER, PartSet, SILVER, STEEL, finish } from './bikeKit';
import { BikeKind } from './bikeDesign';
import { clamp, num, v3 } from './geo';

export interface WheelOpts {
  rear: boolean;
  /** Half the hub's over-locknut width (the dropout faces). */
  hubHalf: number;
  rotorR: number;
  rotorX: number;
}

export interface WheelDims {
  /** Crown radius of the tyre carcass (the centre knobs stand on this). */
  carcassR: number;
  /** Bead seat: where the tyre meets the rim. */
  beadR: number;
  rimInnerR: number;
  rimHalfW: number;
  tyreHalfW: number;
  tyreH: number;
  knobH: number;
}

// Rubber: knob tops are scuffed lighter than their walls, the casing sits between the two.
const KNOB_TOP = '#4b4d55';
const KNOB_WALL = '#232428';
const CASING = '#303136';
const SIDEWALL = '#3f4148';
const SIDEWALL_BAND = '#5c5f68';
const GUM = '#b08a58';
const GUM_BAND = '#c9a878';

/** Centre-knob height by tyre type (exaggerated a little so the tread reads at garage distance). */
const KNOB_H: Record<BikeKind, number> = { trail_ht: 0.0058, trail_fs: 0.0062, dj: 0.0034, enduro: 0.0074, dh: 0.0088 };

/** Sizes shared by the wheel builder and the parts that must clear it. */
export function wheelDims(ctx: BuildCtx): WheelDims {
  const d = ctx.d;
  const wr = clamp(num(ctx.spec.wheelRadius, 0.36), 0.25, 0.42);
  const knobH = KNOB_H[d.kind] * (1 + (ctx.lvTires - 1) * 0.14);
  const tyreH = d.tyreWidth * 0.95;
  const carcassR = wr - knobH;
  const beadR = carcassR - tyreH;
  return { carcassR, beadR, rimInnerR: beadR - 0.027, rimHalfW: d.tyreWidth * 0.27, tyreHalfW: d.tyreWidth / 2, tyreH, knobH };
}

/** One tread block: a tapered lug standing on the casing. Lateral positions are fractions of the half-width. */
interface Knob {
  /** Angular centre and half-length, in row pitches. */
  a: number;
  da: number;
  /** Footprint on the casing (lateral, signed) and the narrower top. */
  b0: number;
  b1: number;
  t0: number;
  t1: number;
  /** Height as a multiple of the tyre's knob height. */
  h: number;
  /** How much shorter (along the tyre) the top is than the foot, 0..1. */
  taper?: number;
  /** Leading-edge drop, 0..1: the block rolls in on a ramp. */
  ramp?: number;
  /** Chevron: the b1 edge trails the b0 edge by this many pitches. */
  skew?: number;
}

/** Mirror a knob to the other side of the tyre. */
function mirror(k: Knob): Knob {
  return { ...k, b0: -k.b0, b1: -k.b1, t0: -k.t0, t1: -k.t1 };
}

/**
 * Tread designs: the knobs of one repeat (two rows) for each tyre type. Centre, transition and
 * shoulder blocks differ in size, spacing and stagger, the way a real pattern does.
 */
function treadPattern(kind: BikeKind, hero: boolean, lv: number): Knob[] {
  const out: Knob[] = [];
  const pair = (k: Knob): void => {
    out.push(k, mirror(k));
  };
  const sharp = lv >= 3 ? 0.06 : 0;
  if (kind === 'dj') {
    // Fast-rolling: a low continuous-looking centre of bars and squares, small tight shoulder blocks.
    out.push({ a: 0, da: 0.34, b0: -0.24, b1: 0.24, t0: -0.2, t1: 0.2, h: 1, taper: 0.2, ramp: 0.3 });
    pair({ a: 1, da: 0.3, b0: 0.2, b1: 0.5, t0: 0.24, t1: 0.46, h: 0.95, taper: 0.2 });
    if (hero) pair({ a: 0, da: 0.26, b0: 0.36, b1: 0.6, t0: 0.4, t1: 0.57, h: 0.9, taper: 0.2 });
    pair({ a: 0.5, da: 0.3, b0: 0.64, b1: 0.95, t0: 0.67, t1: 0.88, h: 1.3, taper: 0.2 });
    pair({ a: 1.5, da: 0.3, b0: 0.64, b1: 0.95, t0: 0.67, t1: 0.88, h: 1.3, taper: 0.2 });
    return out;
  }
  if (kind === 'dh') {
    // Mud-shedding spikes: tall, well separated, with slab shoulder lugs on every row.
    pair({ a: 0, da: 0.3, b0: 0.05, b1: 0.4, t0: 0.1, t1: 0.34, h: 1, taper: 0.3 + sharp, ramp: 0.2 });
    pair({ a: 1, da: 0.27, b0: 0.3, b1: 0.62, t0: 0.35, t1: 0.57, h: 1, taper: 0.3 + sharp });
    pair({ a: 0.5, da: 0.34, b0: 0.6, b1: 0.97, t0: 0.66, t1: 0.92, h: 1.25, taper: 0.22 });
    pair({ a: 1.5, da: 0.3, b0: 0.66, b1: 0.97, t0: 0.72, t1: 0.96, h: 1.25, taper: 0.22 });
    return out;
  }
  if (kind === 'enduro') {
    // Two big ramped blocks, then a row of three; shoulder lugs alternate in and out.
    pair({ a: 0, da: 0.36, b0: 0.04, b1: 0.4, t0: 0.08, t1: 0.35, h: 1, taper: 0.2 + sharp, ramp: 0.32, skew: 0.1 });
    out.push({ a: 1, da: 0.26, b0: -0.15, b1: 0.15, t0: -0.11, t1: 0.11, h: 1, taper: 0.22 });
    pair({ a: 1, da: 0.3, b0: 0.33, b1: 0.62, t0: 0.37, t1: 0.57, h: 1, taper: 0.22 });
    pair({ a: 0.5, da: 0.38, b0: 0.58, b1: 0.97, t0: 0.63, t1: 0.9, h: 1.2, taper: 0.2 });
    pair({ a: 1.5, da: 0.34, b0: 0.68, b1: 0.97, t0: 0.74, t1: 0.97, h: 1.2, taper: 0.2 });
    return out;
  }
  // Trail: a close chevron pair, then a wider transition pair; shoulder lugs alternate long and short.
  pair({ a: 0, da: 0.35, b0: 0.05, b1: 0.36, t0: 0.08, t1: 0.32, h: 1, taper: 0.2 + sharp, ramp: 0.36, skew: 0.14 });
  pair({ a: 1, da: 0.27, b0: 0.3, b1: 0.58, t0: 0.34, t1: 0.54, h: 0.94, taper: 0.22 });
  pair({ a: 0.5, da: 0.37, b0: 0.6, b1: 0.97, t0: 0.65, t1: 0.9, h: 1.18, taper: 0.2 });
  pair({ a: 1.5, da: 0.26, b0: 0.66, b1: 0.97, t0: 0.71, t1: 0.94, h: 1.12, taper: 0.2 });
  return out;
}

/** The same tread boiled down for the standard model: one centre block and one shoulder lug a side per row. */
function treadPatternStandard(kind: BikeKind): Knob[] {
  const out: Knob[] = [];
  const wide = kind === 'dj' ? 0.28 : 0.42;
  out.push({ a: 0, da: 0.34, b0: -wide, b1: wide, t0: -wide + 0.05, t1: wide - 0.05, h: 1, taper: 0.2, ramp: 0.3 });
  out.push({ a: 1, da: 0.28, b0: -wide * 0.55, b1: wide * 0.55, t0: -wide * 0.45, t1: wide * 0.45, h: 1, taper: 0.2 });
  for (const s of [-1, 1]) {
    out.push({ a: 0.5, da: 0.36, b0: s * 0.58, b1: s * 0.97, t0: s * 0.64, t1: s * 0.92, h: 1.2, taper: 0.2 });
    out.push({ a: 1.5, da: 0.3, b0: s * 0.64, b1: s * 0.97, t0: s * 0.7, t1: s * 0.95, h: 1.2, taper: 0.2 });
  }
  return out;
}

/**
 * One wheel, axle along X through the origin. Rotor on the rider's left (+X), cassette on the
 * right. Two meshes: rubber (matte) and everything else (metal).
 */
export function buildWheel(ctx: BuildCtx, opts: WheelOpts): THREE.Group {
  const d = ctx.d;
  const hero = ctx.hero;
  const set = new PartSet();
  const dim = wheelDims(ctx);
  const origin = v3();
  const lv = ctx.lvTires;
  const hw = dim.tyreHalfW;
  const Rc = dim.carcassR;
  const Rb = dim.beadR;
  const H = dim.tyreH;
  // Rows of knobs round the tyre: always even, so the two-row pattern closes on itself.
  const rows = 2 * Math.round((hero ? d.knobs : Math.max(18, d.knobs * 0.64)) / 2);
  const pitch = (Math.PI * 2) / rows;
  const rw = dim.rimHalfW;

  // ---- Tyre casing: a round section with a real sidewall, one flat facet per knob row -----------
  // Half profile from the bead over the shoulder to the crown: [radius, lateral].
  const half: Array<[number, number]> = hero
    ? [
        [Rb + 0.002, rw - 0.001],
        [Rb + H * 0.2, hw * 0.86],
        [Rb + H * 0.46, hw],
        [Rb + H * 0.7, hw * 0.96],
        [Rb + H * 0.88, hw * 0.78],
        [Rb + H * 0.975, hw * 0.46],
        [Rc, hw * 0.15],
      ]
    : [
        [Rb + 0.002, rw - 0.001],
        [Rb + H * 0.44, hw],
        [Rb + H * 0.87, hw * 0.78],
        [Rc, hw * 0.3],
      ];
  const profile: Array<[number, number]> = half.concat(
    half
      .slice()
      .reverse()
      .map(([r, x]) => [r, -x] as [number, number])
  );
  const nHalf = half.length - 1; // facets from bead to crown edge
  /** Casing radius at a lateral position (for standing knobs on it). */
  const casingR = (x: number): number => {
    const ax = Math.min(Math.abs(x), hw);
    for (let i = half.length - 1; i > 0; i--) {
      const [r1, x1] = half[i];
      const [r0, x0] = half[i - 1];
      if (ax <= x0 || i === 1) {
        if (ax <= x1) return r1;
        const t = clamp((ax - x1) / Math.max(1e-6, x0 - x1), 0, 1);
        return r1 + (r0 - r1) * t;
      }
    }
    return Rc;
  };
  const gum = lv >= 3 && (d.kind === 'trail_ht' || d.kind === 'trail_fs' || d.kind === 'dj');
  const wallCol = new THREE.Color(gum ? GUM : SIDEWALL);
  const bandCol = new THREE.Color(gum ? GUM_BAND : SIDEWALL_BAND);
  const casing = new THREE.Color(CASING);
  const patch = ctx.accent;
  // Sidewall graphics: a label band broken into arcs; colour patches arrive with the tyre upgrade.
  const arcs = 2;
  const arcLen = Math.round(rows / arcs);
  const wallFacets = hero ? 3 : 2;
  set.matte.lathe(profile, rows, casing, origin, 'x', {
    phase: -pitch / 2,
    flip: false,
    facetColor: (facet, seg) => {
      const f = facet < nHalf ? facet : profile.length - 2 - facet; // 0 = at the bead, counting up
      if (f >= wallFacets) return casing;
      if (f === 0 && hero) return gum ? '#8a6b44' : KNOB_WALL; // bead strip
      // The label sits a quarter turn round from the rim's decals, so the two do not pile up.
      const q = (seg + Math.round(rows / 4)) % arcLen;
      const label = f === (hero ? 1 : 0);
      // A grey label at level 1; the upgrade paints it in the accent colour, longer again at level 3.
      if (label && q >= 1 && q <= (hero ? lv + 2 : 1) && (hero || lv >= 2)) return lv >= 2 ? patch : bandCol;
      return wallCol;
    },
  });

  // ---- Tread ------------------------------------------------------------------------------------
  const kh = dim.knobH;
  const pattern = hero ? treadPattern(d.kind, true, lv) : treadPatternStandard(d.kind);
  const top = new THREE.Color(KNOB_TOP);
  const wall = new THREE.Color(KNOB_WALL);
  const P = (r: number, x: number, ang: number): THREE.Vector3 => v3(x, Math.cos(ang) * r, Math.sin(ang) * r);
  const knob = (k: Knob, rowAngle: number): void => {
    const a = rowAngle + k.a * pitch;
    const da = k.da * pitch;
    const taper = k.taper ?? 0.2;
    const skew = (k.skew ?? 0) * pitch * Math.sign(k.b0 + k.b1 || 1);
    const h = kh * k.h;
    const bx0 = k.b0 * hw;
    const bx1 = k.b1 * hw;
    const tx0 = k.t0 * hw;
    const tx1 = k.t1 * hw;
    const sink = 0.0012;
    const r0 = casingR(bx0) - sink;
    const r1 = casingR(bx1) - sink;
    const rt0 = casingR(tx0) + h;
    const rt1 = casingR(tx1) + h;
    const lead = 1 - (k.ramp ?? 0);
    // Foot: leading (-) and trailing (+) edges; skew slides the b1 side back.
    const f00 = P(r0, bx0, a - da);
    const f10 = P(r1, bx1, a - da + skew);
    const f01 = P(r0, bx0, a + da);
    const f11 = P(r1, bx1, a + da + skew);
    const dt = da * (1 - taper);
    const t00 = P(casingR(tx0) + h * lead, tx0, a - dt);
    const t10 = P(casingR(tx1) + h * lead, tx1, a - dt + skew);
    const t01 = P(rt0, tx0, a + dt);
    const t11 = P(rt1, tx1, a + dt + skew);
    const ref = P((r0 + r1) / 2 - 0.004, (bx0 + bx1) / 2, a + skew / 2);
    set.matte.quad(t00, t10, t11, t01, top, ref);
    set.matte.quad(f00, f10, t10, t00, wall, ref); // leading
    set.matte.quad(f01, f11, t11, t01, wall, ref); // trailing
    // The standard model keeps only the wall that shows from the side.
    const centre = Math.abs(k.b0 + k.b1) < 0.02;
    if (hero || (!centre && Math.abs(k.b0) > Math.abs(k.b1))) set.matte.quad(f00, f01, t01, t00, wall, ref); // b0 side
    if (hero || (!centre && Math.abs(k.b1) > Math.abs(k.b0))) set.matte.quad(f10, f11, t11, t10, wall, ref); // b1 side
  };
  for (let i = 0; i < rows; i += 2) {
    for (const k of pattern) knob(k, i * pitch);
  }

  // ---- Rim: a deep section whose walls catch the light -------------------------------------------
  const Ri = dim.rimInnerR;
  const lipR = Rb + 0.0045;
  const rimSegs = hero ? Math.max(28, Math.min(rows, 34)) : 18;
  const rimCol = new THREE.Color(ctx.livery.rimColor);
  const rimHsl = rimCol.getHSL({ h: 0, s: 0, l: 0 });
  const rimMark = rimHsl.l > 0.45 ? new THREE.Color(DARKER) : new THREE.Color('#e9e7e0');
  // The lip is machined bare on dark rims, and a shade deeper on bright ones.
  const lipCol = rimHsl.l < 0.25 ? new THREE.Color('#8f959d') : rimCol.clone().multiplyScalar(0.72);
  const bedCol = rimCol.clone().multiplyScalar(0.62);
  const rimProfile: Array<[number, number]> = hero
    ? [
        [lipR, -rw],
        [Rb - 0.0045, -rw],
        [Ri + 0.006, -rw * 0.58],
        [Ri, -rw * 0.2],
        [Ri, rw * 0.2],
        [Ri + 0.006, rw * 0.58],
        [Rb - 0.0045, rw],
        [lipR, rw],
      ]
    : [
        [lipR, -rw],
        [Ri + 0.004, -rw * 0.6],
        [Ri, 0],
        [Ri + 0.004, rw * 0.6],
        [lipR, rw],
      ];
  const markEvery = Math.round(rimSegs / 2);
  set.metal.lathe(rimProfile, rimSegs, rimCol, origin, 'x', {
    flip: false,
    facetColor: (facet, seg) => {
      if (hero && (facet === 0 || facet === 6)) return lipCol;
      if (hero && facet === 3) return bedCol;
      // Rim decal: bars either side of the valve and again opposite, on the deep walls.
      const wallFacet = hero ? facet === 1 || facet === 5 : facet === 0 || facet === 3;
      if (!wallFacet) return null;
      const q = seg % markEvery;
      return q === 1 || (hero && q === 3) ? rimMark : null;
    },
  });

  // ---- Hub -------------------------------------------------------------------------------------
  const hubHalf = opts.hubHalf;
  const fl = opts.rear ? 0.0305 : 0.028; // flange radius
  const xL = opts.rear ? 0.034 : 0.029; // rotor-side flange
  const xR = opts.rear ? -0.019 : -0.033; // drive-side flange
  const hubCol = d.kind === 'dj' || d.kind === 'dh' ? ctx.accent : new THREE.Color(DARK);
  const hubSegs = hero ? 10 : 6;
  set.metal.lathe(
    hero
      ? [
          [0.0105, hubHalf],
          [0.0125, xL + 0.012],
          [0.0175, xL + 0.006],
          [fl, xL + 0.0035],
          [fl, xL - 0.0015],
          [0.016, xL - 0.007],
          [0.0135, xR + 0.008],
          [fl, xR + 0.0015],
          [fl, xR - 0.0035],
          [0.0175, xR - 0.006],
          [0.0125, opts.rear ? xR - 0.01 : xR - 0.012],
          [0.0105, -hubHalf],
        ]
      : [
          [0.011, hubHalf],
          [fl, xL + 0.003],
          [0.015, xL - 0.008],
          [0.015, xR + 0.008],
          [fl, xR - 0.003],
          [0.011, -hubHalf],
        ],
    hubSegs,
    hubCol,
    origin,
    'x',
    { facetColor: (facet) => (hero && (facet === 0 || facet === 10) ? DARKER : null) }
  );

  // ---- Spokes: three-cross lacing, alternate flanges, alternate leading / trailing ------------
  const spokes = hero ? d.spokes : 16;
  const cross = spokes >= 28 ? 3 : 2;
  const lead = (cross * Math.PI * 4) / spokes;
  const rSp = hero ? 0.0017 : 0.0024;
  const holeR = fl - 0.004;
  for (let j = 0; j < spokes; j++) {
    const left = j % 2 === 0;
    const dir = Math.floor(j / 2) % 2 === 0 ? 1 : -1;
    const aRim = (j / spokes) * Math.PI * 2 + Math.PI / spokes;
    const aHub = aRim + dir * lead;
    const fx = left ? xL + 0.001 + dir * 0.0015 : xR - 0.001 - dir * 0.0015;
    const hubPt = v3(fx, Math.cos(aHub) * holeR, Math.sin(aHub) * holeR);
    const rimPt = v3((left ? 1 : -1) * 0.004, Math.cos(aRim) * (Ri + 0.001), Math.sin(aRim) * (Ri + 0.001));
    set.metal.tube(hubPt, rimPt, rSp, rSp, 3, STEEL, { caps: false });
  }

  // Valve stem, between two spokes.
  if (hero) {
    set.metal.rod(v3(0, Ri + 0.002, 0), v3(0, Ri - 0.03, 0), 0.0028, 4, '#b9954a', false);
    set.metal.rod(v3(0, Ri - 0.03, 0), v3(0, Ri - 0.04, 0), 0.0036, 4, ctx.lvTires >= 2 ? ctx.accent : DARKER);
  }

  // ---- Disc rotor: scalloped braking band on swept arms ----------------------------------------
  {
    const rx = opts.rotorX;
    const rO = opts.rotorR;
    const rI = rO - 0.0145;
    const segs = hero ? 24 : 14;
    const bandA = new THREE.Color(SILVER);
    const bandB = new THREE.Color('#bfc4cb');
    const floating = ctx.lvBrakes >= 3;
    const t = 0.001;
    const ring = (j: number, r: number, x: number): THREE.Vector3 => {
      const a = (j / segs) * Math.PI * 2;
      const rr = r === rO && j % 2 === 1 ? r - 0.0035 : r;
      return v3(x, Math.cos(a) * rr, Math.sin(a) * rr);
    };
    const inside = v3(rx, 0, 0);
    for (let j = 0; j < segs; j++) {
      const col = j % 2 === 0 ? bandA : bandB;
      for (const s of [1, -1]) {
        const x = rx + s * t;
        // Faces point away from the rotor's mid-plane.
        const ref = v3(rx - s * 0.05, 0, 0);
        set.metal.quad(ring(j, rI, x), ring(j + 1, rI, x), ring(j + 1, rO, x), ring(j, rO, x), col, ref);
      }
      if (hero) set.metal.quad(ring(j, rO, rx - t), ring(j + 1, rO, rx - t), ring(j + 1, rO, rx + t), ring(j, rO, rx + t), STEEL, inside);
    }
    // Carrier: centre ring + arms swept against the direction of rotation.
    const arms = hero ? 6 : 5;
    const armCol = floating ? ctx.accent : new THREE.Color(STEEL);
    const cR = 0.0245;
    for (let k = 0; k < arms; k++) {
      const a0 = (k / arms) * Math.PI * 2;
      const a1 = a0 + 0.42;
      const wIn = 0.2;
      const wOut = 0.085;
      const pIn0 = v3(0, Math.cos(a0 - wIn) * cR, Math.sin(a0 - wIn) * cR);
      const pIn1 = v3(0, Math.cos(a0 + wIn) * cR, Math.sin(a0 + wIn) * cR);
      const pOut0 = v3(0, Math.cos(a1 - wOut) * (rI + 0.002), Math.sin(a1 - wOut) * (rI + 0.002));
      const pOut1 = v3(0, Math.cos(a1 + wOut) * (rI + 0.002), Math.sin(a1 + wOut) * (rI + 0.002));
      for (const s of [1, -1]) {
        const x = rx + s * (floating ? 0.0018 : 0.0008);
        const ref = v3(rx - s * 0.05, 0, 0);
        set.metal.quad(pIn0.clone().setX(x), pIn1.clone().setX(x), pOut1.clone().setX(x), pOut0.clone().setX(x), armCol, ref);
      }
    }
    if (hero) {
      set.metal.lathe(
        [
          [0.0125, rx - 0.003],
          [cR + 0.002, rx - 0.003],
          [cR + 0.002, rx + 0.003],
          [0.0125, rx + 0.003],
        ],
        12,
        floating ? ctx.accent : STEEL,
        origin,
        'x',
        { phase: Math.PI / 12 }
      );
    }
  }

  // ---- Cassette / single cog -------------------------------------------------------------------
  if (opts.rear) {
    const segs = hero ? 12 : 8;
    let radii: number[];
    let x0: number; // inboard face (largest cog)
    let step: number;
    if (d.gears === 'wide') {
      radii = hero ? [0.104, 0.086, 0.071, 0.059, 0.048, 0.038, 0.029, 0.0215] : [0.104, 0.068, 0.036];
      x0 = -0.034;
      step = 0.036 / radii.length;
    } else if (d.gears === 'dh') {
      radii = hero ? [0.049, 0.042, 0.036, 0.03, 0.025, 0.021] : [0.049, 0.036, 0.024];
      x0 = -0.044;
      step = 0.026 / radii.length;
    } else {
      radii = [0.0265];
      x0 = -0.05;
      step = 0.004;
    }
    const prof: Array<[number, number]> = [[0.017, x0 + 0.006]];
    radii.forEach((r, i) => {
      prof.push([r, x0 - i * step], [r, x0 - (i + 1) * step + (d.gears === 'single' ? 0 : 0.0012)]);
    });
    const end = x0 - radii.length * step;
    prof.push([0.0155, end + (d.gears === 'single' ? 0 : 0.0012)], [0.0155, -opts.hubHalf + 0.002]);
    const big = new THREE.Color('#5d626a');
    const cogA = new THREE.Color(STEEL);
    const cogB = new THREE.Color('#8d949d');
    set.metal.lathe(prof, segs, STEEL, origin, 'x', {
      phase: Math.PI / segs,
      facetColor: (facet) => {
        if (d.gears === 'single') return facet <= 2 ? cogA : DARK;
        const cog = Math.floor(facet / 2);
        if (facet === 0) return big;
        if (cog === 0) return big;
        if (cog >= radii.length) return DARK;
        return cog % 2 === 0 ? cogA : cogB;
      },
    });
    if (d.gears === 'single') {
      // Spacer stack either side of the lone cog.
      set.metal.lathe(
        [
          [0.0195, -0.026],
          [0.0195, -opts.hubHalf + 0.004],
        ],
        segs,
        DARK,
        origin,
        'x'
      );
    }
  }

  const group = new THREE.Group();
  finish(ctx, set, group);
  return group;
}
