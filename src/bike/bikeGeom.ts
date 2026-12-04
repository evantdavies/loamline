import * as THREE from 'three';
import { BuildCtx } from './bikeKit';
import { BikeDesign, SuspLayout } from './bikeDesign';
import { clamp, num, v3 } from './geo';

/** Four-bar rear suspension: swingarm -> seatstay -> rocker -> shock. All points chassis space at rest. */
export interface Linkage {
  /** Seatstay's lower pivot, carried by the swingarm just ahead of the axle. */
  stayPivot: THREE.Vector3;
  /** Rocker's pivot on the seat tube (fixed). */
  rockerPivot: THREE.Vector3;
  /** Rocker's rear pivot = top of the seatstay. */
  rockerRear: THREE.Vector3;
  /** Rocker's shock pivot = the shock's moving eye. */
  rockerEye: THREE.Vector3;
}

/** The bike's skeleton in the side view (chassis space: +Z forward, +Y up, origin on the ground mid-wheelbase). */
export interface Geom {
  wr: number;
  half: number;
  fs: boolean;
  dc: boolean;
  layout: SuspLayout;
  travelF: number;
  travelR: number;
  headAngle: number;
  rake: number;
  /** Steering axis (up and back) and its forward perpendicular. */
  u: THREE.Vector3;
  n: THREE.Vector3;
  a2c: number;
  /** Fork legs sit this far ahead of the steering axis; the dropouts add the rest of the offset. */
  legZ: number;
  frontAxle: THREE.Vector3;
  rearAxle: THREE.Vector3;
  /** Crown race seat: where the fork meets the bottom of the headset. */
  crown: THREE.Vector3;
  headBot: THREE.Vector3;
  headTop: THREE.Vector3;
  bb: THREE.Vector3;
  seatBase: THREE.Vector3;
  seatDir: THREE.Vector3;
  seatTop: THREE.Vector3;
  ttSeat: THREE.Vector3;
  ttHead: THREE.Vector3;
  dtBB: THREE.Vector3;
  dtHead: THREE.Vector3;
  /** Swingarm pivot (the bottom bracket on a hardtail). */
  pivot: THREE.Vector3;
  /** Rear axle relative to the pivot. */
  A: THREE.Vector3;
  linkage: Linkage | null;
  frameEye: THREE.Vector3;
  /** Hub half-widths (dropout faces) and rotor planes. */
  hubHalfF: number;
  hubHalfR: number;
  rotorXF: number;
  rotorXR: number;
  rotorRF: number;
  rotorRR: number;
  /** Chain line (x of the chainring and of the cog the chain sits on). */
  chainX: number;
  cogR: number;
}

/** Lower headset cup height; the crown's top face is the crown race. */
export const CUP = 0.012;
/** Crown-to-tyre room at full compression, plus the crown's own depth. */
const CROWN_CLEAR = 0.046;

const deg = THREE.MathUtils.degToRad;

/** Point at `len` from `o` in the side-view direction `angle` (0 = forward, 90 deg = up). */
function polar(o: THREE.Vector3, len: number, angleDeg: number): THREE.Vector3 {
  const a = deg(angleDeg);
  return v3(0, o.y + Math.sin(a) * len, o.z + Math.cos(a) * len);
}

