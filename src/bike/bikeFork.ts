import * as THREE from 'three';
import { BuildCtx, DARK, DARKER, GOLD, PartSet, STEEL, finish } from './bikeKit';
import { CUP, Geom, headPorts } from './bikeGeom';
import { FlexHoses, Strand, buildFlexHoses } from './bikeHose';
import { Paint } from './bikePaint';
import { N, sidePlate, sweep } from './bikeFrame';
import { ColorArg, GeoBuilder, PipeNode, SEC_BOX, hullOutline, secOct, secRound, v3 } from './geo';

const XA = v3(1, 0, 0);
const YA = v3(0, 1, 0);
const ZA = v3(0, 0, 1);

/** Smooth hose / cable through control points. */
export function hose(b: GeoBuilder, pts: THREE.Vector3[], r: number, sides: number, color: ColorArg, samples: number): void {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const nodes: PipeNode[] = curve.getPoints(samples).map((p) => N(p, r, r));
  b.pipe(nodes, secRound(sides), color, { hint: YA, capStart: false, capEnd: false });
}

/**
 * Brake caliper straddling a rotor. `c` is its centre, `tan` the rotor's direction of travel there
 * (unit, in the wheel plane), `out` the radial direction. More pistons and colour with level.
 */
export function buildCaliper(ctx: BuildCtx, b: GeoBuilder, c: THREE.Vector3, tan: THREE.Vector3, out: THREE.Vector3): void {
  const lv = ctx.lvBrakes;
  const hero = ctx.hero;
  const len = lv === 1 ? 0.026 : 0.034;
  const col = lv >= 3 ? ctx.accent : lv === 2 ? '#30343a' : DARK;
  const a = c.clone().addScaledVector(tan, -len);
  const e = c.clone().addScaledVector(tan, len);
  if (!hero) {
    b.pipe([N(a.clone().addScaledVector(out, 0.003), 0.019, 0.016), N(e.clone().addScaledVector(out, 0.003), 0.019, 0.016)], secOct(0.55), col);
    return;
  }
  // Two halves with the rotor slot between them.
  for (const s of [-1, 1]) {
    const off = v3(s * 0.0115, 0, 0);
    b.pipe([N(a.clone().add(off), 0.0085, 0.014), N(c.clone().add(off).addScaledVector(out, 0.003), 0.0095, 0.016), N(e.clone().add(off), 0.0085, 0.014)], secOct(0.55), col);
  }
  // Bridge over the top of the rotor.
  b.pipe([N(a.clone().addScaledVector(out, 0.012).addScaledVector(tan, 0.004), 0.018, 0.005), N(e.clone().addScaledVector(out, 0.012).addScaledVector(tan, -0.004), 0.018, 0.005)], secOct(0.6), col);
  if (hero) {
    // Piston caps on the outer face, and the pad retaining pin.
    const pist = lv === 1 ? [0] : [-0.5, 0.5];
    for (const t of pist) {
      const p = c.clone().addScaledVector(tan, t * len * 0.95);
      b.rod(p.clone().add(v3(0.019, 0, 0)), p.clone().add(v3(0.024, 0, 0)), lv === 1 ? 0.0095 : 0.008, 6, lv >= 3 ? DARK : STEEL);
    }
    if (lv >= 3) {
      // Finned pads stick up through the bridge.
      for (const t of [-0.45, 0, 0.45]) {
        const p = c.clone().addScaledVector(tan, t * len).addScaledVector(out, 0.021);
        b.box(p.x, p.y, p.z, 0.02, 0.008, 0.0035, STEEL, Math.atan2(tan.y, tan.z) * -1, 0, 0);
      }
    }
  }
}

export interface SteerOut {
  steerTilt: THREE.Group;
  steerSpin: THREE.Group;
  forkLower: THREE.Group;
  barGroup: THREE.Group;
  leverL: THREE.Group;
  leverR: THREE.Group;
  hoses: FlexHoses | null;
  /** Chassis-space contact points at zero steer. */
  gripL: THREE.Vector3;
  gripR: THREE.Vector3;
  gripAxisL: THREE.Vector3;
  gripAxisR: THREE.Vector3;
  leverPadL: THREE.Vector3;
  leverPadR: THREE.Vector3;
  leverPivotL: THREE.Vector3;
  leverPivotR: THREE.Vector3;
  /** Where the front wheel goes (forkLower space). */
  wheelPos: THREE.Vector3;
}

