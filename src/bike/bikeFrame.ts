import * as THREE from 'three';
import { BuildCtx, DARK, DARKER, GOLD, PartSet, SILVER, STEEL, finish } from './bikeKit';
import { Geom, headPorts } from './bikeGeom';
import { Paint } from './bikePaint';
import { ColorArg, GeoBuilder, PipeNode, Section, hullOutline, secOct, secRound, v3 } from './geo';

const XA = v3(1, 0, 0);
const YA = v3(0, 1, 0);
const ZA = v3(0, 0, 1);

export function N(p: THREE.Vector3, w: number, h: number, cut?: THREE.Vector3): PipeNode {
  return { p, w, h, cut };
}

/** Plate lying in the bike's plane: outline in (z, y) relative to `o`, spanning x = xa..xb. */
export function sidePlate(
  b: GeoBuilder,
  outline: ReadonlyArray<readonly [number, number]>,
  o: THREE.Vector3,
  xa: number,
  xb: number,
  color: ColorArg,
  opts?: { faces?: boolean; walls?: boolean; wallColor?: ColorArg }
): void {
  b.plate(outline, v3(0, o.y, o.z), ZA, YA, -xa, -xb, color, opts);
}

/** Bolt head / bearing cap on a side face: short n-gon cylinder along X from x0 to x1. */
export function capX(b: GeoBuilder, p: THREE.Vector3, x0: number, x1: number, r: number, sides: number, color: ColorArg): void {
  b.rod(v3(x0, p.y, p.z), v3(x1, p.y, p.z), r, sides, color);
}

/** Point on the segment a->b at parameter t, pushed `off` along the in-plane normal (dir x X). */
function along(a: THREE.Vector3, b: THREE.Vector3, t: number, off = 0): THREE.Vector3 {
  const p = a.clone().lerp(b, t);
  if (off !== 0) {
    const dir = b.clone().sub(a).normalize();
    p.add(v3(0, dir.z, -dir.y).multiplyScalar(off));
  }
  return p;
}

export interface SaddleOut {
  saddleTop: THREE.Vector3;
  saddleC: THREE.Vector3;
  halfLen: number;
  halfWidth: number;
}

