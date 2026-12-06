import * as THREE from 'three';
import { BikeSpec, BikeUpgrades, LiveryConfig } from '../types';
import { designFor } from './bikeDesign';
import { BikeMaterials, PartSet, createBikeMaterials, finish, makeCtx } from './bikeKit';
import { computeGeom, swingAngleFor } from './bikeGeom';
import { Paint } from './bikePaint';
import { LiverySheet } from './liverySheet';
import { buildRiderKit } from './riderKit';
import { buildFrontTriangle, buildLinkage, buildRearEnd, buildSaddle, buildShock } from './bikeFrame';
import { GRIP_LEN, GRIP_RADIUS, buildSteering } from './bikeFork';
import { CHAIN_PITCH, CRANK_LEN, PEDAL_HALF_X, PEDAL_HALF_Z, PEDAL_TOP_Y, PEDAL_X, buildDrivetrain } from './bikeDrive';
import { buildWheel } from './bikeWheel';
import { FlexHoses, poseFlexHoses } from './bikeHose';
import { ModelDetail } from './geo';

/**
 * The bike, built in code. This file assembles the rig; the parts live beside it:
 *   bikeDesign  what makes each of the five bikes its type      bikeGeom   the side-view skeleton
 *   bikePaint   liveries and marks                               bikeFrame  frame, linkage, shock, saddle
 *   bikeFork    fork, cockpit, calipers                          bikeDrive  cranks, chain, derailleur
 *   bikeWheel   wheels and tyres                                 bikeKit    materials, palette, PartSet
 */
export type { BikeMaterials };
export { PartSet, createBikeMaterials };

/** Everything BikeModel needs to animate the bike. All points are chassis-local at rest. */
export interface BikeRig {
  /** The printed livery (frame paint and rider kit) for this bike; the owner disposes it. */
  sheet: LiverySheet;
  chassis: THREE.Group;
  swingarm: THREE.Group;
  rearWheel: THREE.Group;
  frontWheel: THREE.Group;
  crank: THREE.Group;
  pedalL: THREE.Group;
  pedalR: THREE.Group;
  steerTilt: THREE.Group;
  steerSpin: THREE.Group;
  forkLower: THREE.Group;
  leverL: THREE.Group;
  leverR: THREE.Group;
  shockBody: THREE.Group | null;
  shockShaft: THREE.Group | null;
  shockCoil: THREE.Mesh | null;
  /** Seatstays and rocker link of the four-bar rear end (full suspension only). */
  stays: THREE.Group | null;
  rocker: THREE.Group | null;
  chainTop: THREE.Mesh;
  chainBottom: THREE.Mesh;
  /** Derailleur cage (pivots as the chain grows) and the high-pivot idler (spins with the chain). */
  cage: THREE.Group | null;
  idler: THREE.Group | null;
  /** Flexible lines from the bar to the frame (hero only). */
  hoses: FlexHoses | null;
  geos: THREE.BufferGeometry[];
  triangles: number;
  detail: ModelDetail;