export const GRIP_RADIUS = 0.016;
export const GRIP_LEN = 0.13;

export function buildSteering(ctx: BuildCtx, g: Geom, paint: Paint, chassis: THREE.Group): SteerOut {
  const d = ctx.d;
  const hero = ctx.hero;
  const lvF = ctx.lvFork;
  const lvB = ctx.lvBrakes;
  const st = d.stanchionR;
  const sx = d.forkHalf;
  const legZ = g.legZ;
  const travel = g.travelF;
  const a2c = g.a2c;
  const yHT = CUP + d.headLen;
  const round = secRound(hero ? 10 : 8);

  const steerTilt = new THREE.Group();
  steerTilt.position.copy(g.crown);
  steerTilt.rotation.x = -g.rake;
  const steerSpin = new THREE.Group();
  steerTilt.add(steerSpin);
  chassis.add(steerTilt);

  const upper = new PartSet();
  const stanchionCol = lvF === 1 ? '#b9bfc7' : lvF === 2 ? '#24272c' : GOLD;
  const dial = lvF >= 2 ? ctx.accent : new THREE.Color('#3a6fb0');

  // ---- Crown(s): a forged arch, deepest at the steerer, clamping each leg -------------------------
  const crownAt = (yc: number, hh: number, top: boolean): void => {
    const zc = legZ * 0.45;
    const nodes: PipeNode[] = [];
    const xs = hero ? [-(sx + st + 0.007), -sx, -sx * 0.5, 0, sx * 0.5, sx, sx + st + 0.007] : [-(sx + st + 0.007), -sx, 0, sx, sx + st + 0.007];
    for (const x of xs) {
      const ax = Math.abs(x);
      const atLeg = ax > sx * 0.75;
      const end = ax > sx + 0.001;
      const k = Math.min(1, ax / sx); // 0 at the steerer, 1 at the legs
      // The lower crown is deepest at the steerer and droops a little to the leg clamps.
      const y = top ? yc : yc + (1 - k) * 0.002 - (atLeg ? 0.004 : 0);
      const z = legZ * k + zc * (1 - k);
      const halfH = end ? hh * 0.62 : atLeg ? hh : hh * (top ? 0.9 : 1.08);
      const halfD = end ? st * 0.7 : atLeg ? st + 0.0085 : 0.027 - 0.004 * k;
      nodes.push(N(v3(x, y, z), halfH, halfD));
    }
    upper.metal.pipe(nodes, secOct(0.55), DARK, { hint: YA });
  };
  const crownH = 0.017;
  crownAt(-0.019, crownH, false);
  const legTop = g.dc ? yHT + CUP + 0.014 + 0.0125 + 0.006 : -0.004;
  const stanBottom = -(0.036 + travel + 0.012 + 0.1);
  for (const s of [-1, 1]) {
    upper.metal.pipe([N(v3(s * sx, legTop, legZ), st, st), N(v3(s * sx, stanBottom, legZ), st, st)], round, stanchionCol, { capEnd: false });
    // Top caps: damper dial on the rider's right, air cap on the left.
    const capY = legTop;
    upper.metal.pipe([N(v3(s * sx, capY, legZ), st * 0.78, st * 0.78), N(v3(s * sx, capY + 0.007, legZ), st * 0.62, st * 0.62)], secRound(hero ? 8 : 6), s < 0 ? dial : DARKER, { capStart: false });
  }

  const clampPt = v3();
  let yStemTop = 0;
  if (g.dc) {
    // Upper crown wraps the legs above the head tube; the stem bolts straight onto it.
    const yUp = yHT + CUP + 0.014;
    crownAt(yUp, 0.0125, true);
    upper.metal.lathe(
      [
        [0.03, yHT],
        [0.03, yHT + 0.005],
        [0.021, yHT + CUP],
      ],
      hero ? 12 : 8,
      DARK,
      v3(),
      'y'
    );
    const yBar = yUp + 0.034;
    const zBar = d.stemLen;
    // Direct-mount stem: two cheeks rising from the crown to the bar.
    for (const s of [-1, 1]) {
      const out = hullOutline(
        [
          [0.004, yUp + 0.012, 0.012],
          [zBar - 0.006, yUp + 0.012, 0.01],
          [zBar, yBar, 0.0225],
        ],
        hero ? 7 : 4
      );
      upper.metal.plate(out, v3(), ZA, YA, -s * 0.017, -s * 0.03, DARK);
    }
    // Bar clamp between the cheeks, with its cap.
    upper.metal.rod(v3(-0.03, yBar, zBar), v3(0.03, yBar, zBar), 0.0215, hero ? 10 : 6, '#2c2f35');
    clampPt.set(0, yBar, zBar);
    yStemTop = yUp + 0.0125;
    // Steerer top nut.
    upper.metal.pipe([N(v3(0, yStemTop, 0), 0.016, 0.016), N(v3(0, yStemTop + 0.006, 0), 0.014, 0.014)], secRound(6), ctx.accent, { capStart: false });
  } else {
    // Headset cover, spacers, stem.
    upper.metal.lathe(
      [
        [0.0285, yHT],
        [0.0285, yHT + 0.004],
        [0.0195, yHT + CUP],
      ],
      hero ? 12 : 8,
      DARK,
      v3(),
      'y'
    );
    const y0 = yHT + CUP;
    const y1 = y0 + d.spacers;
    if (d.spacers > 0.001) {
      const count = Math.max(1, Math.round(d.spacers / 0.005));
      const prof: Array<[number, number]> = [];
      for (let i = 0; i <= count; i++) prof.push([0.0185, y0 + (d.spacers * i) / count]);
      upper.metal.lathe(prof, hero ? 10 : 6, DARKER, v3(), 'y', { facetColor: (f) => (f % 2 === 0 ? '#2d3035' : DARKER) });
    }
    const sh = 0.04;
    const yMid = y1 + sh / 2;
    // Machined stem: the top flat and its chamfers are cut bright, the sides stay anodised black.
    const machined = hero ? (_seg: number, facet: number): string | null => (facet === 2 ? '#626a76' : facet === 1 || facet === 3 ? '#474d57' : null) : undefined;
    const zBar = d.stemLen;
    // Steerer clamp
    upper.metal.pipe([N(v3(0, y1, 0), 0.0205, 0.0215), N(v3(0, y1 + sh, 0), 0.0205, 0.0215)], secOct(0.6), DARK);
    // Body: waisted between the two clamps
    upper.metal.pipe(
      [N(v3(0, yMid, 0.008), 0.0165, 0.0185), N(v3(0, yMid, zBar * 0.5), 0.0135, 0.0155), N(v3(0, yMid, zBar - 0.012), 0.0175, 0.0195)],
      secOct(0.55),
      DARK,
      { capStart: false, capEnd: false, facetColor: machined }
    );
    // Bar clamp + faceplate
    upper.metal.pipe([N(v3(0, yMid, zBar - 0.014), 0.026, 0.024), N(v3(0, yMid, zBar + 0.006), 0.026, 0.024)], secOct(0.55), DARK, { facetColor: machined });
    upper.metal.pipe([N(v3(0, yMid, zBar + 0.007), 0.0255, 0.0235), N(v3(0, yMid, zBar + 0.021), 0.023, 0.02)], secOct(0.5), '#2c2f35');
    if (hero) {
      for (const bx of [-0.0165, 0.0165]) {
        for (const by of [-0.0145, 0.0145]) {
          upper.metal.rod(v3(bx, yMid + by, zBar + 0.018), v3(bx, yMid + by, zBar + 0.0245), 0.0036, 6, STEEL);
        }
      }
      // Steerer clamp, facing the rider: the slot and its two pinch bolts.
      upper.metal.box(0, yMid, -0.0218, 0.0026, sh - 0.004, 0.0012, DARKER);
      for (const by of [-0.011, 0.011]) upper.metal.rod(v3(-0.0135, yMid + by, -0.0245), v3(0.0135, yMid + by, -0.0245), 0.0038, 6, STEEL);
    }
    if (hero) {
      // The house mark on top of the bar clamp: it is in the rider's view for the whole ride.
      paint.mark(upper.metal, v3(-0.0115, yMid + 0.024, zBar - 0.0105), XA, ZA, YA, 0.0058, ctx.accent);
    }
    // Top cap + bolt
    upper.metal.pipe([N(v3(0, y1 + sh, 0), 0.017, 0.017), N(v3(0, y1 + sh + 0.005, 0), 0.0145, 0.0145)], secRound(hero ? 10 : 6), ctx.accent, { capStart: false });
    if (hero) {
      upper.metal.rod(v3(0, y1 + sh + 0.005, 0), v3(0, y1 + sh + 0.0075, 0), 0.0045, 6, STEEL);
      // Cap mark: the three bars again, small, on the rider's side of the bolt.
      const ink = ctx.accent.getHSL({ h: 0, s: 0, l: 0 }).l > 0.55 ? DARKER : '#f4f3ee';
      paint.mark(upper.metal, v3(-0.0066, y1 + sh + 0.005, -0.0108), XA, ZA, YA, 0.0036, ink);
    }
    clampPt.set(0, yMid, zBar);
    yStemTop = y1 + sh;
  }

  // ---- Handlebar (world-aligned frame at the stem clamp) -------------------------------------------
  const barGroup = new THREE.Group();
  barGroup.position.copy(clampPt);
  barGroup.rotation.x = g.rake;
  steerSpin.add(barGroup);
  const rakeQ = new THREE.Quaternion().setFromAxisAngle(XA, g.rake);
  /** barGroup space -> steerSpin space. */
  const toSpin = (p: THREE.Vector3): THREE.Vector3 => p.clone().applyQuaternion(rakeQ).add(clampPt);
  /** barGroup space -> chassis space at zero steer. */
  const tiltQ = new THREE.Quaternion().setFromAxisAngle(XA, -g.rake);
  const toChassis = (p: THREE.Vector3): THREE.Vector3 => toSpin(p).applyQuaternion(tiltQ).add(g.crown);
  const dirToChassis = (v: THREE.Vector3): THREE.Vector3 => v.clone(); // rake and -rake cancel: bar axes are chassis axes
  /** steerSpin space -> barGroup space. */
  const rakeInv = rakeQ.clone().invert();
  const fromSpin = (p: THREE.Vector3): THREE.Vector3 => p.clone().sub(clampPt).applyQuaternion(rakeInv);

  const bar = new PartSet();
  const leverL = new THREE.Group();
  const leverR = new THREE.Group();
  const rise = d.barRise;
  const halfW = d.barWidth / 2;
  const riseRun = Math.max(0.05, rise * 1.5);
  const xBend = 0.082;
  const sweepLen = halfW - (xBend + riseRun);
  const upSweep = sweepLen * 0.085;
  const backSweep = sweepLen * 0.15;
  const barSides = hero ? 10 : 6;
  const barSec = secRound(barSides);
  const barCol = '#49505a';
  const out: Partial<SteerOut> = {};
  // Lines that end on the frame are flexible (see bikeHose.ts): they drop from the lever, pass in
  // front of the stem and round the side of the head tube to a port on the down tube.
  const strands: Strand[] = [];
  const ports = headPorts(g, d);
  const toTilt = (p: THREE.Vector3): THREE.Vector3 => p.clone().sub(g.crown).applyAxisAngle(XA, g.rake);
  const portPath = (portChassis: THREE.Vector3, out: number): THREE.Vector3[] => {
    const P = toTilt(portChassis);
    const ps = Math.sign(P.x) || 1;
    return [v3(ps * (0.062 + out), P.y + 0.05, 0.045), v3(ps * (Math.abs(P.x) + 0.014 + out * 0.5), P.y + 0.008, P.z + 0.04), P];
  };

  // Clamp bulge (one piece across the stem)
  bar.metal.pipe([N(v3(-0.06, 0, 0), 0.0125, 0.0125), N(v3(-0.04, 0, 0), 0.0175, 0.0175), N(v3(0.04, 0, 0), 0.0175, 0.0175), N(v3(0.06, 0, 0), 0.0125, 0.0125)], barSec, barCol, { capStart: false, capEnd: false });
  if (hero) {
    // Alignment marks either side of the stem.
    for (const s of [-1, 1]) {
      bar.metal.pipe([N(v3(s * 0.03, 0, 0), 0.0178, 0.0178), N(v3(s * 0.034, 0, 0), 0.0178, 0.0178)], barSec, ctx.accent, { capStart: false, capEnd: false });
    }
  }

  for (const s of [-1, 1]) {
    const b2 = v3(s * 0.06, 0, 0);
    const b3 = v3(s * xBend, 0.001, -0.001);
    const b4 = v3(s * (xBend + riseRun), rise, -0.008);
    const b5 = v3(s * halfW, rise + upSweep, -0.008 - backSweep);
    const dir = b5.clone().sub(b4).normalize();
    const gIn = b5.clone().addScaledVector(dir, -(GRIP_LEN + 0.004));
    const gripC = b5.clone().addScaledVector(dir, -(GRIP_LEN / 2 + 0.004));
    // Bar tube: soften the two bends on the hero model.
    const pts: THREE.Vector3[] = hero
      ? [b2, b3.clone().lerp(b2, 0.35), b3.clone().lerp(b4, 0.2), b4.clone().lerp(b3, 0.2), b4.clone().lerp(b5, 0.06), gIn]
      : [b2, b3, b4, gIn];
    bar.metal.pipe(
      pts.map((p) => N(p, 0.0112, 0.0112)),
      barSec,
      barCol,
      { capStart: false, capEnd: false }
    );

    // Lock-on grip: collar, ribbed rubber, end plug.
    const gSides = hero ? 12 : 6;
    const gSec = secRound(gSides);
    const ribs = hero ? 6 : 1;
    const gNodes: PipeNode[] = [];
    const gCols: ColorArg[] = [];
    for (let i = 0; i <= ribs; i++) {
      gNodes.push(N(gIn.clone().addScaledVector(dir, (GRIP_LEN * i) / ribs), GRIP_RADIUS, GRIP_RADIUS));
      if (i < ribs) gCols.push(i % 2 === 0 ? '#2a2c31' : '#3b3d44');
    }
    bar.matte.pipe(gNodes, gSec, gCols, { capStart: false, capEnd: false });
    bar.metal.pipe([N(gIn.clone().addScaledVector(dir, -0.009), 0.0185, 0.0185), N(gIn, 0.0185, 0.0185)], gSec, ctx.accent);
    bar.metal.pipe([N(b5.clone().addScaledVector(dir, -0.004), 0.0182, 0.0182), N(b5.clone().addScaledVector(dir, 0.001), 0.0182, 0.0182), N(b5.clone().addScaledVector(dir, 0.005), 0.0135, 0.0135)], gSec, [DARK, ctx.accent], { capStart: false });
    if (hero) {
      // Collar pinch bolt, underneath.
      const bp = gIn.clone().addScaledVector(dir, -0.0045).add(v3(0, -0.016, 0.009));
      bar.metal.rod(bp, bp.clone().add(v3(0, -0.004, 0.004)), 0.003, 5, STEEL);
    }

    // ---- Brake lever --------------------------------------------------------------------------------
    // Local axes at the controls: `dir` outboard along the bar, Z forward, Y up.
    const at = (alongOut: number, fwd: number, up: number): THREE.Vector3 => gripC.clone().addScaledVector(dir, alongOut).add(v3(0, up, fwd));
    const pivot = at(-0.105, 0.03, -0.008);
    const pad = at(-0.04, 0.052, -0.014);
    const clampC = at(-0.094, 0, 0);
    // Clamp band + perch
    if (hero) bar.metal.pipe([N(clampC.clone().addScaledVector(dir, -0.006), 0.0152, 0.0152), N(clampC.clone().addScaledVector(dir, 0.006), 0.0152, 0.0152)], secRound(10), DARK);
    bar.metal.pipe([N(clampC.clone().add(v3(0, -0.003, 0.008)), 0.0075, 0.0085), N(pivot.clone().add(v3(0, 0.002, 0.004)), 0.007, 0.0095)], secOct(0.55), DARK, { hint: XA });
    // Master cylinder lies along the bar, inboard of the pivot; reservoir lid on top.
    const mc0 = pivot.clone().addScaledVector(dir, 0.012).add(v3(0, 0.003, 0.006));
    const mc1 = pivot.clone().addScaledVector(dir, -0.05).add(v3(0, 0.005, 0.004));
    bar.metal.pipe(hero ? [N(mc0, 0.0085, 0.0085), N(mc0.clone().lerp(mc1, 0.25), 0.0105, 0.0105), N(mc1, 0.0095, 0.0095)] : [N(mc0, 0.0095, 0.0095), N(mc1, 0.0095, 0.0095)], hero ? secOct(0.5) : SEC_BOX, lvB >= 2 ? '#353a42' : DARK);
    if (hero) {
      const lid = mc0.clone().lerp(mc1, 0.5).add(v3(0, 0.0105, 0));
      bar.metal.pipe([N(lid.clone().addScaledVector(dir, 0.014), 0.0015, 0.0075), N(lid.clone().addScaledVector(dir, -0.014), 0.0015, 0.0075)], SEC_BOX, lvB >= 3 ? ctx.accent : '#727985', { hint: YA });
      // Pivot pin
      bar.metal.rod(pivot.clone().add(v3(0, -0.009, 0)), pivot.clone().add(v3(0, 0.009, 0)), 0.0038, 6, STEEL);
    }
    // Blade: a one-finger lever with a hooked tip, modelled about its pivot.
    const lever = s > 0 ? leverL : leverR;
    lever.position.copy(pivot);
    const lb = new PartSet();
    const lp = (alongOut: number, fwd: number, up: number): THREE.Vector3 => v3().addScaledVector(dir, alongOut).add(v3(0, up, fwd));
    const padL = pad.clone().sub(pivot);
    const bladeCol = lvB >= 3 ? new THREE.Color(DARK) : new THREE.Color('#c9ced6');
    // A one-finger blade: out from the pivot, a long shallow curve under the finger, a hooked tip.
    const bladeCtrl = [
      N(lp(-0.005, 0.001, 0), 0.0034, 0.0046),
      N(lp(0.012, 0.0125, -0.002), 0.003, 0.0042),
      N(padL.clone().addScaledVector(dir, -0.03).add(v3(0, 0.001, -0.0045)), 0.0026, 0.0044),
      N(padL.clone().add(v3(0, 0, -0.003)), 0.0026, 0.0054),
      N(lp(0.08, padL.z + 0.0015, padL.y - 0.001), 0.0026, 0.0054),
      N(lp(0.087, padL.z + 0.0065, padL.y - 0.001), 0.0024, 0.0044),
    ];
    lb.metal.pipe(hero ? sweep(bladeCtrl, 9) : bladeCtrl, hero ? secOct(0.5) : SEC_BOX, bladeCol, { hint: ZA });
    if (hero) {
      // Reach-adjust knob on the knuckle.
      lb.metal.rod(lp(0.01, 0.012, 0.006), lp(0.01, 0.012, 0.012), 0.004, 5, lvB >= 2 ? ctx.accent : DARKER);
    }
    finish(ctx, lb, lever);
    barGroup.add(lever);

    // ---- Shifter (right) / dropper remote (left): tucked under the bar, inboard of the brake ----------
    const hasShifter = hero && s < 0 && d.gears !== 'single';
    const hasRemote = hero && s > 0 && d.dropper;
    if (hasShifter) {
      const c = at(-0.118, 0.006, -0.024);
      bar.metal.pipe([N(c.clone().addScaledVector(dir, -0.017), 0.0085, 0.013), N(c.clone().addScaledVector(dir, 0.017), 0.0085, 0.013)], secOct(0.55), DARKER, { hint: YA });
      // Two thumb paddles reaching back toward the grip's inner end.
      const p0 = c.clone().addScaledVector(dir, 0.012).add(v3(0, -0.004, -0.008));
      bar.matte.pipe([N(p0, 0.0022, 0.006), N(p0.clone().addScaledVector(dir, 0.026).add(v3(0, -0.002, -0.014)), 0.0022, 0.0075)], SEC_BOX, '#3a3e45', { hint: YA });
      if (hero) {
        const p1 = c.clone().addScaledVector(dir, 0.01).add(v3(0, -0.004, 0.012));
        bar.matte.pipe([N(p1, 0.0022, 0.005), N(p1.clone().addScaledVector(dir, 0.02).add(v3(0, -0.001, 0.01)), 0.0022, 0.006)], SEC_BOX, '#3a3e45', { hint: YA });
      }
    } else if (hasRemote) {
      const c = at(-0.116, 0.004, -0.02);
      bar.metal.pipe([N(c.clone().addScaledVector(dir, -0.012), 0.0065, 0.009), N(c.clone().addScaledVector(dir, 0.012), 0.0065, 0.009)], secOct(0.55), DARKER, { hint: YA });
      const p0 = c.clone().addScaledVector(dir, 0.008).add(v3(0, -0.004, -0.006));
      bar.matte.pipe([N(p0, 0.0022, 0.006), N(p0.clone().addScaledVector(dir, 0.028).add(v3(0, -0.003, -0.015)), 0.0022, 0.008)], SEC_BOX, DARKER, { hint: YA });
    }

    // ---- Hoses and cables (hero): clean arcs from the controls -----------------------------------------
    // Drawn in the bar's world-aligned frame so they leave the levers level, droop forward and
    // down, and never stand above the bar where they would cross the rider's view.
    if (hero) {
      const hoseCol = DARKER;
      const start = mc1.clone().addScaledVector(dir, -0.003);
      // Each line drops off the lever along the bar's blind side (forward and down, on the rider's
      // sight line through the bar), runs inboard there, then heads for the frame or the fork.
      const dip = start.clone().add(v3(-s * 0.028, -0.024, 0.014));
      const run = v3(s * 0.1, rise * 0.35 - 0.05, 0.052);
      const near = v3(s * 0.045, -0.058, 0.05);
      // Lines bound for the frame hang in one arc from the lever to the side of the head tube.
      const drop = v3(s * 0.135, rise * 0.3 - 0.07, 0.05);
      if (s > 0) {
        // Front brake: down in front of the crown, then straight down the steering axis so the
        // lower-leg hose can slide along it as the fork compresses.
        const lineX = sx - (st + 0.0088) - 0.0045;
        const lineZ = legZ - 0.004;
        hose(
          bar.metal,
          [start, dip, run, near, fromSpin(v3(lineX + 0.012, 0.004, legZ + 0.048)), fromSpin(v3(lineX + 0.003, -0.05, legZ + 0.012)), fromSpin(v3(lineX, -0.075, lineZ)), fromSpin(v3(lineX, -(travel + 0.04), lineZ))],
          0.0023,
          4,
          hoseCol,
          16
        );
      } else {
        // Rear brake: crosses in front of the head tube to a port on the other side of the frame.
        strands.push({ path: [start, dip, drop].map(toSpin).concat(portPath(ports.rearBrake, 0)), radius: 0.0023, color: hoseCol });
      }
      if (hasShifter || hasRemote) {
        const c = at(-0.136, 0.006, -0.022);
        const lead = [c, c.clone().add(v3(-s * 0.03, -0.014, 0.022)), drop.clone().add(v3(-s * 0.014, -0.012, -0.014))];
        strands.push({ path: lead.map(toSpin).concat(portPath(hasShifter ? ports.shift : ports.dropper, 0.012)), radius: 0.0018, color: hoseCol });
      }
    }

    // ---- Contact points --------------------------------------------------------------------------------
    const axis = dirToChassis(dir);
    if (s > 0) {
      out.gripL = toChassis(gripC);
      out.gripAxisL = axis;
      out.leverPadL = toChassis(pad);
      out.leverPivotL = toChassis(pivot);
    } else {
      out.gripR = toChassis(gripC);
      out.gripAxisR = axis;
      out.leverPadR = toChassis(pad);
      out.leverPivotR = toChassis(pivot);
    }
  }
  finish(ctx, upper, steerSpin);
  finish(ctx, bar, barGroup);
  const hoses = buildFlexHoses(ctx, strands, steerTilt);

  // ---- Lowers ------------------------------------------------------------------------------------------
  const forkLower = new THREE.Group();
  steerSpin.add(forkLower);
  const lower = new PartSet();
  const forkCol = new THREE.Color(ctx.livery.forkColor);
  const yLt = -(0.036 + travel + 0.012);
  const rTop = st + 0.0088;
  const axleY = -a2c;
  const axleZ = d.forkOffset;
  for (const s of [-1, 1]) {
    // Wiper seal
    lower.metal.pipe([N(v3(s * sx, yLt, legZ), st + 0.0045, st + 0.0045), N(v3(s * sx, yLt - 0.004, legZ), rTop + 0.0015, rTop + 0.0015), N(v3(s * sx, yLt - 0.013, legZ), rTop + 0.0015, rTop + 0.0015)], round, DARKER);
    lower.paint.pipe(
      [N(v3(s * sx, yLt - 0.013, legZ), rTop, rTop), N(v3(s * sx, yLt - 0.12, legZ), rTop - 0.001, rTop - 0.001), N(v3(s * sx, axleY + 0.07, legZ), st + 0.006, st + 0.006), N(v3(s * sx, axleY - 0.016, legZ + 0.004), st + 0.002, st + 0.003)],
      round,
      forkCol
    );
    // Dropout: leg foot reaching forward to the axle.
    const outline = hullOutline(
      [
        [legZ, axleY + 0.02, st + 0.004],
        [axleZ, axleY, 0.0185],
      ],
      hero ? 7 : 5
    );
    sidePlate(lower.paint, outline, v3(), s * (g.hubHalfF + 0.001), s * (sx + st * 0.75), forkCol);
    // Leg decal on the outer face.
    if (hero || s < 0) {
      const o = v3(s * (sx + rTop - 0.0006), yLt - 0.045, legZ - 0.006);
      paint.mark(lower.paint, o, v3(0, -1, 0), v3(0, 0, 1), v3(s, 0, 0), 0.0125, lvF >= 3 ? ctx.accent : paint.decal);
    }
  }
  // Arch
  {
    const zA = legZ + rTop + 0.004;
    const nodes: PipeNode[] = [];
    const prof: Array<[number, number, number]> = [
      // x fraction of sx, y above the seals, z ahead
      [1, -0.085, 0],
      [1, -0.028, 0.006],
      [0.74, 0.02, 0.014],
      [0.32, 0.034, 0.018],
      [0, 0.036, 0.018],
    ];
    if (!hero) prof.splice(3, 1);
    const all = prof.concat(
      prof
        .slice(0, -1)
        .reverse()
        .map(([x, y, z]) => [-x, y, z] as [number, number, number])
    );
    for (const [fx, dy, dz] of all) {
      const leg = Math.abs(fx) > 0.9;
      nodes.push(N(v3(fx * sx, yLt + dy, zA + dz), leg ? 0.0125 : 0.0165, leg ? 0.008 : 0.0115));
    }
    lower.paint.pipe(nodes, secOct(0.62), forkCol, { hint: YA });
  }
  // Axle
  lower.metal.rod(v3(-(sx + st * 0.75 + 0.003), axleY, axleZ), v3(sx + st * 0.75 + 0.003, axleY, axleZ), 0.009, hero ? 8 : 5, DARK);
  if (hero) lower.metal.rod(v3(-(sx + st * 0.75 + 0.003), axleY, axleZ), v3(-(sx + st * 0.75 + 0.008), axleY, axleZ), 0.012, 6, lvF >= 2 ? ctx.accent : STEEL);
  // Caliper behind the left leg, on its post mount.
  {
    const ang = 0.62; // from straight up, toward the rear
    const outDir = v3(0, Math.cos(ang), -Math.sin(ang));
    const tan = v3(0, Math.sin(ang), Math.cos(ang));
    const c = v3(g.rotorXF, axleY, axleZ).addScaledVector(outDir, g.rotorRF - 0.008);
    buildCaliper(ctx, lower.metal, c, tan, outDir);
    // Post mount bosses on the leg.
    const m0 = c.clone().addScaledVector(tan, 0.03);
    const m1 = c.clone().addScaledVector(tan, -0.03);
    if (hero) for (const m of [m0, m1]) lower.paint.pipe([N(v3(sx - 0.004, m.y, legZ - 0.006), 0.008, 0.008), N(v3(g.rotorXF + 0.02, m.y, m.z + 0.004), 0.007, 0.007)], secOct(0.5), forkCol, { hint: YA });
    if (hero) {
      // Hose: up the back of the leg to the guide, then onto the steering-axis line.
      const lineX = sx - rTop - 0.0045;
      const lineZ = legZ - 0.004;
      hose(
        lower.metal,
        [c.clone().add(v3(0.014, 0.012, -0.012)), v3(lineX + 0.004, c.y + 0.07, legZ - rTop * 0.7), v3(lineX, yLt - 0.09, lineZ - 0.004), v3(lineX, yLt - 0.03, lineZ), v3(lineX, yLt + 0.008, lineZ)],
        0.0027,
        4,
        DARKER,
        10
      );
    }
  }
  finish(ctx, lower, forkLower);

  return {
    steerTilt,
    steerSpin,
    forkLower,
    barGroup,
    leverL,
    leverR,
    hoses,
    gripL: out.gripL!,
    gripR: out.gripR!,
    gripAxisL: out.gripAxisL!,
    gripAxisR: out.gripAxisR!,
    leverPadL: out.leverPadL!,
    leverPadR: out.leverPadR!,
    leverPivotL: out.leverPivotL!,
    leverPivotR: out.leverPivotR!,
    wheelPos: v3(0, axleY, axleZ),
  };
}