// =====================================================================================
// Front triangle
// =====================================================================================
export function buildFrontTriangle(ctx: BuildCtx, g: Geom, paint: Paint, frame: PartSet): void {
  const d = ctx.d;
  const hero = ctx.hero;
  const hydro = d.tubes === 'hydro';
  const roundN = hero ? 10 : 8;
  const secDT: Section = hydro ? secOct(0.5) : secRound(roundN);
  const secTT: Section = hydro ? secOct(0.46, 0.84, 1) : secRound(roundN);
  const secST = secRound(roundN);
  const [dtW, dtH1, dtH0] = d.downTube;
  const [ttW, ttH1, ttH0] = d.topTube;

  // ---- Head tube: waisted between its two bearing seats, with the lower headset cup -------------
  const headR0 = 0.0315;
  const headR1 = 0.0275;
  const secHead = secRound(hero ? 12 : 8);
  const hu = (t: number): THREE.Vector3 => g.headBot.clone().lerp(g.headTop, t);
  paint.pipe(
    frame.paint,
    hero
      ? [N(hu(0), headR0 + 0.0012, headR0 + 0.0012), N(hu(0.16), headR0, headR0), N(hu(0.55), headR1 + 0.0006, headR1 + 0.0006), N(hu(0.86), headR1, headR1), N(hu(1), headR1 + 0.0012, headR1 + 0.0012)]
      : [N(hu(0), headR0, headR0), N(hu(1), headR1, headR1)],
    secHead,
    false
  );
  frame.metal.pipe([N(g.crown.clone().addScaledVector(g.u, 0.002), 0.0335, 0.0335), N(g.headBot.clone().addScaledVector(g.u, 0.002), 0.0335, 0.0335)], secHead, DARK);
  // Head badge: a diamond on the front flat.
  {
    const c = hu(0.52).addScaledVector(g.n, (headR0 + headR1) / 2 + 0.0012);
    const hw = 0.011;
    const hh = 0.024;
    const ref = c.clone().addScaledVector(g.n, -0.05);
    const top = c.clone().addScaledVector(g.u, hh);
    const bot = c.clone().addScaledVector(g.u, -hh);
    frame.paint.quad(top, c.clone().add(v3(hw, 0, 0)), bot, c.clone().add(v3(-hw, 0, 0)), paint.decal, ref);
  }

  // ---- Down tube: swells into the bottom bracket, slims through the middle, lifts clear of the fork crown
  const dtA = g.dtBB;
  const dtB = g.dtHead.clone().addScaledVector(g.dtHead.clone().sub(g.dtBB).normalize(), -0.004);
  const dtSegs = hydro ? (hero ? 7 : 4) : 1;
  const dtNodes = hydro
    ? sweep(
        [
          N(dtA.clone().add(v3(0, -d.dtBelly * 0.5, 0)), dtW + 0.006, dtH0 + d.dtBelly * 0.7),
          N(along(dtA, dtB, 0.2, -d.dtBelly), dtW + 0.003, dtH0 + d.dtBelly * 0.35),
          N(along(dtA, dtB, 0.52, -d.dtBelly * 0.15), dtW, dtH0 - 0.003),
          N(along(dtA, dtB, 0.82, d.dtBend), dtW, (dtH0 + dtH1) / 2),
          N(dtB, Math.min(dtW, headR0 - 0.004), dtH1),
        ],
        dtSegs
      )
    : [N(dtA, dtW, dtH0), N(dtB, dtW, dtH1)];
  paint.pipe(frame.paint, dtNodes, secDT, true);

  // ---- Top tube: drops away from the head tube and flattens into the seat tube -------------------
  const ttA = g.ttSeat;
  const ttB = g.ttHead;
  const ttSegs = hydro ? (hero ? 6 : 4) : 1;
  const ttNodes = hydro
    ? sweep(
        [
          N(ttA, ttW * 1.14, ttH0 * 0.76),
          N(along(ttA, ttB, 0.26, -d.ttBend), ttW * 1.04, ttH0 * 0.95),
          N(along(ttA, ttB, 0.6, -d.ttBend * 0.72), ttW, (ttH0 + ttH1) / 2),
          N(along(ttA, ttB, 0.88, -d.ttBend * 0.18), ttW, ttH1 - 0.001),
          N(ttB, Math.min(ttW, headR1 - 0.003), ttH1),
        ],
        ttSegs
      )
    : [N(ttA, ttW * 1.1, ttH0 * 0.92), N(ttB, ttW * 1.1, ttH1 * 0.92)];
  paint.pipe(frame.paint, ttNodes, secTT, true);

  // ---- Seat tube ---------------------------------------------------------------------------------
  const stR = hydro ? 0.019 : 0.0175;
  if (g.fs && hydro) {
    // Long-travel frames: the lower half stands up from the shell and carries the pivots, then the
    // tube kinks back to the seat angle. The kink is a hard edge on purpose.
    const kink = g.seatBase.clone().addScaledVector(g.seatDir, d.seatLen * 0.36).add(v3(0, 0, d.stKink));
    paint.pipe(
      frame.paint,
      [N(g.bb.clone().add(v3(0, 0.012, 0.006)), 0.026, 0.03), N(kink.clone().lerp(g.bb, 0.45).add(v3(0, 0, 0.004)), 0.024, 0.026), N(kink, 0.021, 0.0225), N(g.seatTop, stR, stR)],
      secOct(0.6),
      false
    );
  } else {
    paint.pipe(frame.paint, [N(g.seatBase.clone().addScaledVector(g.seatDir, -0.004), stR + 0.002, stR + 0.002), N(g.seatBase.clone().addScaledVector(g.seatDir, d.seatLen * 0.45), stR, stR), N(g.seatTop, stR, stR)], secST, false);
  }

  // ---- Bottom bracket shell + junction -----------------------------------------------------------
  const bbSegs = hero ? 12 : 8;
  frame.paint.lathe(
    [
      [0.0, 0.0365],
      [0.0245, 0.0365],
      [0.0245, -0.0365],
      [0.0, -0.0365],
    ],
    bbSegs,
    paint.at(g.bb),
    g.bb,
    'x',
    { phase: Math.PI / bbSegs }
  );
  frame.metal.lathe(
    [
      [0.012, 0.045],
      [0.0215, 0.045],
      [0.0215, -0.045],
      [0.012, -0.045],
    ],
    bbSegs,
    DARK,
    g.bb,
    'x',
    { phase: Math.PI / bbSegs }
  );
  if (g.fs && g.layout !== 'highpivot') {
    // A forged yoke ties the shell to the main pivot.
    paint.pipe(frame.paint, [N(g.bb.clone().add(v3(0, 0.004, -0.006)), 0.03, 0.02), N(g.pivot, 0.03, 0.019)], secOct(0.55), false);
  }

  // ---- Head gusset: the web that joins the two main tubes behind the head tube -------------------
  const dtEnd = dtNodes[dtNodes.length - 1].p;
  const ttEnd = ttNodes[ttNodes.length - 1].p;
  const dtDirH = dtEnd.clone().sub(dtNodes[dtNodes.length - 2].p).normalize();
  const ttDirH = ttEnd.clone().sub(ttNodes[ttNodes.length - 2].p).normalize();
  {
    const L = hydro ? (d.kind === 'dh' ? 0.15 : 0.115) : 0.07;
    const dtUp = v3(0, dtDirH.z, -dtDirH.y);
    const ttUp = v3(0, ttDirH.z, -ttDirH.y);
    const a = dtEnd.clone().addScaledVector(dtDirH, -L).addScaledVector(dtUp, dtH1 - 0.004);
    const b = ttEnd.clone().addScaledVector(ttDirH, -L * 0.92).addScaledVector(ttUp, -(ttH1 - 0.003));
    const c = ttEnd.clone().addScaledVector(ttDirH, -0.02).addScaledVector(ttUp, -(ttH1 - 0.004));
    const e = dtEnd.clone().addScaledVector(dtDirH, -0.02).addScaledVector(dtUp, dtH1 - 0.004);
    const web = hydro ? Math.min(dtW, ttW) * 0.62 : 0.004;
    // The web's free edge is scooped, not straight.
    const m = a.clone().lerp(b, 0.5).addScaledVector(dtDirH.clone().add(ttDirH).normalize(), L * 0.2);
    const pts: Array<[number, number]> = [
      [a.z, a.y],
      [e.z, e.y],
      [c.z, c.y],
      [b.z, b.y],
      [m.z, m.y],
    ];
    sidePlate(frame.paint, pts, v3(), -web, web, paint.at(a), { walls: true });
  }

  // ---- Seat tube brace (low standover) ------------------------------------------------------------
  if (hydro) {
    const k = Math.max(1, Math.round(ttSegs * 0.22));
    const on = ttNodes[k];
    const onTT = on.p.clone().add(v3(0, on.h * 0.3, 0));
    const onST = g.ttSeat.clone().addScaledVector(g.seatDir, d.seatLen * (1 - d.ttJoin) * 0.8);
    paint.pipe(frame.paint, [N(onTT, 0.0125, 0.0135), N(onST, 0.0105, 0.0105)], secOct(0.5), false);
  } else {
    // Steel frames get a small plate gusset under the down tube instead.
    const dn = v3(0, -dtDirH.z, dtDirH.y);
    const p0 = dtEnd.clone().addScaledVector(dtDirH, -0.012).addScaledVector(dn, dtH1 - 0.003);
    const p1 = dtEnd.clone().addScaledVector(dtDirH, -0.11).addScaledVector(dn, dtH1 - 0.003);
    const p2 = g.headBot.clone().addScaledVector(g.u, 0.006).addScaledVector(g.n, -0.02);
    sidePlate(frame.paint, [[p0.z, p0.y], [p2.z, p2.y], [p1.z, p1.y]], v3(), -0.003, 0.003, paint.decal);
  }

  // ---- Marks and guards on the down tube -----------------------------------------------------------
  {
    const i0 = hydro ? Math.round(dtSegs * 0.43) : 0;
    const m0 = dtNodes[i0];
    const m1 = dtNodes[i0 + 1];
    const dtDir = m1.p.clone().sub(m0.p).normalize();
    const up = v3(0, dtDir.z, -dtDir.y);
    const size = (hydro ? dtH0 * 0.5 : dtH0 * 0.62) * 1.5;
    const at = hydro ? 0.25 : 0.42;
    for (const s of [1, -1]) {
      const o = m0.p.clone().lerp(m1.p, at).addScaledVector(up, -size / 2).add(v3(s * (Math.max(m0.w, m1.w) + 0.0003), 0, 0));
      paint.mark(frame.paint, o, dtDir, up, v3(s, 0, 0), size);
    }
    if (hydro) {
      // Rubber belly guard under the swell ahead of the bottom bracket.
      const count = d.kind === 'trail_ht' ? 2 : 3;
      const guard: PipeNode[] = [];
      for (let k = 0; k < count && k < dtNodes.length - 1; k++) {
        const nd = dtNodes[k];
        const dir = dtNodes[k + 1].p.clone().sub(nd.p).normalize();
        const dn = v3(0, -dir.z, dir.y);
        guard.push(N(nd.p.clone().addScaledVector(dn, nd.h + 0.0015).addScaledVector(dir, k === 0 ? 0.012 : 0), nd.w * 0.74, 0.0042));
      }
      if (guard.length >= 2) frame.matte.pipe(guard, secOct(0.6), DARKER);
    }
  }

  // ---- Cable ports behind the head tube --------------------------------------------------------------
  if (hero) {
    const ports = headPorts(g, d);
    const dtAng = Math.atan2(dtDirH.y, dtDirH.z);
    const list = [ports.rearBrake];
    if (d.gears !== 'single') list.push(ports.shift);
    if (d.dropper) list.push(ports.dropper);
    for (const p of list) frame.metal.box(p.x - Math.sign(p.x) * 0.002, p.y, p.z, 0.008, 0.011, 0.02, DARKER, -dtAng, 0, 0);
  }
}