  bb: THREE.Vector3;
  rearAxle: THREE.Vector3;
  frontAxle: THREE.Vector3;
  crown: THREE.Vector3;
  steerAxis: THREE.Vector3;
  headAngle: number;
  swingPivot: THREE.Vector3;
  swingArmLen: number;
  /** Rear axle relative to the swingarm pivot. */
  axleRel: THREE.Vector3;
  travelFront: number;
  travelRear: number;
  crankLen: number;
  pedalX: number;
  gripL: THREE.Vector3;
  gripR: THREE.Vector3;
  saddleTop: THREE.Vector3;
  saddleRearZ: number;
  saddleNoseZ: number;
  shockFrameEye: THREE.Vector3;
  /** The shock's moving eye (on the rocker) at rest. */
  shockArmEye: THREE.Vector3;
  shockRestLen: number;
  shockBodyLen: number;
  coilRestLen: number;
  /** Spring seats, measured from the frame eye and from the moving eye. */
  coilSeatBody: number;
  coilSeatShaft: number;
  /** Four-bar pivots at rest (null on a hardtail). */
  stayPivot: THREE.Vector3 | null;
  rockerPivot: THREE.Vector3 | null;
  rockerRearLen: number;
  rockerRearAngle: number;
  stayLen: number;
  /** Which of the two four-bar solutions the linkage sits in. */
  linkSide: number;
  chainRingTop: THREE.Vector3;
  chainRingBottom: THREE.Vector3;
  chainCogTop: THREE.Vector3;
  chainPulley: THREE.Vector3;
  /** Links in each run (0 = plain strip), nominal pitch, pitch radius on the ring. */
  chainLinksTop: number;
  chainLinksBottom: number;
  chainPitch: number;
  chainRingR: number;
  /** Total length of the two runs at rest: what the cage keeps constant. */
  chainLen0: number;
  cagePivot: THREE.Vector3;
  cageGain: number;
  idlerRatio: number;
  comHeight: number;

  // ---- Rider contact details (zero steer, lever released) ----
  /** Unit vectors along each grip, pointing outboard (carry the bar's back- and up-sweep). */
  gripAxisL: THREE.Vector3;
  gripAxisR: THREE.Vector3;
  /** Outer radius and length of the grip rubber. */
  gripRadius: number;
  gripLen: number;
  barWidth: number;
  /** Where the index finger rests on the front of each brake blade, and the blade's pivot. */
  leverPadL: THREE.Vector3;
  leverPadR: THREE.Vector3;
  leverPivotL: THREE.Vector3;
  leverPivotR: THREE.Vector3;
  /** Flat-pedal platform half sizes and the height of the pin tips (sole plane) above its centre. */
  pedalHalfX: number;
  pedalHalfZ: number;
  pedalTopY: number;
  saddleHalfWidth: number;
}