export function computeGeom(ctx: BuildCtx): Geom {
  const { spec, d } = ctx;
  const wr = clamp(num(spec.wheelRadius, 0.36), 0.25, 0.42);
  const half = clamp(num(spec.wheelbase, 1.2), 0.9, 1.5) / 2;
  const fs = !!spec.fullSuspension;
  const dc = !!spec.dualCrown;
  const layout: SuspLayout = fs ? (d.layout === 'none' ? 'toptube' : d.layout) : 'none';
  const travelF = clamp(num(spec.forkTravel) || 0.12, 0.06, 0.24);
  const travelR = fs ? clamp(num(spec.shockTravel) || 0.12, 0.05, 0.24) * (d.travelShown || 0.7) : 0;

  const headAngle = deg(d.headAngle);
  const rake = Math.PI / 2 - headAngle;
  const u = v3(0, Math.sin(headAngle), -Math.cos(headAngle));
  const n = v3(0, Math.cos(headAngle), Math.sin(headAngle));
  const a2c = wr + travelF + CROWN_CLEAR;
  const frontAxle = v3(0, wr, half);
  const rearAxle = v3(0, wr, -half);
  const crown = frontAxle.clone().addScaledVector(n, -d.forkOffset).addScaledVector(u, a2c);
  const headBot = crown.clone().addScaledVector(u, CUP);
  const headTop = headBot.clone().addScaledVector(u, d.headLen);

  const bb = v3(0, wr - d.bbDrop, -half + Math.sqrt(d.csLen * d.csLen - d.bbDrop * d.bbDrop));
  const sa = deg(d.seatAngle);
  const seatDir = v3(0, Math.sin(sa), -Math.cos(sa));
  const seatBase = bb.clone().add(v3(0, fs ? 0.03 : 0, d.seatOffset));
  const seatTop = seatBase.clone().addScaledVector(seatDir, d.seatLen);
  const ttSeat = seatBase.clone().addScaledVector(seatDir, d.seatLen * d.ttJoin);
  const ttHead = headTop.clone().addScaledVector(u, -(d.topTube[1] * 1.15 + 0.004));
  const dtHead = headBot.clone().addScaledVector(u, d.downTube[1] * 1.05 + 0.002);
  const dtBB = bb.clone().add(fs ? v3(0, 0.002, 0.04) : v3(0, 0.012, 0.036));

  let pivot = bb.clone();
  let linkage: Linkage | null = null;
  const frameEye = v3();
  if (layout === 'toptube') {
    pivot = bb.clone().add(v3(0, 0.075, 0.012));
    const P = seatBase.clone().addScaledVector(seatDir, 0.2).add(v3(0, 0, 0.01));
    const E = polar(P, 0.058, 100);
    const ttDir = ttHead.clone().sub(ttSeat).normalize();
    frameEye.copy(E).addScaledVector(ttDir, 0.2);
    linkage = { stayPivot: rearAxle.clone().add(v3(0, 0.035, 0.03)), rockerPivot: P, rockerRear: polar(P, 0.11, 195), rockerEye: E };
  } else if (layout === 'downtube') {
    pivot = bb.clone().add(v3(0, 0.08, 0.015));
    const P = seatBase.clone().addScaledVector(seatDir, d.seatLen * d.ttJoin - 0.012).add(v3(0, 0, 0.01));
    frameEye.copy(bb).add(v3(0, 0.112, d.seatOffset + 0.03));
    linkage = { stayPivot: rearAxle.clone().add(v3(0, 0.035, 0.03)), rockerPivot: P, rockerRear: polar(P, 0.14, 195), rockerEye: polar(P, 0.075, 15) };
  } else if (layout === 'highpivot') {
    pivot = bb.clone().add(v3(0, 0.135, -0.01));
    const P = seatBase.clone().addScaledVector(seatDir, d.seatLen * d.ttJoin - 0.012).add(v3(0, 0, 0.01));
    frameEye.copy(bb).add(v3(0, 0.112, d.seatOffset + 0.032));
    linkage = { stayPivot: rearAxle.clone().add(v3(0, 0.04, 0.035)), rockerPivot: P, rockerRear: polar(P, 0.15, 190), rockerEye: polar(P, 0.08, 20) };
  }

  const hubHalfF = 0.055;
  const hubHalfR = d.kind === 'dh' ? 0.0785 : d.kind === 'dj' ? 0.0675 : 0.074;
  return {
    wr,
    half,
    fs,
    dc,
    layout,
    travelF,
    travelR,
    headAngle,
    rake,
    u,
    n,
    a2c,
    legZ: d.forkOffset - 0.02,
    frontAxle,
    rearAxle,
    crown,
    headBot,
    headTop,
    bb,
    seatBase,
    seatDir,
    seatTop,
    ttSeat,
    ttHead,
    dtBB,
    dtHead,
    pivot,
    A: rearAxle.clone().sub(pivot),
    linkage,
    frameEye,
    hubHalfF,
    hubHalfR,
    rotorXF: 0.041,
    rotorXR: hubHalfR - 0.0155,
    rotorRF: d.rotorFront + (ctx.lvBrakes - 1) * 0.01,
    rotorRR: d.rotorRear + (ctx.lvBrakes - 1) * 0.01,
    chainX: -0.052,
    cogR: d.gears === 'wide' ? 0.059 : d.gears === 'dh' ? 0.036 : 0.0265,
  };
}

/**
 * Swingarm angle (rotation about X at the pivot) that lifts the axle by `rise`. Exact for any
 * pivot height, so a high-pivot bike's axle moves back as it comes up.
 */
export function swingAngleFor(A: THREE.Vector3, rise: number): number {
  const R = Math.hypot(A.y, A.z);
  if (R < 1e-6 || rise <= 0) return 0;
  const alpha = Math.atan2(A.z, A.y);
  return -Math.acos(clamp((A.y + rise) / R, -1, 1)) - alpha;
}

/**
 * Where the lines from the handlebar enter the frame (chassis space): on the sides of the down
 * tube just behind the head tube, each on the side of the lever it comes from: the rear brake and
 * the shift cable on the rider's right, the dropper cable on the left.
 */
export function headPorts(g: Geom, d: BikeDesign): { rearBrake: THREE.Vector3; shift: THREE.Vector3; dropper: THREE.Vector3 } {
  const dir = g.dtHead.clone().sub(g.dtBB).normalize();
  const x = Math.min(d.downTube[0], 0.0275) + 0.0015;
  const at = (back: number, side: number): THREE.Vector3 => g.dtHead.clone().addScaledVector(dir, -back).add(v3(side * x, 0.004, 0));
  return { rearBrake: at(0.05, -1), shift: at(0.078, -1), dropper: at(0.05, 1) };
}