/** Stations along a smooth path through control stations; sizes follow the same parameter. */
export function sweep(ctrl: PipeNode[], segs: number): PipeNode[] {
  if (ctrl.length < 3 || segs < 2) return ctrl;
  const curve = new THREE.CatmullRomCurve3(
    ctrl.map((c) => c.p),
    false,
    'centripetal'
  );
  const m = ctrl.length - 1;
  const out: PipeNode[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const f = t * m;
    const k = Math.min(m - 1, Math.floor(f));
    const u = f - k;
    out.push(N(curve.getPoint(t), ctrl[k].w + (ctrl[k + 1].w - ctrl[k].w) * u, ctrl[k].h + (ctrl[k + 1].h - ctrl[k].h) * u));
  }
  return out;
}

// =====================================================================================
// Seat collar, post, saddle
// =====================================================================================
export function buildSaddle(ctx: BuildCtx, g: Geom, frame: PartSet): SaddleOut {
  const d = ctx.d;
  const hero = ctx.hero;
  const sd = g.seatDir;
  const sec = secRound(hero ? 10 : 6);
  const top = g.seatTop;
  // Collar: the one anodised part every bike has.
  frame.metal.pipe([N(top.clone().addScaledVector(sd, -0.014), 0.0238, 0.0238), N(top.clone().addScaledVector(sd, 0.004), 0.0238, 0.0238)], sec, ctx.accent);
  if (hero) {
    const back = v3(0, -sd.z, sd.y).multiplyScalar(-1);
    const bp = top.clone().addScaledVector(sd, -0.005).addScaledVector(back, 0.027);
    frame.metal.rod(bp.clone().add(v3(-0.012, 0, 0)), bp.clone().add(v3(0.012, 0, 0)), 0.004, 5, STEEL);
  }
  const show = d.postShow;
  if (d.dropper) {
    frame.metal.pipe([N(top, 0.0158, 0.0158), N(top.clone().addScaledVector(sd, show * 0.5), 0.0158, 0.0158)], sec, DARKER);
    frame.metal.pipe([N(top.clone().addScaledVector(sd, show * 0.5), 0.0178, 0.0178), N(top.clone().addScaledVector(sd, show * 0.5 + 0.008), 0.0168, 0.0168)], sec, DARK);
    frame.metal.pipe([N(top.clone().addScaledVector(sd, show * 0.5 + 0.008), 0.0125, 0.0125), N(top.clone().addScaledVector(sd, show + 0.006), 0.0125, 0.0125)], sec, '#2f3238', { capStart: false });
  } else {
    frame.metal.pipe([N(top, 0.0138, 0.0138), N(top.clone().addScaledVector(sd, show + 0.006), 0.0138, 0.0138)], sec, d.kind === 'dj' ? SILVER : DARKER, { capStart: false });
  }
  const clamp = top.clone().addScaledVector(sd, show + 0.012);
  const tilt = -d.saddleTilt; // rotation about X: negative lifts the nose (+Z)
  // Saddle sits behind the clamp a touch, as it does on a slack seat tube.
  const saddleC = clamp.clone().add(v3(0, 0.021, -0.012));
  const tiltQ = new THREE.Quaternion().setFromAxisAngle(XA, tilt);
  const place = (p: THREE.Vector3): THREE.Vector3 => p.applyQuaternion(tiltQ).add(saddleC);
  // Clamp head: a cradle under the rails with two bolts, on the post's head.
  const railY = -0.01;
  frame.metal.pipe([N(place(v3(0, railY - 0.004, -0.026)), 0.0235, 0.0075), N(place(v3(0, railY - 0.004, 0.026)), 0.0235, 0.0075)], secOct(0.5), DARK);
  if (hero) {
    // Upper clamp plates over each rail, and the two bolts.
    for (const s of [-1, 1]) frame.metal.box(...place(v3(s * 0.021, railY + 0.0045, 0)).toArray(), 0.011, 0.004, 0.034, '#4a505a', tilt, 0, 0);
    for (const z of [-0.019, 0.019]) frame.metal.rod(place(v3(0, railY - 0.026, z)), place(v3(0, railY - 0.008, z)), 0.0035, 5, STEEL);
  }
  // Rails: out of the tail, flat through the clamp, up into the nose.
  for (const s of [-1, 1]) {
    const r0 = place(v3(s * 0.034, 0.008, -0.092));
    const r1 = place(v3(s * 0.022, railY, -0.05));
    const r2 = place(v3(s * 0.021, railY, 0.045));
    const r3 = place(v3(s * 0.011, 0.004, 0.108));
    const sr = secRound(hero ? 5 : 3);
    frame.metal.pipe([N(r0, 0.0035, 0.0035), N(r1, 0.0035, 0.0035), N(r2, 0.0035, 0.0035), N(r3, 0.0035, 0.0035)], sr, STEEL, { capStart: false, capEnd: false });
  }
  // Shell: kicked-up tail with drooping wings, a waist, a dropped nose and a relief channel.
  // Stations from tail to nose: z, half-width, top height at the shoulders, edge droop, depth, channel depth.
  const stations: Array<[number, number, number, number, number, number]> = [
    [-0.136, 0.04, 0.034, 0.005, 0.011, 0],
    [-0.116, 0.066, 0.031, 0.01, 0.015, 0.002],
    [-0.072, 0.072, 0.0245, 0.015, 0.017, 0.0045],
    [-0.018, 0.055, 0.0195, 0.014, 0.017, 0.005],
    [0.04, 0.033, 0.0195, 0.012, 0.016, 0.004],
    [0.09, 0.024, 0.0185, 0.011, 0.015, 0.002],
    [0.124, 0.019, 0.0125, 0.009, 0.012, 0],
    [0.138, 0.011, 0.0045, 0.005, 0.007, 0],
  ];
  const used = hero ? stations : [stations[0], stations[2], stations[4], stations[7]];
  const rings = used.map(([z, w, top, droop, depth, chan]) =>
    [
      v3(-0.2 * w, top - chan * 1.3, z),
      v3(0.2 * w, top - chan * 1.3, z),
      v3(0.62 * w, top, z),
      v3(w, top - droop, z),
      v3(0.74 * w, top - droop - depth * 0.5, z),
      v3(0.3 * w, top - depth, z),
      v3(-0.3 * w, top - depth, z),
      v3(-0.74 * w, top - droop - depth * 0.5, z),
      v3(-w, top - droop, z),
      v3(-0.62 * w, top, z),
    ].map((p) => place(p))
  );
  const coverCol = new THREE.Color('#3b3d44');
  const chanCol = new THREE.Color('#1e1f23');
  const edgeCol = new THREE.Color('#5a5e68');
  const underCol = new THREE.Color('#25262b');
  const facetCols = [chanCol, coverCol, coverCol, edgeCol, underCol, underCol, underCol, edgeCol, coverCol, coverCol];
  const nRing = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    const ref = r0[5].clone().add(r1[1]).multiplyScalar(0.5);
    for (let k = 0; k < nRing; k++) {
      const k2 = (k + 1) % nRing;
      // The scuff guards at the back corners carry the accent.
      const col = hero && i === 0 && (k === 3 || k === 7) ? ctx.accent : facetCols[k];
      frame.matte.quad(r0[k], r0[k2], r1[k2], r1[k], col, ref);
    }
  }
  for (const ring of [rings[0], rings[rings.length - 1]]) {
    const c = new THREE.Vector3();
    for (const p of ring) c.add(p);
    c.multiplyScalar(1 / nRing);
    for (let k = 0; k < nRing; k++) frame.matte.tri(c, ring[k], ring[(k + 1) % nRing], edgeCol, saddleC);
  }
  // Highest point of the shell (the kicked-up tail, or the nose of a tilted saddle): the rider
  // keeps clear of this height everywhere over the saddle.
  let topY = -Infinity;
  for (const ring of rings) for (const p of ring) topY = Math.max(topY, p.y);
  const saddleTop = v3(0, topY, saddleC.z);
  return { saddleTop, saddleC, halfLen: 0.136 * Math.cos(tilt), halfWidth: 0.072 };
}