export function buildBike(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig, mats: BikeMaterials, detail: ModelDetail = 'hero'): BikeRig {
  const d = designFor(spec);
  const ctx = makeCtx(spec, d, upgrades, livery, mats, detail);
  const g = computeGeom(ctx);
  const paint = new Paint(livery);
  paint.setFrame(g, d);

  const chassis = new THREE.Group();
  const frame = new PartSet();
  const arm = new PartSet();

  buildFrontTriangle(ctx, g, paint, frame);
  const saddle = buildSaddle(ctx, g, frame);

  // ---- Rear end -------------------------------------------------------------------------------
  const swingarm = new THREE.Group();
  swingarm.position.copy(g.pivot);
  buildRearEnd(ctx, g, paint, arm);
  const link = buildLinkage(ctx, g, paint, frame);
  const shock = buildShock(ctx, g, paint, frame);
  const drive = buildDrivetrain(ctx, g, paint, chassis, swingarm, frame, arm);
  finish(ctx, arm, swingarm);

  const rearWheel = buildWheel(ctx, { rear: true, hubHalf: g.hubHalfR, rotorR: g.rotorRR, rotorX: g.rotorXR });
  rearWheel.position.copy(g.A);
  swingarm.add(rearWheel);
  chassis.add(swingarm);
  if (link) chassis.add(link.stays, link.rocker);
  if (shock) chassis.add(shock.body, shock.shaft);
  finish(ctx, frame, chassis);

  // ---- Front end ------------------------------------------------------------------------------
  const steer = buildSteering(ctx, g, paint, chassis);
  const frontWheel = buildWheel(ctx, { rear: false, hubHalf: g.hubHalfF, rotorR: g.rotorRF, rotorX: g.rotorXF });
  frontWheel.position.copy(steer.wheelPos);
  steer.forkLower.add(frontWheel);

  const lk = g.linkage;
  let rockerRearLen = 0;
  let rockerRearAngle = 0;
  let stayLen = 0;
  let linkSide = 1;
  if (lk) {
    const rv = lk.rockerRear.clone().sub(lk.rockerPivot);
    rockerRearLen = rv.length();
    rockerRearAngle = Math.atan2(rv.z, rv.y);
    stayLen = lk.rockerRear.distanceTo(lk.stayPivot);
    // Side of the pivot->stay line the rocker's rear pivot sits on.
    const dy = lk.stayPivot.y - lk.rockerPivot.y;
    const dz = lk.stayPivot.z - lk.rockerPivot.z;
    linkSide = -dz * rv.y + dy * rv.z >= 0 ? 1 : -1;
  }

  const rig: BikeRig = {
    chassis,
    sheet: new LiverySheet(paint, livery.pattern, buildRiderKit(livery), paint.frame, ctx.hero),
    swingarm,
    rearWheel,
    frontWheel,
    crank: drive.crank,
    pedalL: drive.pedalL,
    pedalR: drive.pedalR,
    steerTilt: steer.steerTilt,
    steerSpin: steer.steerSpin,
    forkLower: steer.forkLower,
    leverL: steer.leverL,
    leverR: steer.leverR,
    shockBody: shock ? shock.body : null,
    shockShaft: shock ? shock.shaft : null,
    shockCoil: shock ? shock.coil : null,
    stays: link ? link.stays : null,
    rocker: link ? link.rocker : null,
    chainTop: drive.chainTop,
    chainBottom: drive.chainBottom,
    cage: drive.cage,
    idler: drive.idler,
    hoses: steer.hoses,
    geos: ctx.geos,
    triangles: 0,
    detail,
    bb: g.bb,
    rearAxle: g.rearAxle,
    frontAxle: g.frontAxle,
    crown: g.crown,
    steerAxis: g.u,
    headAngle: g.headAngle,
    swingPivot: g.pivot,
    swingArmLen: Math.abs(g.A.z),
    axleRel: g.A,
    travelFront: g.travelF,
    travelRear: g.travelR,
    crankLen: CRANK_LEN,
    pedalX: PEDAL_X,
    gripL: steer.gripL,
    gripR: steer.gripR,
    saddleTop: saddle.saddleTop,
    saddleRearZ: saddle.saddleC.z - saddle.halfLen,
    saddleNoseZ: saddle.saddleC.z + saddle.halfLen,
    shockFrameEye: g.frameEye,
    shockArmEye: lk ? lk.rockerEye : g.frameEye.clone(),
    shockRestLen: shock ? shock.restLen : 0.22,
    shockBodyLen: shock ? shock.bodyLen : 0.12,
    coilRestLen: shock ? shock.coilRestLen : 0.1,
    coilSeatBody: shock ? shock.coilSeatBody : 0,
    coilSeatShaft: shock ? shock.coilSeatShaft : 0,
    stayPivot: lk ? lk.stayPivot : null,
    rockerPivot: lk ? lk.rockerPivot : null,
    rockerRearLen,
    rockerRearAngle,
    stayLen,
    linkSide,
    chainRingTop: drive.chainRingTop,
    chainRingBottom: drive.chainRingBottom,
    chainCogTop: drive.chainCogTop,
    chainPulley: drive.chainPulley,
    chainLinksTop: drive.chainLinksTop,
    chainLinksBottom: drive.chainLinksBottom,
    chainPitch: CHAIN_PITCH,
    chainRingR: drive.chainRingR,
    chainLen0: drive.chainRingTop.distanceTo(drive.chainCogTop) + drive.chainRingBottom.distanceTo(drive.chainPulley),
    cagePivot: drive.cagePivot,
    cageGain: drive.cageGain,
    idlerRatio: drive.idlerRatio,
    comHeight: g.wr + 0.45,
    gripAxisL: steer.gripAxisL,
    gripAxisR: steer.gripAxisR,
    gripRadius: GRIP_RADIUS,
    gripLen: GRIP_LEN,
    barWidth: d.barWidth,
    leverPadL: steer.leverPadL,
    leverPadR: steer.leverPadR,
    leverPivotL: steer.leverPivotL,
    leverPivotR: steer.leverPivotR,
    pedalHalfX: PEDAL_HALF_X,
    pedalHalfZ: PEDAL_HALF_Z,
    pedalTopY: PEDAL_TOP_Y,
    saddleHalfWidth: saddle.halfWidth,
  };
  rig.triangles = ctx.tris;
  // Names for debugging and for code that looks parts up (photo mode, tests).
  const names: Array<[THREE.Object3D | null, string]> = [
    [chassis, 'chassis'],
    [swingarm, 'swingarm'],
    [rearWheel, 'rearWheel'],
    [frontWheel, 'frontWheel'],
    [rig.crank, 'crank'],
    [rig.pedalL, 'pedalL'],
    [rig.pedalR, 'pedalR'],
    [rig.steerSpin, 'steer'],
    [steer.barGroup, 'bar'],
    [rig.forkLower, 'forkLower'],
    [rig.leverL, 'leverL'],
    [rig.leverR, 'leverR'],
    [rig.shockBody, 'shockBody'],
    [rig.shockShaft, 'shockShaft'],
    [rig.stays, 'seatstays'],
    [rig.rocker, 'rocker'],
    [rig.chainTop, 'chainTop'],
    [rig.chainBottom, 'chainBottom'],
    [rig.cage, 'cage'],
    [rig.idler, 'idler'],
  ];
  for (const [o, name] of names) if (o) o.name = name;
  poseRear(rig, 0);
  poseSteer(rig, 0);
  return rig;
}