// =====================================================================================
// Rear end
// =====================================================================================
/** Chainstays, seatstays (hardtails), dropouts, axle. Built in swingarm space (origin = pivot). */
export function buildRearEnd(ctx: BuildCtx, g: Geom, paint: Paint, arm: PartSet): void {
  const d = ctx.d;
  const hero = ctx.hero;
  const L = (p: THREE.Vector3): THREE.Vector3 => p.clone().sub(g.pivot);
  const axle = L(g.rearAxle);
  const round = d.tubes === 'round';
  const secCS: Section = round ? secRound(hero ? 8 : 6) : secOct(0.5);
  const secSS: Section = round ? secRound(hero ? 8 : 6) : secOct(0.45);
  const dropX = g.hubHalfR + 0.0015;
  const outX = dropX + 0.008;
  const horiz = d.kind === 'dj';

  if (!g.fs) {
    const bbL = L(g.bb);
    for (const s of [-1, 1]) {
      const c0 = bbL.clone().add(v3(s * 0.036, 0.002, -0.024));
      const c1 = bbL.clone().add(v3(s * 0.046, (axle.y - bbL.y) * 0.2, -0.092));
      const c2 = bbL.clone().add(v3(s * 0.066, (axle.y - bbL.y) * 0.5, (axle.z - bbL.z) * 0.5));
      const c3 = axle.clone().add(v3(s * (dropX + 0.002), -0.002, 0.016));
      const h0 = round ? 0.011 : 0.015;
      const h1 = round ? 0.009 : 0.011;
      const w = round ? 0.0095 : 0.0085;
      paint.pipe(arm.paint, [N(c0, w, h0), N(c1, w, h0), N(c2, w, (h0 + h1) / 2), N(c3, round ? h1 : w * 0.9, h1)], secCS, false, {
        // Drive-side stay wears a slap guard on top.
        facetColor: s < 0 && !round ? (seg, facet) => (seg >= 1 && facet >= 1 && facet <= 3 ? DARKER : null) : undefined,
      });
      const stJoin = d.kind === 'dj' ? d.ttJoin - 0.03 : 0.73;
      const J = L(g.seatBase.clone().addScaledVector(g.seatDir, d.seatLen * stJoin));
      const s0 = axle.clone().add(v3(s * (dropX + 0.002), 0.02, 0.014));
      // The stays stand off the seat tube on a short bridge, so the tyre's shoulders clear them.
      const s2 = J.clone().add(v3(s * 0.034, 0.0, -0.012));
      const s1 = s0.clone().lerp(s2, 0.58).setX(s * 0.052).add(v3(0, round ? 0 : 0.012, round ? 0 : -0.006));
      const ws = round ? 0.008 : 0.0072;
      const ssCtrl = [N(s0, ws, round ? ws : 0.0098), N(s1, ws, round ? ws : 0.0098), N(s2, ws, round ? ws : 0.0088)];
      paint.pipe(arm.paint, hero && !round ? sweep(ssCtrl, 4) : ssCtrl, secSS, false);
    }
    // Chainstay yoke behind the shell, seatstay bridge under the seat tube junction.
    const yz = bbL.clone().add(v3(0, 0.006, -0.046));
    arm.paint.rod(v3(-0.042, yz.y, yz.z), v3(0.042, yz.y, yz.z), 0.0085, hero ? 6 : 4, paint.at(g.bb), false);
    {
      const stJoin = d.kind === 'dj' ? d.ttJoin - 0.03 : 0.73;
      const J = L(g.seatBase.clone().addScaledVector(g.seatDir, d.seatLen * stJoin)).add(v3(0, 0, -0.012));
      arm.paint.rod(v3(-0.04, J.y, J.z), v3(0.04, J.y, J.z), round ? 0.0085 : 0.0095, hero ? 6 : 4, paint.at(g.seatTop));
    }
  } else {
    const hp = g.layout === 'highpivot';
    for (const s of [-1, 1]) {
      const c0 = v3(s * 0.05, 0, 0);
      const c1 = v3(s * 0.066, axle.y * 0.45 + (hp ? 0.02 : 0.006), axle.z * 0.45);
      const c2 = axle.clone().add(v3(s * (dropX + 0.002), 0.004, 0.016));
      const csCtrl = [N(c0, 0.0095, hp ? 0.027 : 0.022), N(c1, 0.009, hp ? 0.021 : 0.017), N(c2, 0.008, hp ? 0.014 : 0.012)];
      paint.pipe(arm.paint, hero ? sweep(csCtrl, 4) : csCtrl, secCS, false, {
        facetColor: s < 0 ? (_seg, facet) => (facet >= 1 && facet <= 3 ? DARKER : null) : undefined,
      });
    }
    // Yoke between the stays, tucked between seat tube and tyre.
    const yk = v3(0, axle.y * 0.1, axle.z * 0.1);
    arm.paint.rod(v3(-0.052, yk.y, yk.z), v3(0.052, yk.y, yk.z), 0.0105, hero ? 6 : 4, paint.at(g.pivot), false);
    // Main pivot axle with anodised caps.
    arm.metal.rod(v3(-0.06, 0, 0), v3(0.06, 0, 0), 0.0155, hero ? 10 : 6, DARK, false);
    for (const s of [-1, 1]) capX(arm.metal, v3(), s * 0.0595, s * 0.066, 0.0135, hero ? 10 : 6, ctx.accent);
  }

  // ---- Dropouts ---------------------------------------------------------------------------------
  const stay = g.linkage ? L(g.linkage.stayPivot) : null;
  for (const s of [-1, 1]) {
    const circles: Array<[number, number, number]> = horiz
      ? [
          [-0.04, 0, 0.016],
          [0.022, 0.002, 0.019],
        ]
      : [
          [0, 0, 0.02],
          [0.022, 0.006, 0.015],
        ];
    if (stay) circles.push([stay.z - axle.z, stay.y - axle.y, 0.014]);
    else if (!horiz) circles.push([0.012, 0.022, 0.012]);
    const outline = hullOutline(circles, hero ? 6 : 4);
    sidePlate(arm.paint, outline, axle, s * dropX, s * outX, paint.at(g.rearAxle));
    if (horiz) {
      // Track-end slot.
      const sl: Array<[number, number]> = [
        [-0.05, -0.006],
        [0.004, -0.006],
        [0.004, 0.006],
        [-0.05, 0.006],
      ];
      sidePlate(arm.metal, sl, axle, s * (outX + 0.0006), s * (outX + 0.0007), DARKER, { walls: false });
    }
    if (stay && hero) capX(arm.metal, stay, s * (outX - 0.001), s * (outX + 0.006), 0.008, 6, STEEL);
  }
  // Derailleur hanger (drive side) hangs below the axle.
  if (d.gears !== 'single') {
    sidePlate(
      arm.metal,
      hullOutline(
        [
          [0, -0.004, 0.012],
          [-0.006, -0.03, 0.009],
        ],
        5
      ),
      axle,
      -(outX - 0.001),
      -(outX + 0.004),
      DARK
    );
  }
  // Through-axle: flush on the disc side, lever stub on the drive side.
  arm.metal.rod(v3(-(outX + 0.004), axle.y, axle.z), v3(outX + 0.002, axle.y, axle.z), 0.0075, hero ? 8 : 5, DARK);
  if (hero) capX(arm.metal, axle, outX + 0.002, outX + 0.007, 0.011, 6, STEEL);
}

// =====================================================================================
// Linkage: seatstays + rocker (full suspension)
// =====================================================================================
export interface LinkOut {
  stays: THREE.Group;
  rocker: THREE.Group;
}

export function buildLinkage(ctx: BuildCtx, g: Geom, paint: Paint, frame: PartSet): LinkOut | null {
  const lk = g.linkage;
  if (!lk) return null;
  const hero = ctx.hero;
  const dropX = g.hubHalfR + 0.0015;
  const S = lk.stayPivot;
  const R = lk.rockerRear;
  const P = lk.rockerPivot;
  const E = lk.rockerEye;
  // Plates stand clear of the tyre: at full travel the rocker's tail reaches in beside the tread.
  const rockX0 = 0.04;
  const rockX1 = 0.048;

  // Seatstays: modelled in chassis space, then moved into the link's own frame (origin S, +Y to R).
  const stays = new THREE.Group();
  const st = new PartSet();
  for (const s of [-1, 1]) {
    const a = S.clone().setX(s * (dropX - 0.012));
    const up = v3(0, R.z - S.z, -(R.y - S.y)).normalize().multiplyScalar(R.z - S.z > 0 ? 0.013 : -0.013);
    const m = S.clone().lerp(R, 0.52).setX(s * (rockX1 + 0.019)).add(up.y < 0 ? up.multiplyScalar(-1) : up);
    const b = R.clone().setX(s * (rockX1 + 0.009));
    const stCtrl = [N(a, 0.0078, 0.013), N(m, 0.0078, 0.0115), N(b, 0.0078, 0.01)];
    paint.pipe(st.paint, hero ? sweep(stCtrl, 4) : stCtrl, secOct(0.5), false);
  }
  // Bridge over the tyre... the stays are braced where they clear it, just behind the rocker.
  {
    const br = S.clone().lerp(R, 0.93);
    st.paint.rod(v3(-(rockX1 + 0.012), br.y, br.z), v3(rockX1 + 0.012, br.y, br.z), 0.0075, hero ? 6 : 4, paint.at(R), false);
  }
  {
    const y = R.clone().sub(S).normalize();
    const z = new THREE.Vector3().crossVectors(XA, y);
    const m = new THREE.Matrix4().makeBasis(XA, y, z).setPosition(S).invert();
    st.applyMatrix(m);
  }
  finish(ctx, st, stays);

  // Rocker: two plates around the seat tube, pivots capped.
  const rocker = new THREE.Group();
  const rk = new PartSet();
  const rel = (p: THREE.Vector3): [number, number] => [p.z - P.z, p.y - P.y];
  const [rz, ry] = rel(R);
  const [ez, ey] = rel(E);
  const outline = hullOutline(
    [
      [0, 0, 0.019],
      [rz, ry, 0.014],
      [ez, ey, 0.0145],
    ],
    hero ? 8 : 5
  );
  const linkCol = paint.pattern === 'solid' || paint.pattern === 'racing' ? paint.primary : paint.at(P);
  for (const s of [-1, 1]) {
    sidePlate(rk.paint, outline, v3(), s * rockX0, s * rockX1, linkCol);
    if (hero) {
      capX(rk.metal, v3(0, ry, rz), s * (rockX1 - 0.001), s * (rockX1 + 0.005), 0.0075, 6, STEEL);
      capX(rk.metal, v3(0, ey, ez), s * (rockX1 - 0.001), s * (rockX1 + 0.005), 0.0075, 6, STEEL);
    }
    capX(rk.metal, v3(), s * (rockX1 - 0.001), s * (rockX1 + 0.006), 0.012, hero ? 10 : 6, ctx.accent);
  }
  // Cross pins at the rear and shock pivots.
  rk.metal.rod(v3(-rockX0, ey, ez), v3(rockX0, ey, ez), 0.006, hero ? 6 : 4, DARK, false);
  finish(ctx, rk, rocker);
  rocker.position.copy(P);

  // Rocker pivot boss on the seat tube.
  frame.paint.rod(v3(-rockX0 + 0.001, P.y, P.z), v3(rockX0 - 0.001, P.y, P.z), 0.0165, hero ? 10 : 6, paint.at(P), false);
  return { stays, rocker };
}