// ---- Per-frame posing of the rear end (no allocations) --------------------------------------
const _p1 = new THREE.Vector3();
const _p2 = new THREE.Vector3();
const _p3 = new THREE.Vector3();
const _bx = new THREE.Vector3();
const _by = new THREE.Vector3();
const _bz = new THREE.Vector3();
const _basis = new THREE.Matrix4();
const X_AXIS = new THREE.Vector3(1, 0, 0);

/** Orient obj so its +Y runs from `from` to `to` (local X stays on the bike's X axis). Returns the distance. */
function aimY(obj: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3): number {
  _by.subVectors(to, from);
  const len = _by.length();
  if (len < 1e-6) return 0;
  _by.multiplyScalar(1 / len);
  _bx.set(1, 0, 0).addScaledVector(_by, -_by.x);
  if (_bx.lengthSq() < 1e-8) _bx.set(0, 0, 1);
  _bx.normalize();
  _bz.crossVectors(_bx, _by);
  _basis.makeBasis(_bx, _by, _bz);
  obj.quaternion.setFromRotationMatrix(_basis);
  obj.position.copy(from);
  return len;
}

/**
 * Lay a run of chain from `from` to `to`. A run with links is one link longer than the gap and is
 * slid back by the fraction of a link the chain has travelled, so links appear at one sprocket,
 * cross, and vanish into the other.
 */
function poseRun(mesh: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, links: number, phase: number): void {
  const len = aimY(mesh, from, to);
  if (links <= 1) {
    mesh.scale.y = len;
    return;
  }
  const pitch = len / (links - 1);
  mesh.scale.y = pitch;
  // aimY left the mesh at `from` with +Y along the run: step back up to one link.
  _by.subVectors(to, from).multiplyScalar(1 / Math.max(1e-6, len));
  mesh.position.addScaledVector(_by, (phase - 1) * pitch);
}

/**
 * Move everything behind the bottom bracket for a rear axle lifted by `rearRise` metres: the
 * swingarm swings about its pivot, the seatstays push the rocker round, the rocker squeezes the
 * shock, the chain follows the cog and the derailleur cage takes up the slack. `crankAngle`
 * (rad) moves the chain's links along their runs and turns the idler. Returns the swingarm angle.
 */