// =====================================================================================
// Shock
// =====================================================================================
export interface ShockOut {
  body: THREE.Group;
  shaft: THREE.Group;
  coil: THREE.Mesh | null;
  restLen: number;
  bodyLen: number;
  coilRestLen: number;
  coilSeatBody: number;
  coilSeatShaft: number;
}

export function buildShock(ctx: BuildCtx, g: Geom, paint: Paint, frame: PartSet): ShockOut | null {
  const lk = g.linkage;
  if (!lk) return null;
  const hero = ctx.hero;
  const lv = ctx.lvShock;
  const F = g.frameEye;
  const E = lk.rockerEye;
  const restLen = F.distanceTo(E);
  // Downhill bikes run a coil at every level; the others earn one at level 3.
  const coilShock = ctx.d.kind === 'dh' || lv >= 3;
  const piggy = lv >= 2;
  const side = g.layout === 'toptube' ? -1 : 1; // which way the reservoir hangs (local Z)
  const segs = hero ? 10 : 6;
  const sec = secRound(segs);
  const Y = (y: number, z = 0): THREE.Vector3 => v3(0, y, z);

  // ---- Frame mount tabs --------------------------------------------------------------------------
  {
    const dir = E.clone().sub(F).normalize();
    const nrm = v3(0, dir.z, -dir.y); // perpendicular in the bike plane
    // Reach from the eye to the nearest main tube: under the top tube, or onto the down tube.
    const toTube = g.layout === 'toptube' ? nrm.clone().multiplyScalar(nrm.y > 0 ? 1 : -1) : v3(0, -1, 0.25).normalize();
    const reach = g.layout === 'toptube' ? 0.062 : 0.05;
    const foot = F.clone().addScaledVector(toTube, reach);
    const a = foot.clone().addScaledVector(dir, 0.022);
    const b = foot.clone().addScaledVector(dir, -0.03);
    const outline = hullOutline(
      [
        [F.z, F.y, 0.0125],
        [a.z, a.y, 0.004],
        [b.z, b.y, 0.004],
      ],
      hero ? 5 : 3
    );
    for (const s of [-1, 1]) sidePlate(frame.paint, outline, v3(), s * 0.0135, s * 0.0195, paint.at(F));
    frame.metal.rod(v3(-0.024, F.y, F.z), v3(0.024, F.y, F.z), 0.0055, hero ? 6 : 4, STEEL);
  }

  const bodyLen = restLen * (coilShock ? 0.5 : 0.56);
  const body = new THREE.Group();
  const b = new PartSet();
  const shaft = new THREE.Group();
  const sh = new PartSet();
  const dark = lv === 1 ? '#30343a' : DARKER;

  // Eyelets
  b.metal.rod(v3(-0.0125, 0, 0), v3(0.0125, 0, 0), 0.0125, hero ? 8 : 6, DARK);
  sh.metal.rod(v3(-0.0125, 0, 0), v3(0.0125, 0, 0), 0.0125, hero ? 8 : 6, DARK);

  let coil: THREE.Mesh | null = null;
  let coilRestLen = 0.1;
  const coilSeatBody = restLen * 0.2;
  const coilSeatShaft = 0.03;
  if (coilShock) {
    // Damper body + threaded preload collar; slim steel shaft; helical spring between the seats.
    b.metal.pipe([N(Y(0.01), 0.016, 0.016), N(Y(0.022), 0.0185, 0.0185), N(Y(bodyLen), 0.0185, 0.0185)], sec, dark);
    b.metal.pipe([N(Y(coilSeatBody - 0.008), 0.031, 0.031), N(Y(coilSeatBody), 0.031, 0.031)], sec, lv >= 2 ? ctx.accent : STEEL);
    sh.metal.pipe([N(Y(0.01), 0.0075, 0.0075), N(Y(restLen * 0.62), 0.0075, 0.0075)], secRound(hero ? 6 : 4), lv >= 3 ? GOLD : SILVER, { capStart: false });
    sh.metal.pipe([N(Y(coilSeatShaft - 0.008), 0.031, 0.031), N(Y(coilSeatShaft), 0.03, 0.03)], sec, DARK);
    sh.metal.pipe([N(Y(coilSeatShaft), 0.014, 0.014), N(Y(coilSeatShaft + 0.016), 0.012, 0.012)], secRound(6), DARKER); // bottom-out bumper

    coilRestLen = restLen - coilSeatBody - coilSeatShaft;
    const cb = new GeoBuilder();
    const turns = hero ? 6.5 : 4;
    const per = hero ? 10 : 5;
    const steps = Math.round(turns * per);
    const rCoil = 0.0245;
    const wire = 0.0052;
    const nodes: PipeNode[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2;
      // Closed, ground ends: the first and last half-turn lie flat.
      const lift = Math.min(1, Math.max(0, (t * turns - 0.5) / (turns - 1)));
      nodes.push(N(v3(Math.cos(a) * rCoil, wire + lift * (coilRestLen - 2 * wire), Math.sin(a) * rCoil), wire, wire));
    }
    const springCol = ctx.d.kind === 'dh' && lv === 1 ? new THREE.Color('#d8d8d2') : ctx.accent;
    cb.pipe(nodes, secRound(3), springCol, { hint: YA });
    const geo = cb.build();
    ctx.geos.push(geo);
    ctx.tris += cb.triangles;
    coil = new THREE.Mesh(geo, ctx.mats.metal);
    coil.castShadow = true;
    coil.position.y = coilSeatShaft;
    shaft.add(coil);
  } else {
    // Air shock: fat can with a sleeve step, damper body sliding into it.
    const canR = lv >= 2 ? 0.0255 : 0.0235;
    b.metal.pipe([N(Y(0.01), 0.017, 0.017), N(Y(0.024), canR, canR), N(Y(bodyLen * 0.62), canR, canR), N(Y(bodyLen * 0.66), canR - 0.003, canR - 0.003), N(Y(bodyLen), canR - 0.003, canR - 0.003)], sec, [dark, dark, DARK, dark]);
    b.metal.pipe([N(Y(bodyLen), canR - 0.001, canR - 0.001), N(Y(bodyLen + 0.006), canR - 0.004, canR - 0.004)], sec, lv >= 2 ? ctx.accent : STEEL, { capStart: false });
    const stCol = lv === 1 ? SILVER : '#25282d';
    sh.metal.pipe([N(Y(0.012), 0.0165, 0.0165), N(Y(restLen * 0.6), 0.0165, 0.0165)], sec, stCol, { capStart: false, capEnd: false });
    sh.metal.pipe([N(Y(0.008), 0.019, 0.019), N(Y(0.02), 0.019, 0.019)], sec, DARK);
    if (hero) {
      // Sag o-ring.
      sh.metal.pipe([N(Y(restLen * 0.3), 0.0178, 0.0178), N(Y(restLen * 0.3 + 0.003), 0.0178, 0.0178)], secRound(8), lv >= 2 ? ctx.accent : DARKER, { capStart: false, capEnd: false });
    }
  }
  if (piggy) {
    // Piggyback reservoir beside the head of the body, bridged to it.
    const z = side * 0.041;
    const r0 = 0.004;
    const r1 = Math.min(bodyLen * 0.92, 0.1);
    b.metal.pipe([N(Y(r0, z), 0.0155, 0.0155), N(Y(r1, z), 0.0155, 0.0155)], sec, dark);
    b.metal.pipe([N(Y(r1, z), 0.0165, 0.0165), N(Y(r1 + 0.009, z), 0.0135, 0.0135)], sec, ctx.accent, { capStart: false });
    b.metal.pipe([N(Y(0.014, 0), 0.012, 0.012), N(Y(0.014, z), 0.012, 0.012)], secOct(0.5), dark, { hint: XA });
  } else if (hero) {
    // Rebound dial on the head.
    b.metal.rod(v3(0.0125, 0.012, 0), v3(0.019, 0.012, 0), 0.006, 6, lv >= 2 ? ctx.accent : '#b33a2e');
  }
  finish(ctx, b, body);
  finish(ctx, sh, shaft);
  return { body, shaft, coil, restLen, bodyLen, coilRestLen, coilSeatBody, coilSeatShaft };
}