export function poseRear(rig: BikeRig, rearRise: number, crankAngle = 0): number {
  const swing = swingAngleFor(rig.axleRel, rearRise);
  rig.swingarm.rotation.x = swing;

  if (rig.shockBody && rig.shockShaft) {
    // Moving shock eye: carried by the rocker when there is one.
    const eye = _p2;
    if (rig.rocker && rig.stays && rig.stayPivot && rig.rockerPivot) {
      const P = rig.rockerPivot;
      const S = _p1.copy(rig.stayPivot).sub(rig.swingPivot).applyAxisAngle(X_AXIS, swing).add(rig.swingPivot);
      // Rocker's rear pivot: at rockerRearLen from P and stayLen from S.
      const dy = S.y - P.y;
      const dz = S.z - P.z;
      const dist = Math.max(1e-6, Math.hypot(dy, dz));
      const r1 = rig.rockerRearLen;
      const a = (r1 * r1 - rig.stayLen * rig.stayLen + dist * dist) / (2 * dist);
      const h = Math.sqrt(Math.max(0, r1 * r1 - a * a)) * rig.linkSide;
      const ry = (a * dy - h * dz) / dist;
      const rz = (a * dz + h * dy) / dist;
      const phi = Math.atan2(rz, ry) - rig.rockerRearAngle;
      rig.rocker.rotation.x = phi;
      _p3.set(0, P.y + ry, P.z + rz);
      aimY(rig.stays, S, _p3);
      eye.copy(rig.shockArmEye).sub(P).applyAxisAngle(X_AXIS, phi).add(P);
    } else {
      eye.copy(rig.shockArmEye).sub(rig.swingPivot).applyAxisAngle(X_AXIS, swing).add(rig.swingPivot);
    }
    const len = aimY(rig.shockBody, rig.shockFrameEye, eye);
    aimY(rig.shockShaft, eye, rig.shockFrameEye);
    if (rig.shockCoil) rig.shockCoil.scale.y = Math.max(0.02, len - rig.coilSeatBody - rig.coilSeatShaft) / rig.coilRestLen;
  }

  // Chain: how far along its pitch the chain has moved (0..1 of a link).
  const travel = (crankAngle * rig.chainRingR) / rig.chainPitch;
  const phase = travel - Math.floor(travel);
  // Top run: links travel toward the chainring.
  _p1.copy(rig.chainCogTop).sub(rig.swingPivot).applyAxisAngle(X_AXIS, swing).add(rig.swingPivot);
  const topLen = _p1.distanceTo(rig.chainRingTop);
  poseRun(rig.chainTop, rig.chainRingTop, _p1, rig.chainLinksTop, 1 - phase);
  // Bottom run: to the tension pulley, which the cage swings to keep the chain's length constant.
  let cageAngle = 0;
  _p3.copy(rig.chainPulley);
  if (rig.cage && rig.cageGain > 1e-4) {
    _p2.copy(rig.chainPulley).sub(rig.swingPivot).applyAxisAngle(X_AXIS, swing).add(rig.swingPivot);
    const excess = topLen + _p2.distanceTo(rig.chainRingBottom) - rig.chainLen0;
    cageAngle = Math.max(-0.9, Math.min(0.6, -excess / rig.cageGain));
    rig.cage.rotation.x = cageAngle;
    _p3.sub(rig.cagePivot).applyAxisAngle(X_AXIS, cageAngle).add(rig.cagePivot);
  }
  _p3.sub(rig.swingPivot).applyAxisAngle(X_AXIS, swing).add(rig.swingPivot);
  poseRun(rig.chainBottom, rig.chainRingBottom, _p3, rig.chainLinksBottom, phase);
  if (rig.idler) rig.idler.rotation.x = crankAngle * rig.idlerRatio;
  return swing;
}

/** Turn the bars: the steering assembly rotates, and the lines to the frame follow at one end. */
export function poseSteer(rig: BikeRig, steer: number): void {
  rig.steerSpin.rotation.y = steer;
  if (rig.hoses) poseFlexHoses(rig.hoses, steer);
}
