import * as THREE from 'three';
import { LiveryConfig } from '../types';
import { BikeMaterials } from './bikeParts';
import { GeoBuilder, ModelDetail, clamp, lerp, quatFromYX, quatFromYZ, smoothstep, v3 } from './geo';
import { CHAIN, CHAINS, GRIP_Y, GRIP_Z, RiderHand } from './riderHand';
import { buildRiderKit } from './riderKit';
import {
  PartCtx,
  buildFoot,
  buildForearm,
  buildHead,
  buildNeck,
  buildPelvis,
  buildShin,
  buildThigh,
  buildTorso,
  buildUpperArm,
} from './riderParts';

/**
 * Low-poly IK rider.
 *
 * The rider is a puppet: every frame a set of joint positions is solved in
 * bike (chassis) space - feet pinned to the pedals, hands to the grips, pelvis
 * and chest driven by crouch / weight shift / lean - and each limb segment
 * mesh is then oriented between its two joints. Nothing is baked.
 *
 * This file is the skeleton, the two solves (riding, crash) and the pose -> mesh step.
 * The body and kit meshes are built in riderParts.ts (one builder per rigid segment, ball-capped
 * so joints stay closed), the gloved hands with posable fingers in riderHand.ts, and the kit
 * colours are derived from the bike's livery in riderKit.ts. Two builds: 'hero' (the local player,
 * garage, replays, photo mode) and 'standard' (ghosts and other riders).
 */

// ---- Skeleton proportions for a ~1.78 m rider (metres) ----------------------
export const BODY = {
  thigh: 0.44,
  shin: 0.43,
  upperArm: 0.3,
  forearm: 0.26,
  torso: 0.5,
  hipHalf: 0.095,
  shoulderHalf: 0.19,
  neck: 0.08,
  headUp: 0.1,
  ankleHeight: 0.086, // ankle joint above the sole
  ankleBack: 0.085, // ankle joint behind the pedal axle
  wristBack: GRIP_Y, // wrist behind the grip centre (0.068)
  wristUp: -GRIP_Z, // wrist above the grip centre (0.03)
};

// ---- Joint / frame indices ---------------------------------------------------
export const J = {
  pelvis: 0,
  chest: 1,
  neckBase: 2,
  headBase: 3,
  head: 4,
  shL: 5,
  elL: 6,
  wrL: 7,
  shR: 8,
  elR: 9,
  wrR: 10,
  hipL: 11,
  knL: 12,
  anL: 13,
  hipR: 14,
  knR: 15,
  anR: 16,
} as const;
const JOINT_COUNT = 17;

export const F = {
  pelvis: 0,
  chest: 1,
  head: 2,
  handL: 3,
  handR: 4,
  footL: 5,
  footR: 6,
} as const;
const FRAME_COUNT = 7;

export class RiderPose {
  public j: THREE.Vector3[] = [];
  public q: THREE.Quaternion[] = [];
  /** Anatomical eye point. */
  public eye = new THREE.Vector3();
  /** First-person camera point (eye + helmet-cam offset). */
  public cam = new THREE.Vector3();

  constructor() {
    for (let i = 0; i < JOINT_COUNT; i++) this.j.push(new THREE.Vector3());
    for (let i = 0; i < FRAME_COUNT; i++) this.q.push(new THREE.Quaternion());
  }

  public copy(o: RiderPose): this {
    for (let i = 0; i < JOINT_COUNT; i++) this.j[i].copy(o.j[i]);
    for (let i = 0; i < FRAME_COUNT; i++) this.q[i].copy(o.q[i]);
    this.eye.copy(o.eye);
    this.cam.copy(o.cam);
    return this;
  }

  /** Rigidly move the whole pose (matrix must be rotation + translation). */
  public transform(m: THREE.Matrix4, rot: THREE.Quaternion): this {
    for (let i = 0; i < JOINT_COUNT; i++) this.j[i].applyMatrix4(m);
    for (let i = 0; i < FRAME_COUNT; i++) this.q[i].premultiply(rot);
    this.eye.applyMatrix4(m);
    this.cam.applyMatrix4(m);
    return this;
  }

  public blend(a: RiderPose, b: RiderPose, t: number): this {
    for (let i = 0; i < JOINT_COUNT; i++) this.j[i].lerpVectors(a.j[i], b.j[i], t);
    for (let i = 0; i < FRAME_COUNT; i++) this.q[i].slerpQuaternions(a.q[i], b.q[i], t);
    this.eye.lerpVectors(a.eye, b.eye, t);
    this.cam.lerpVectors(a.cam, b.cam, t);
    return this;
  }
}

/** Per-frame inputs for the riding pose, all in chassis space. */
export interface RideInput {
  bb: THREE.Vector3;
  pedalL: THREE.Vector3;
  pedalR: THREE.Vector3;
  footPitchL: number;
  footPitchR: number;
  gripL: THREE.Vector3;
  gripR: THREE.Vector3;
  restGripL: THREE.Vector3;
  restGripR: THREE.Vector3;
  barRight: THREE.Vector3;
  barFwd: THREE.Vector3;
  barUp: THREE.Vector3;
  saddleTop: THREE.Vector3;
  saddleRearZ: number;
  saddleNoseZ: number;
  rearTyreTopY: number;
  rearAxleZ: number;
  crouch: number;
  shift: number;
  lean: number;
  pedal: number;
  crankAngle: number;
  handsOff: number;
  /** 0..1 arms thrown out wide (no-hander). Needs handsOff as well. */
  armsOut: number;
  airExtend: number;
  airTuck: number;
  heave: number;
  pitchComp: number;
  rollComp: number;
  yawComp: number;
  steer: number;
  /** -1..1 leading into a 360 spin (+ = turning left): head and shoulders wind in, inside knee out. */
  spinLead: number;
  /** 0..1 tucked up for a flip. */
  flipTuck: number;
  /** -1..1 where the head spots during a flip (+ = thrown back, backflip). */
  flipLook: number;
  /** -1..1 whip / tabletop body english (+ = bike laid over to the right). */
  style: number;
  /** 0..1 springing up off the pedals (hop release / take-off). */
  pop: number;
  /**
   * 0..1 whip / tabletop: the upper body is put back square to the direction of travel and level
   * (shoulders and head looking down the trail) while the bike turns and lays over underneath, and
   * the hips come off the bike's centre line toward its high side. Uses `tilt`.
   */
  square: number;
  /** Bike orientation relative to the yaw-only root (for keeping the head level). */
  tilt: THREE.Quaternion;
  /**
   * Optional, from the bike rig. Unit grip axes pointing outboard (they carry the bar's sweep);
   * a zero vector means "not given" and the hand lines up with `barRight` instead.
   */
  gripAxisL: THREE.Vector3;
  gripAxisR: THREE.Vector3;
  /** Rubber radius the fingers close round. */
  gripRadius: number;
  /**
   * Where the index-finger pad rests on the front face of each brake blade (steer and the current
   * lever pull applied). Only read when `hasLever` is true; otherwise the rider estimates it.
   */
  leverPadL: THREE.Vector3;
  leverPadR: THREE.Vector3;
  hasLever: boolean;
}

export function createRideInput(): RideInput {
  return {
    bb: v3(),
    pedalL: v3(),
    pedalR: v3(),
    footPitchL: 0,
    footPitchR: 0,
    gripL: v3(),
    gripR: v3(),
    restGripL: v3(),
    restGripR: v3(),
    barRight: v3(-1, 0, 0),
    barFwd: v3(0, 0, 1),
    barUp: v3(0, 1, 0),
    saddleTop: v3(),
    saddleRearZ: 0,
    saddleNoseZ: 0,
    rearTyreTopY: 0,
    rearAxleZ: 0,
    crouch: 0,
    shift: 0,
    lean: 0,
    pedal: 0,
    crankAngle: 0,
    handsOff: 0,
    armsOut: 0,
    airExtend: 0,
    airTuck: 0,
    heave: 0,
    pitchComp: 0,
    rollComp: 0,
    yawComp: 0,
    steer: 0,
    spinLead: 0,
    flipTuck: 0,
    flipLook: 0,
    style: 0,
    pop: 0,
    square: 0,
    tilt: new THREE.Quaternion(),
    gripAxisL: v3(),
    gripAxisR: v3(),
    gripRadius: 0.0165,
    leverPadL: v3(),
    leverPadR: v3(),
    hasLever: false,
  };
}

/** The slice of the bike rig the hands are fitted to (rest pose, chassis space). */
export interface HandRig {
  crown: THREE.Vector3;
  steerAxis: THREE.Vector3;
  gripAxisL: THREE.Vector3;
  gripAxisR: THREE.Vector3;
  gripRadius: number;
  leverPadL: THREE.Vector3;
  leverPadR: THREE.Vector3;
  leverPivotL: THREE.Vector3;
  leverPivotR: THREE.Vector3;
}

const BAR_UP = new THREE.Vector3(0, 1, 0);

/**
 * Fill the hand-contact inputs from the rig: swept grip axes and the brake-blade pads, turned
 * with the bars. `leverAngle` is the angle BikeModel gives the left lever group about the bar-up
 * axis (the right one mirrors it).
 */
export function fillHandContacts(inp: RideInput, rig: HandRig, steer: number, leverAngle: number): void {
  inp.gripAxisL.copy(rig.gripAxisL).applyAxisAngle(rig.steerAxis, steer);
  inp.gripAxisR.copy(rig.gripAxisR).applyAxisAngle(rig.steerAxis, steer);
  inp.leverPadL
    .copy(rig.leverPadL)
    .sub(rig.leverPivotL)
    .applyAxisAngle(BAR_UP, leverAngle)
    .add(rig.leverPivotL)
    .sub(rig.crown)
    .applyAxisAngle(rig.steerAxis, steer)
    .add(rig.crown);
  inp.leverPadR
    .copy(rig.leverPadR)
    .sub(rig.leverPivotR)
    .applyAxisAngle(BAR_UP, -leverAngle)
    .add(rig.leverPivotR)
    .sub(rig.crown)
    .applyAxisAngle(rig.steerAxis, steer)
    .add(rig.crown);
  inp.gripRadius = rig.gripRadius;
  inp.hasLever = true;
}

// ---- Scratch ------------------------------------------------------------------
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
const _e = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _eul = new THREE.Euler();
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
// Named scratch for the riding solve (no per-frame allocation).
const _torsoDir = new THREE.Vector3();
const _chestX = new THREE.Vector3();
const _chestZ = new THREE.Vector3();
const _pelvisX = new THREE.Vector3();
const _pelvisY = new THREE.Vector3();
const _headUp = new THREE.Vector3();
const _headFwd = new THREE.Vector3();
const _squareX = new THREE.Vector3();
const _unTilt = new THREE.Quaternion();
/** Whip / tabletop: how far the torso, shoulders and hips are put back square to the trail, and how far the hips can leave the bike's centre line (m). */
const SQUARE_TORSO = 0.78;
const SQUARE_SHOULDERS = 0.88;
const SQUARE_HIPS = 0.42;
const SQUARE_HIP_SHIFT = 0.5;
const SQUARE_HIP_SHIFT_MAX = 0.3;
// Named scratch for the crash solve.
const _body = new THREE.Quaternion();
const _bodyX = new THREE.Vector3();
const _bodyZ = new THREE.Vector3();
const _spine = new THREE.Vector3();
const _neckDir = new THREE.Vector3();
const _thDir = new THREE.Vector3();
const _crash = { t: 0, kA: 0, kB: 0, kC: 0, flail: 0, mirror: false };

/** Analytic two-bone IK: mid joint for a chain a -> mid -> c bending toward `pole`. */
function ik2(
  a: THREE.Vector3,
  c: THREE.Vector3,
  l1: number,
  l2: number,
  pole: THREE.Vector3,
  out: THREE.Vector3
): void {
  _d.subVectors(c, a);
  let dist = _d.length();
  if (dist < 1e-5) {
    _d.set(0, -1, 0);
    dist = 1e-5;
  } else {
    _d.multiplyScalar(1 / dist);
  }
  const dd = clamp(dist, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
  const along = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  _e.copy(pole).addScaledVector(_d, -pole.dot(_d));
  if (_e.lengthSq() < 1e-8) {
    _e.set(0, 0, 1).addScaledVector(_d, -_d.z);
    if (_e.lengthSq() < 1e-8) _e.set(1, 0, 0);
  }
  _e.normalize();
  out.copy(a).addScaledVector(_d, along).addScaledVector(_e, h);
}

/** A crash bone direction: the three key poses blended, plus a decaying flail, in the body's frame. */
function crashDir(idx: number, phase: number, target: THREE.Vector3): THREE.Vector3 {
  const cr = _crash;
  const A0 = POSE_FLUNG[idx];
  const B0 = POSE_TUCK[idx];
  const C0 = POSE_REST[idx];
  const t = cr.t;
  target.set(
    A0[0] * cr.kA + B0[0] * cr.kB + C0[0] * cr.kC + Math.sin(t * 13 + phase) * cr.flail,
    A0[1] * cr.kA + B0[1] * cr.kB + C0[1] * cr.kC + Math.cos(t * 11 + phase * 1.7) * cr.flail * 0.6,
    A0[2] * cr.kA + B0[2] * cr.kB + C0[2] * cr.kC + Math.sin(t * 9 + phase * 2.3) * cr.flail
  );
  if (cr.mirror) target.x = -target.x; // mirror the sprawl with the fall side
  return target.normalize().applyQuaternion(_body);
}

interface Segment {
  mesh: THREE.Mesh;
  rest: number;
}

/** Model detail: the local player's hero build, or the lighter standard build for ghosts and other riders. */
export type RiderDetail = ModelDetail;

// Finger poses off the bar: absolute bone angles (see RiderHand). Relaxed half-curl, and spread flat.
const OPEN_FINGER = [-0.42, -1.0, -1.4];
const SPREAD_FINGER = [-0.1, -0.3, -0.48];
const OPEN_INDEX = [-0.3, -0.8, -1.15];

/** Crease angles (degrees) below which the kit and the helmet shell are shaded smooth. */
const SOFT = 58;
const SHELL_SOFT = 38;

export class Rider {
  public group = new THREE.Group();
  public triangles = 0;
  public readonly detail: RiderDetail;

  private geos: THREE.BufferGeometry[] = [];
  private mats: BikeMaterials;
  private lensMat: THREE.MeshStandardMaterial;
  /** See-through copies of the fabric material, one per upper arm, for fading it in helmet view (made on first use). */
  private fpArmMat: THREE.MeshStandardMaterial[] = [];
  private pelvis!: THREE.Mesh;
  private torso!: THREE.Mesh;
  private neck!: Segment;
  private head = new THREE.Group();
  private upperArm: Segment[] = [];
  /** Helmet view: whip / tabletop body english is toned down and the upper arms drop out of frame. */
  private firstPerson = false;
  private fpStyle = 0;
  private forearm: Segment[] = [];
  private hand: THREE.Mesh[] = [];
  private hands: RiderHand[] = [];
  private thigh: Segment[] = [];
  private shin: Segment[] = [];
  private foot: THREE.Mesh[] = [];
  /** Meshes that are drawn shadow-only in helmet view, and what they wore before. */
  private fpHidden: THREE.Mesh[] = [];
  private fpSaved: THREE.Material[] = [];
  private limbSaved: THREE.Material[] = [];

  // ---- Hand state handed from the solve to applyPose (no allocation) -------------------
  /** Brake-blade pad point in each hand's frame (y, z), lever released, and how it moves when pulled. */
  private leverY = [0.12, 0.12];
  private leverZ = [-0.03, -0.03];
  private leverPullY = [0, 0];
  private leverPullZ = [0, 0];
  private gripRadius = 0.0165;
  private fingerAngles = [new Float32Array(CHAINS * 3), new Float32Array(CHAINS * 3)];
  private armsWide = 0;
  /** 0..1 how hard the rider is holding on (soaking up a hit, crouched, bracing for a landing). */
  private squeeze = 0;

  constructor(mats: BikeMaterials, livery: LiveryConfig | string, detail: RiderDetail = 'hero') {
    this.mats = mats;
    this.detail = detail === 'standard' ? 'standard' : 'hero';
    this.group.matrixAutoUpdate = true;
    // The goggle lens is the one surface the three shared materials cannot do: a tinted mirror.
    this.lensMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.14, metalness: 0.3 });
    this.build(livery);
  }

  public dispose(): void {
    for (const g of this.geos) g.dispose();
    this.geos.length = 0;
    this.lensMat.dispose();
    for (const m of this.fpArmMat) m.dispose();
    this.fpArmMat.length = 0;
    this.group.clear();
  }

  private mesh(builder: GeoBuilder, mat: THREE.Material, parent: THREE.Object3D = this.group, smooth = 0): THREE.Mesh {
    const geo = builder.build(smooth);
    this.triangles += builder.triangles;
    return this.meshOf(geo, mat, parent);
  }

  private meshOf(geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = this.group): THREE.Mesh {
    this.geos.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  }

  private build(livery: LiveryConfig | string): void {
    const matte = this.mats.matte;
    const hero = this.detail === 'hero';
    const ctx: PartCtx = { kit: buildRiderKit(livery), hero, pattern: typeof livery === 'object' && livery ? livery.pattern : undefined };

    // Cloth over a body is shaded as a soft surface (edges sharper than SOFT stay crisp: hems,
    // straps, plates); the helmet shell keeps its moulded edges but loses its facets.
    const kit = this.mats.kit;
    this.pelvis = this.mesh(buildPelvis(ctx), kit, this.group, SOFT);
    this.torso = this.mesh(buildTorso(ctx), kit, this.group, SOFT);
    this.neck = { mesh: this.mesh(buildNeck(ctx), matte, this.group), rest: 1 };

    // Helmet: gloss shell, soft goggle frame and strap, tinted lens.
    const head = buildHead(ctx);
    const shell = this.mesh(head.shell, this.mats.paint, this.head, SHELL_SOFT);
    const soft = this.mesh(head.soft, matte, this.head);
    const lens = this.mesh(head.lens, this.lensMat, this.head);
    this.group.add(this.head);
    this.fpHidden.push(this.pelvis, this.torso, this.neck.mesh, shell, soft, lens);

    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      this.upperArm.push({ mesh: this.mesh(buildUpperArm(ctx), kit, this.group, SOFT), rest: BODY.upperArm });
      this.forearm.push({ mesh: this.mesh(buildForearm(ctx, side), kit, this.group, SOFT), rest: BODY.forearm });
      const hand = new RiderHand(ctx.kit, side, hero);
      this.hands.push(hand);
      this.triangles += hand.triangles;
      this.hand.push(this.meshOf(hand.geometry, matte));
    }
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      this.thigh.push({ mesh: this.mesh(buildThigh(ctx, side), kit, this.group, SOFT), rest: BODY.thigh });
      this.shin.push({ mesh: this.mesh(buildShin(ctx, side), kit, this.group, SOFT), rest: BODY.shin });
      this.foot.push(this.mesh(buildFoot(ctx, side), matte));
    }
  }

  /**
   * Helmet view. The lens sits at the sternum, inside the body, so the head, neck, torso and
   * pelvis are drawn shadow-only; forearms, gloves and legs stay. Materials are only touched
   * while the view is on (and put back when it goes off), so a ghost's or a far stand-in's
   * re-skinned materials are never disturbed.
   */
  public setFirstPerson(enabled: boolean): void {
    if (enabled === this.firstPerson) return;
    this.firstPerson = enabled;
    if (enabled) {
      this.fpSaved.length = 0;
      for (const m of this.fpHidden) {
        this.fpSaved.push(m.material as THREE.Material);
        m.material = this.mats.shadowOnly;
      }
      this.limbSaved.length = 0;
      while (this.fpArmMat.length < 2) {
        const m = this.mats.kit.clone();
        m.transparent = true;
        m.depthWrite = false;
        this.fpArmMat.push(m);
      }
      for (const seg of this.upperArm) this.limbSaved.push(seg.mesh.material as THREE.Material);
      for (const seg of this.thigh) this.limbSaved.push(seg.mesh.material as THREE.Material);
    } else {
      for (let i = 0; i < this.fpHidden.length; i++) this.fpHidden[i].material = this.fpSaved[i] ?? this.mats.kit;
      for (let i = 0; i < 2; i++) {
        this.upperArm[i].mesh.material = this.limbSaved[i] ?? this.mats.kit;
        this.thigh[i].mesh.material = this.limbSaved[2 + i] ?? this.mats.kit;
      }
    }
  }

  // =============================================================================
  // Riding pose (chassis space)
  // =============================================================================
  public solveRide(inp: RideInput, out: RiderPose): void {
    const j = out.j;
    const q = out.q;
    const c = clamp(inp.crouch, 0, 1);
    const w = clamp(inp.shift, -1, 1);
    const back = Math.max(0, -w);
    const fwd = Math.max(0, w);
    const lean = clamp(inp.lean, -1, 1);
    const pd = clamp(inp.pedal, 0, 1);
    const off = clamp(inp.handsOff, 0, 1);
    const wideIn = clamp(inp.armsOut, 0, 1);
    const wide = wideIn * wideIn * (3 - 2 * wideIn);
    const spin = clamp(inp.spinLead, -1, 1);
    const spinA = Math.abs(spin);
    const ftk = clamp(inp.flipTuck, 0, 1);
    const style = clamp(inp.style, -1, 1);
    const styleA = Math.abs(style);
    const pop = clamp(inp.pop, 0, 1);
    // 0..1 the bike pitched nose up (a steep lip face): pitchComp is half the nose-up pitch.
    const noseUp = smoothstep(0.05, 0.2, inp.pitchComp);
    // Whip / tabletop: the trail's frame seen from the bike (the bike turns and lays over; the
    // shoulders do not).
    const sq = clamp(inp.square || 0, 0, 1);
    if (sq > 0.001) {
      _unTilt.copy(inp.tilt).invert();
      _squareX.set(1, 0, 0).applyQuaternion(_unTilt);
    }
    // Helmet view only: keep most of the shoulder twist out of a whip / tabletop, so the
    // trailing arm is not swung across the lens. The chase view is untouched.
    const fp = this.firstPerson ? 1 : 0;
    const fpTwist = 1 - 0.65 * fp * Math.min(1, styleA * 2.5);
    this.fpStyle = styleA;
    this.armsWide = wide;
    this.squeeze = clamp(Math.max(c * 0.9, Math.abs(inp.heave) * 9, inp.airTuck, pop), 0, 1);
    if (inp.gripRadius > 0.005) this.setGripRadius(inp.gripRadius);

    // ---- Feet on the pedals ------------------------------------------------------
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const pedal = i === 0 ? inp.pedalL : inp.pedalR;
      const pitch = i === 0 ? inp.footPitchL : inp.footPitchR;
      const fq = q[i === 0 ? F.footL : F.footR];
      _eul.set(pitch, side * (0.1 + 0.05 * Math.abs(lean)), 0, 'YXZ');
      fq.setFromEuler(_eul);
      _a.set(side * 0.004, 0.009 + BODY.ankleHeight, -BODY.ankleBack).applyQuaternion(fq);
      j[i === 0 ? J.anL : J.anR].copy(pedal).add(_a);
    }

    // ---- Hands on the grips (or hovering during a barspin) -------------------------
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const grip = i === 0 ? inp.gripL : inp.gripR;
      const rest = i === 0 ? inp.restGripL : inp.restGripR;
      const hq = q[i === 0 ? F.handL : F.handR];
      const wr = j[i === 0 ? J.wrL : J.wrR];
      // Gripping frame: X along the grip (to the rider's right), Y over the top of the grip.
      const droop = 0.3 + 0.25 * c - 0.2 * back;
      const axis = i === 0 ? inp.gripAxisL : inp.gripAxisR;
      if (axis.lengthSq() > 0.25) _x.copy(axis).multiplyScalar(-side).normalize();
      else _x.copy(inp.barRight);
      _y.copy(inp.barFwd).multiplyScalar(Math.cos(droop)).addScaledVector(inp.barUp, -Math.sin(droop));
      _y.addScaledVector(_x, -_y.dot(_x));
      quatFromYX(hq, _y, _x);
      _a.set(0, -BODY.wristBack, BODY.wristUp).applyQuaternion(hq);
      wr.copy(grip).add(_a);
      // Where the brake blade is in this hand's frame (taken while the hand is still on the bar).
      _q2.copy(hq).invert();
      if (inp.hasLever) {
        _b.copy(i === 0 ? inp.leverPadL : inp.leverPadR).sub(wr).applyQuaternion(_q2);
        this.leverPullY[i] = 0;
        this.leverPullZ[i] = 0;
      } else {
        _b.copy(grip)
          .addScaledVector(inp.barRight, side * LEVER_INBOARD)
          .addScaledVector(inp.barFwd, LEVER_AHEAD)
          .addScaledVector(inp.barUp, -LEVER_BELOW)
          .sub(wr)
          .applyQuaternion(_q2);
        _c.copy(inp.barFwd).multiplyScalar(-LEVER_TRAVEL).applyQuaternion(_q2);
        this.leverPullY[i] = _c.y;
        this.leverPullZ[i] = _c.z;
      }
      this.leverY[i] = _b.y;
      this.leverZ[i] = _b.z;
      if (off > 0.001) {
        // Let go: hands float up and back, palms open toward where the bar will return.
        _x.set(-1, 0, 0);
        _y.set(side * -0.12, -0.5, 0.86);
        quatFromYX(_q1, _y, _x);
        _b.copy(rest).add(_c.set(side * 0.03, 0.13, -0.15));
        _a.set(0, -BODY.wristBack, BODY.wristUp).applyQuaternion(_q1);
        _b.add(_a);
        wr.lerp(_b, off);
        hq.slerp(_q1, off);
      }
    }

    // ---- Pelvis + torso targets -----------------------------------------------------
    const sway = Math.sin(inp.crankAngle) * 0.014 * pd;
    const pel = j[J.pelvis];
    pel.set(
      // Cornering: the bike is leaned further than the rider, so the hips come off the saddle
      // line toward the outside of the turn (the high side) while the chest stays over the bars.
      // (Not in helmet view, where it would only swing the arms further into the picture.)
      lerp(-inp.rollComp * 0.085 * (1 - styleA) - lean * 0.015, lean * 0.05, fp) + sway + style * 0.085 + spin * 0.03,
      inp.bb.y +
        0.75 -
        0.2 * c -
        0.15 * back +
        0.02 * fwd +
        0.035 * pd +
        0.05 * inp.airExtend -
        0.08 * inp.airTuck +
        inp.heave +
        0.07 * pop -
        0.07 * spinA -
        0.11 * ftk -
        0.03 * styleA -
        0.1 * wide,
      inp.bb.z -
        0.185 -
        0.03 * c -
        0.27 * back +
        0.17 * fwd +
        0.045 * pd -
        0.04 * off +
        Math.min(0, inp.pitchComp) * 0.4 -
        0.05 * wide -
        0.04 * ftk
    );
    // Whip / tabletop: the body stays over the bike in the world rather than square to a bike that
    // is laid over, so the hips come off its centre line toward the high side (as far as legs allow).
    if (sq > 0.001) {
      _a.subVectors(pel, inp.bb);
      _b.copy(_a).applyQuaternion(_unTilt).sub(_a);
      const len = _b.length();
      if (len > 1e-4) pel.addScaledVector(_b, Math.min(sq * SQUARE_HIP_SHIFT, SQUARE_HIP_SHIFT_MAX / len));
    }
    // Stay clear of the saddle and the rear tyre.
    {
      const overSaddle = smoothstep(inp.saddleRearZ - 0.1, inp.saddleRearZ + 0.02, pel.z);
      const minY = lerp(inp.rearTyreTopY + 0.165, inp.saddleTop.y + 0.115, overSaddle);
      if (pel.y < minY) pel.y = minY;
    }

    // Torso lean forward from vertical (bike space), partly compensated for bike pitch.
    let tau = 0.7 + 0.3 * c - 0.2 * back + 0.24 * fwd + 0.04 * pd + inp.pitchComp - 0.1 * off - 0.12 * inp.airExtend;
    // Tricks: tucked over the bars for spins / flips, chest lifted and opened for a no-hander.
    tau += 0.12 * spinA + 0.24 * ftk - 0.1 * pop;
    tau = lerp(clamp(tau, 0.05, 1.35), 0.14, wide * 0.92);
    const roll = -lean * 0.15 + inp.rollComp + Math.cos(inp.crankAngle) * 0.03 * pd - spin * 0.1;
    // (shoulders and chest turn with the bars, and a little further into a leaned corner)
    const twist = inp.yawComp * fpTwist + inp.steer * (0.3 - 0.12 * fp) + lean * 0.16 + spin * 0.3 - style * 0.24 * fpTwist;
    const torsoLen = BODY.torso - 0.035 * c;

    const torsoDir = _torsoDir.set(0, Math.cos(tau), Math.sin(tau)).applyAxisAngle(Z, roll);
    if (sq > 0.001) {
      // The same forward lean, but measured from the trail's level instead of the bike's.
      const lean0 = clamp(tau - inp.pitchComp, 0.05, 1.35);
      _a.set(0, Math.cos(lean0), Math.sin(lean0)).applyQuaternion(_unTilt);
      torsoDir.lerp(_a, sq * SQUARE_TORSO).normalize();
    }
    const chest = j[J.chest];
    chest.copy(pel).addScaledVector(torsoDir, torsoLen);

    const maxLeg = (BODY.thigh + BODY.shin) * 0.985;
    const maxArm = (BODY.upperArm + BODY.forearm) * 0.985;
    const chestX = _chestX;
    const pelvisX = _pelvisX;
    const pelvisY = _pelvisY;

    // ---- Constraint relaxation: legs and arms must reach ----------------------------
    for (let iter = 0; iter < 6; iter++) {
      torsoDir.subVectors(chest, pel).normalize();
      // Frames from the current guess
      chestX.set(Math.cos(twist), 0, -Math.sin(twist));
      if (sq > 0.001) chestX.lerp(_squareX, sq * SQUARE_SHOULDERS);
      chestX.addScaledVector(torsoDir, -chestX.dot(torsoDir)).normalize();
      pelvisY.set(0, 1, 0).lerp(torsoDir, 0.5).normalize();
      pelvisX.set(Math.cos(twist * 0.35), 0, -Math.sin(twist * 0.35));
      if (sq > 0.001) pelvisX.lerp(_squareX, sq * SQUARE_HIPS);
      pelvisX.addScaledVector(pelvisY, -pelvisX.dot(pelvisY)).normalize();

      // Legs
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? 1 : -1;
        const hip = j[i === 0 ? J.hipL : J.hipR];
        hip.copy(pel).addScaledVector(pelvisX, side * BODY.hipHalf).addScaledVector(pelvisY, -0.02);
        const an = j[i === 0 ? J.anL : J.anR];
        _a.subVectors(an, hip);
        const dist = _a.length();
        if (dist > maxLeg) {
          _a.multiplyScalar(((dist - maxLeg) / dist) * 0.6);
          pel.add(_a);
          chest.add(_a);
        }
      }
      // Arms
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? 1 : -1;
        const sh = j[i === 0 ? J.shL : J.shR];
        sh.copy(chest).addScaledVector(chestX, side * BODY.shoulderHalf).addScaledVector(torsoDir, -0.012);
        const wr = j[i === 0 ? J.wrL : J.wrR];
        _a.subVectors(wr, sh);
        const dist = _a.length();
        if (dist > maxArm) {
          // (thrown-out arms are re-aimed from the shoulders below, so they must not drag the chest)
          _a.multiplyScalar(((dist - maxArm) / dist) * 0.7 * (1 - wide));
          chest.add(_a);
          pel.addScaledVector(_a, 0.3);
        }
      }
      // Keep the spine length
      _a.subVectors(chest, pel);
      const len = _a.length();
      if (len > 1e-5) chest.copy(pel).addScaledVector(_a, torsoLen / len);
    }

    // ---- Final frames ---------------------------------------------------------------
    torsoDir.subVectors(chest, pel).normalize();
    chestX.set(Math.cos(twist), 0, -Math.sin(twist));
    if (sq > 0.001) chestX.lerp(_squareX, sq * SQUARE_SHOULDERS);
    quatFromYX(q[F.chest], torsoDir, chestX);
    pelvisY.set(0, 1, 0).lerp(torsoDir, 0.5).normalize();
    pelvisX.set(Math.cos(twist * 0.35), 0, -Math.sin(twist * 0.35));
    if (sq > 0.001) pelvisX.lerp(_squareX, sq * SQUARE_HIPS);
    quatFromYX(q[F.pelvis], pelvisY, pelvisX);
    chestX.set(1, 0, 0).applyQuaternion(q[F.chest]);
    const chestZ = _chestZ.set(0, 0, 1).applyQuaternion(q[F.chest]);
    pelvisX.set(1, 0, 0).applyQuaternion(q[F.pelvis]);
    pelvisY.set(0, 1, 0).applyQuaternion(q[F.pelvis]);

    // ---- Limbs ------------------------------------------------------------------------
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const outside = lean * side < 0 ? Math.abs(lean) : 0; // this limb is on the outside of the turn
      const inside = lean * side > 0 ? Math.abs(lean) : 0;

      // Leg
      const hip = j[i === 0 ? J.hipL : J.hipR];
      hip.copy(pel).addScaledVector(pelvisX, side * BODY.hipHalf).addScaledVector(pelvisY, -0.02);
      const an = j[i === 0 ? J.anL : J.anR];
      // Knee splay: out on the outside of a corner, the inside knee thrown open into a
      // spin, the top knee opened over a laid-flat bike, both pinched in for a no-hander.
      const spinIn = spin * side > 0 ? spinA : -0.2 * spinA;
      const styleUp = style * side > 0 ? styleA : -0.3 * styleA;
      _pole.set(
        side *
          (0.16 + 0.3 * outside + 0.12 * inside + 0.12 * c + 0.1 * off * (1 - wide) + 0.5 * spinIn + 0.36 * styleUp - 0.3 * wide),
        0.2,
        1
      );
      ik2(hip, an, BODY.thigh, BODY.shin, _pole, j[i === 0 ? J.knL : J.knR]);

      // Arm
      const sh = j[i === 0 ? J.shL : J.shR];
      sh.copy(chest).addScaledVector(chestX, side * BODY.shoulderHalf).addScaledVector(torsoDir, -0.012);
      const wr = j[i === 0 ? J.wrL : J.wrR];
      if (wide > 0.001) {
        // No-hander: arms thrown wide and up from the shoulders, a touch behind the
        // chest so they leave the first-person frame sideways. Palms forward.
        _a.copy(chestX)
          .multiplyScalar(side * 0.8)
          .addScaledVector(Y, 0.58)
          .addScaledVector(chestZ, -0.2)
          .normalize();
        _b.copy(sh).addScaledVector(_a, (BODY.upperArm + BODY.forearm) * 0.955);
        wr.lerp(_b, wide);
        const hq = q[i === 0 ? F.handL : F.handR];
        quatFromYX(_q1, _a, _c.copy(Y).multiplyScalar(side).addScaledVector(chestZ, -0.2));
        hq.slerp(_q1, wide);
      }
      // (Nose up on a steep lip the bars come back toward the chest and the bent outside arm
      // would flare out level with the shoulder: its elbow is kept lower and further back there.)
      const outsideLift = outside * (0.18 - 0.4 * noseUp);
      _pole
        .copy(chestX)
        .multiplyScalar(side * (0.8 + 0.14 * c + 0.2 * fwd - 0.45 * inside - 0.25 * noseUp * outside))
        .addScaledVector(chestZ, -0.6 + 0.2 * fwd - 0.2 * inside - 0.2 * noseUp * outside)
        .addScaledVector(Y, -0.5 - 0.22 * c + outsideLift - 0.6 * inside + 0.25 * fwd);
      if (wide > 0.001) _pole.lerp(_c.set(0, -1, 0).addScaledVector(chestZ, -0.5), wide);
      // Helmet view: with the bike laid over, hang the elbows towards the real ground so
      // a forearm runs down out of the frame instead of up across a top corner.
      if (fp > 0 && styleA > 0.001) {
        _q1.copy(inp.tilt).invert();
        _pole.addScaledVector(_c.set(0, -1, 0).applyQuaternion(_q1), 1.6 * styleA);
      }
      ik2(sh, wr, BODY.upperArm, BODY.forearm, _pole, j[i === 0 ? J.elL : J.elR]);
    }

    // ---- Neck + head --------------------------------------------------------------------
    const nb = j[J.neckBase];
    nb.copy(chest).addScaledVector(torsoDir, 0.032).addScaledVector(chestZ, 0.006);
    // Look target in root space: level, down the trail, glancing into the turn.
    // A spin is led with the head; a flip is spotted (head back for a backflip, chin in
    // for a frontflip); a no-hander is ridden head up.
    _eul.set(
      0.1 - 0.3 * wide - clamp(inp.flipLook, -1, 1) * 0.6,
      clamp(inp.steer * 0.55 + lean * 0.42 + spin * 0.95, -1.05, 1.05),
      -lean * 0.08 - spin * 0.1,
      'YXZ'
    );
    _q1.setFromEuler(_eul);
    _q2.copy(inp.tilt).invert();
    // Fade head world-levelling only when actually inverted (flips), never during a 90° whip!
    const worldUpY = 1 - 2 * (inp.tilt.x * inp.tilt.x + inp.tilt.z * inp.tilt.z);
    const level = smoothstep(-0.35, 0.35, worldUpY) * (1 - ftk * 0.85);
    _q3.identity().slerp(_q2, level).multiply(_q1);
    // The neck turns far enough to keep eyes locked on the landing through a full 90° whip.
    const hq = q[F.head];
    hq.copy(q[F.chest]).rotateTowards(_q3, 1.48);
    const headUp = _headUp.set(0, 1, 0).applyQuaternion(hq);
    const headFwd = _headFwd.set(0, 0, 1).applyQuaternion(hq);
    const hb = j[J.headBase];
    _c.copy(torsoDir).multiplyScalar(0.5).addScaledVector(headUp, 0.5).addScaledVector(chestZ, 0.12).normalize();
    hb.copy(nb).addScaledVector(_c, BODY.neck);
    j[J.head].copy(hb).addScaledVector(headUp, BODY.headUp).addScaledVector(headFwd, 0.018);
    out.eye.copy(j[J.head]).addScaledVector(headUp, 0.012).addScaledVector(headFwd, 0.1);
    // Raw first-person anchor (BikeModel damps its travel): a camera at the true
    // eye would look straight over the bars (they sit ~0.6 m below and only
    // ~0.2 m ahead of the eyes in an attack stance), so the view is taken from
    // the sternum instead, like a chest-mounted action cam. It rides with the
    // upper body and frames the real bars, hands, forearms and front wheel.
    out.cam.copy(chest).add(_c.set(0, FP_CAM_UP, FP_CAM_BACK));
  }

  // =============================================================================
  // Crash rag-doll (root space; ground plane at y = 0)
  // =============================================================================
  public solveCrash(t: number, fallDir: number, from: RiderPose, out: RiderPose): void {
    const j = out.j;
    const q = out.q;
    const p0 = from.j[J.pelvis];

    // Ballistic pelvis path: over the bars, land ~1.6 m ahead, slide to a stop.
    const tLand = 0.72;
    const restY = 0.125;
    const startY = Math.max(restY + 0.2, p0.y);
    const vy = (restY - startY + 4.9 * tLand * tLand) / tLand;
    let py: number;
    if (t < tLand) {
      py = startY + vy * t - 4.9 * t * t;
    } else {
      const tt = t - tLand;
      py = restY + 0.07 * Math.abs(Math.sin(tt * 9)) * Math.exp(-tt * 6.5);
    }
    const travel = 1 - Math.exp(-2.5 * t);
    const pel = j[J.pelvis];
    pel.set(p0.x + fallDir * 0.72 * travel, py, p0.z + 1.85 * travel);

    // Forward somersault ending flat on the back, feet pointing down the trail.
    const u = clamp(t / 0.95, 0, 1);
    const ease = 0.5 * (u * u * (3 - 2 * u)) + 0.5 * (1 - (1 - u) * (1 - u));
    const theta = lerp(0.7, Math.PI * 1.5, ease);
    const yaw = fallDir * 0.4 * ease;
    const wobble = Math.sin(t * 7.5) * 0.3 * (1 - ease);
    _q1.setFromAxisAngle(Y, yaw);
    _q2.setFromAxisAngle(Z, wobble);
    _q3.setFromAxisAngle(X, theta);
    const body = _body.copy(_q1).multiply(_q2).multiply(_q3);

    // Key-pose blend weights: flung -> tucked -> sprawled.
    const kB = smoothstep(0.22, 0.58, t) * (1 - smoothstep(0.62, 1.05, t));
    const kC = smoothstep(0.62, 1.05, t);
    const kA = Math.max(0, 1 - kB - kC);
    const flail = (1 - ease) * 0.22;
    const cr = _crash;
    cr.t = t;
    cr.kA = kA;
    cr.kB = kB;
    cr.kC = kC;
    cr.flail = flail;
    cr.mirror = fallDir < 0;
    const mirror = fallDir < 0;
    const L = mirror ? 1 : 0; // which anatomical side uses the "left" pose slots
    const bodyX = _bodyX.set(1, 0, 0).applyQuaternion(body);
    const bodyZ = _bodyZ.set(0, 0, 1).applyQuaternion(body);

    const spine = crashDir(0, 0.3, _spine);
    const chest = j[J.chest];
    chest.copy(pel).addScaledVector(spine, BODY.torso);
    quatFromYX(q[F.chest], spine, bodyX);
    quatFromYX(q[F.pelvis], _a.copy(spine).lerp(_b.set(0, 1, 0).applyQuaternion(body), 0.5), bodyX);
    const chestX = _chestX.set(1, 0, 0).applyQuaternion(q[F.chest]);

    const neckDir = crashDir(1, 1.1, _neckDir);
    j[J.neckBase].copy(chest).addScaledVector(spine, 0.032);
    j[J.headBase].copy(j[J.neckBase]).addScaledVector(neckDir, BODY.neck);
    j[J.head].copy(j[J.headBase]).addScaledVector(neckDir, BODY.headUp);
    quatFromYZ(q[F.head], neckDir, bodyZ);

    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const slot = i === L ? 0 : 1; // pose slot 0 = "left" set, 1 = "right" set
      const sh = j[i === 0 ? J.shL : J.shR];
      const el = j[i === 0 ? J.elL : J.elR];
      const wr = j[i === 0 ? J.wrL : J.wrR];
      sh.copy(chest).addScaledVector(chestX, side * BODY.shoulderHalf).addScaledVector(spine, -0.012);
      const ua = crashDir(2 + slot * 2, 2.0 + i, _c);
      el.copy(sh).addScaledVector(ua, BODY.upperArm);
      const fa = crashDir(3 + slot * 2, 3.1 + i, _c);
      wr.copy(el).addScaledVector(fa, BODY.forearm);
      quatFromYZ(q[i === 0 ? F.handL : F.handR], fa, bodyZ);

      const hip = j[i === 0 ? J.hipL : J.hipR];
      const kn = j[i === 0 ? J.knL : J.knR];
      const an = j[i === 0 ? J.anL : J.anR];
      hip.copy(pel).addScaledVector(bodyX, side * BODY.hipHalf).addScaledVector(spine, -0.02);
      const th = crashDir(6 + slot * 2, 4.2 + i, _thDir);
      kn.copy(hip).addScaledVector(th, BODY.thigh);
      const sn = crashDir(7 + slot * 2, 5.3 + i, _c);
      an.copy(kn).addScaledVector(sn, BODY.shin);
      // Foot: toes toward the body's front, and a slack ankle: toes dropped away from the shin
      // (more as the body comes to rest) and the feet falling open to the sides.
      const slack = 0.2 + 0.45 * cr.kC;
      _e.copy(bodyZ).addScaledVector(th, 0.4).addScaledVector(bodyX, side * 0.5 * cr.kC);
      _e.addScaledVector(sn, -_e.dot(sn)).normalize();
      _d.copy(sn).multiplyScalar(-Math.cos(slack)).addScaledVector(_e, Math.sin(slack));
      _e.multiplyScalar(Math.cos(slack)).addScaledVector(sn, Math.sin(slack));
      quatFromYZ(q[i === 0 ? F.footL : F.footR], _d, _e);
    }

    // Nothing sinks into the ground.
    for (let i = 0; i < JOINT_COUNT; i++) {
      const minY = GROUND_CLEAR[i];
      if (j[i].y < minY) j[i].y = minY;
    }
    const headUp = _a.set(0, 1, 0).applyQuaternion(q[F.head]);
    const headFwd = _b.set(0, 0, 1).applyQuaternion(q[F.head]);
    out.eye.copy(j[J.head]).addScaledVector(headUp, 0.012).addScaledVector(headFwd, 0.1);
    out.cam.copy(out.eye);
  }

  // =============================================================================
  // Pose -> meshes
  // =============================================================================
  public applyPose(pose: RiderPose, brake: number, handsOff: number): void {
    const j = pose.j;
    const q = pose.q;

    this.pelvis.position.copy(j[J.pelvis]);
    this.pelvis.quaternion.copy(q[F.pelvis]);

    // Torso spans pelvis -> chest, squared up to the shoulders.
    _a.subVectors(j[J.chest], j[J.pelvis]);
    const tl = _a.length();
    _x.set(1, 0, 0).applyQuaternion(q[F.chest]);
    quatFromYX(this.torso.quaternion, _a, _x);
    this.torso.position.copy(j[J.pelvis]);
    this.torso.scale.set(1, tl / BODY.torso, 1);

    _z.set(0, 0, 1).applyQuaternion(q[F.chest]);
    this.poseSegment(this.neck, j[J.neckBase], j[J.headBase], _z, BODY.neck);
    this.head.position.copy(j[J.head]);
    this.head.quaternion.copy(q[F.head]);

    const fp = this.firstPerson;
    const off = clamp(handsOff, 0, 1);
    const pull = clamp(brake, 0, 1);
    for (let i = 0; i < 2; i++) {
      const sh = j[i === 0 ? J.shL : J.shR];
      const el = j[i === 0 ? J.elL : J.elR];
      const wr = j[i === 0 ? J.wrL : J.wrR];
      const hq = q[i === 0 ? F.handL : F.handR];
      _c.copy(sh).add(wr).multiplyScalar(0.5);
      _pole.subVectors(el, _c);
      if (_pole.lengthSq() < 1e-6) _pole.copy(_z).multiplyScalar(-1);
      this.poseSegment(this.upperArm[i], sh, el, _pole, BODY.upperArm);
      // Helmet view: a whip or tabletop puts an upper arm right in front of the lens, so it is
      // dropped. In a hard corner an upper arm can also swing through the lens plane inside the
      // frame, where it would show cut open. That arm is faded out, by an amount that follows
      // how far into the picture it reaches: nothing switches at a threshold, so nothing pops.
      if (fp) {
        const fade = this.fpStyle > 0.12 ? 1 : this.lensFade(sh, el, pose.cam);
        let upMat: THREE.Material = this.limbSaved[i];
        if (fade >= 0.995) upMat = this.mats.shadowOnly;
        else if (fade > 0.005) {
          upMat = this.fpArmMat[i];
          this.fpArmMat[i].opacity = 1 - fade;
        }
        if (this.upperArm[i].mesh.material !== upMat) this.upperArm[i].mesh.material = upMat;
      }
      // The forearm twists with the hand, so the sleeve and cuff stay square to the glove. It is
      // squared to the hand's grip axis, which (unlike the back of the hand) never lines up with
      // the forearm, even with the arm coming straight down onto the bar.
      {
        const seg = this.forearm[i];
        _d.subVectors(wr, el);
        const len = _d.length();
        quatFromYX(seg.mesh.quaternion, _d, _e.set(1, 0, 0).applyQuaternion(hq));
        seg.mesh.position.copy(el);
        seg.mesh.scale.set(1, Math.max(0.05, len / BODY.forearm), 1);
      }
      this.hand[i].position.copy(wr);
      this.hand[i].quaternion.copy(hq);

      // Fingers: three wrapped round the grip with the thumb under it, the index finger hooked
      // over the brake blade and following it as it is pulled; all of them open when the hand
      // leaves the bar (relaxed for a barspin or a crash, spread for a no-hander).
      const hand = this.hands[i];
      const ang = this.fingerAngles[i];
      // The grip tightens under braking and whenever the body is working (a landing, a deep
      // crouch): relaxed, the fingers lie a hair off the rubber; clenched, they bite into it.
      const clench = Math.max(pull, this.squeeze);
      hand.gripAngles(this.gripRadius + lerp(GRIP_LOOSE, GRIP_TIGHT, clench), ang);
      hand.leverAngles(this.leverY[i] + this.leverPullY[i] * pull, this.leverZ[i] + this.leverPullZ[i] * pull, ang);
      ang[CHAIN.thumb * 3] = hand.thumbGrip[0];
      ang[CHAIN.thumb * 3 + 1] = hand.thumbGrip[1];
      if (off > 0.001) {
        const wide = this.armsWide;
        for (let c = 0; c < 4; c++) {
          for (let k = 0; k < 3; k++) {
            const open = lerp(c === CHAIN.index ? OPEN_INDEX[k] : OPEN_FINGER[k] - 0.05 * c, SPREAD_FINGER[k], wide);
            ang[c * 3 + k] = lerp(ang[c * 3 + k], open, off);
          }
        }
        const curl = hand.thumbCurl;
        ang[CHAIN.thumb * 3] = lerp(ang[CHAIN.thumb * 3], -0.5 * curl, off);
        ang[CHAIN.thumb * 3 + 1] = lerp(ang[CHAIN.thumb * 3 + 1], -0.2 * curl, off);
      }
      hand.pose(ang);

      const hip = j[i === 0 ? J.hipL : J.hipR];
      const kn = j[i === 0 ? J.knL : J.knR];
      const an = j[i === 0 ? J.anL : J.anR];
      _c.copy(hip).add(an).multiplyScalar(0.5);
      _pole.subVectors(kn, _c);
      if (_pole.lengthSq() < 1e-6) _pole.set(0, 0, 1).applyQuaternion(q[F.pelvis]);
      this.poseSegment(this.thigh[i], hip, kn, _pole, BODY.thigh);
      if (fp) {
        const thMat = this.fpStyle > 0.2 ? this.mats.shadowOnly : this.limbSaved[2 + i];
        if (this.thigh[i].mesh.material !== thMat) this.thigh[i].mesh.material = thMat;
      }
      this.poseSegment(this.shin[i], kn, an, _pole, BODY.shin);
      this.foot[i].position.copy(an);
      this.foot[i].quaternion.copy(q[i === 0 ? F.footL : F.footR]);
    }
  }

  /**
   * 0..1 how much of the segment a -> b shows cut open by the helmet camera's near plane: 0 while
   * it stays behind the lens or crosses the lens plane outside the picture, rising smoothly to 1
   * as the crossing point moves into the frame. (Root space: the view looks along +Z from `cam`,
   * give or take a few degrees, so the frame's edges are taken generously.)
   */
  private lensFade(a: THREE.Vector3, b: THREE.Vector3, cam: THREE.Vector3): number {
    const za = a.z - cam.z;
    const zb = b.z - cam.z;
    // (Fading starts as the elbow's surface, not its centre, reaches the lens plane.)
    const ahead = smoothstep(FP_NEAR - 0.045, FP_NEAR, zb);
    if (ahead <= 0) return 0;
    const t = za >= FP_NEAR ? 0 : (FP_NEAR - za) / Math.max(1e-4, zb - za);
    const x = Math.abs(a.x + (b.x - a.x) * t - cam.x);
    const y = a.y + (b.y - a.y) * t - (cam.y + 0.04);
    // Distance inside the nearest edge of the frame, at the lens plane (metres; negative = outside).
    const inside = Math.min(FP_NEAR * 1.72 - x, FP_NEAR * 0.75 - y, y + FP_NEAR * 1.25);
    return ahead * smoothstep(-0.09, -0.03, inside);
  }

  private setGripRadius(r: number): void {
    this.gripRadius = r;
  }

  private poseSegment(seg: Segment, a: THREE.Vector3, b: THREE.Vector3, front: THREE.Vector3, restLen: number): void {
    _d.subVectors(b, a);
    const len = _d.length();
    quatFromYZ(seg.mesh.quaternion, _d, front);
    seg.mesh.position.copy(a);
    seg.mesh.scale.set(1, Math.max(0.05, len / restLen), 1);
  }
}

/** Near plane of the game camera (metres): limbs that cross it in view are cut open. */
const FP_NEAR = 0.1;

// Finger clearance off the grip rubber: relaxed, and clenched (negative = pressed into it).
const GRIP_LOOSE = 0.0006;
const GRIP_TIGHT = -0.0024;

// Brake-blade pad relative to the grip centre when the rig does not supply it (metres).
const LEVER_INBOARD = 0.04;
const LEVER_AHEAD = 0.052;
const LEVER_BELOW = 0.014;
const LEVER_TRAVEL = 0.017;

/** First-person camera offset from the chest joint (shoulder-line centre), in chassis axes (metres). */
export const FP_CAM_UP = -0.075;
export const FP_CAM_BACK = -0.05;

// Minimum joint heights above the ground while rag-dolling.
const GROUND_CLEAR: number[] = (() => {
  const g = new Array<number>(JOINT_COUNT).fill(0.05);
  g[J.pelvis] = 0.115;
  g[J.chest] = 0.11;
  g[J.neckBase] = 0.1;
  g[J.headBase] = 0.11;
  g[J.head] = 0.135;
  g[J.shL] = g[J.shR] = 0.07;
  g[J.elL] = g[J.elR] = 0.05;
  g[J.wrL] = g[J.wrR] = 0.045;
  g[J.hipL] = g[J.hipR] = 0.1;
  g[J.knL] = g[J.knR] = 0.065;
  g[J.anL] = g[J.anR] = 0.075;
  return g;
})();

// Crash key poses: bone directions in the body frame (X left, Y toward the head, Z chest-forward).
// Order: spine, neck, upperArm L, forearm L, upperArm R, forearm R, thigh L, shin L, thigh R, shin R.
type Dir = [number, number, number];
const POSE_FLUNG: Dir[] = [
  [0, 1, 0.14],
  [0, 1, -0.2],
  [0.4, 0.7, 0.6],
  [0.15, 0.6, 0.8],
  [-0.45, 0.5, 0.75],
  [-0.1, 0.35, 0.95],
  [0.22, -0.9, 0.35],
  [0.1, -0.6, -0.8],
  [-0.26, -0.95, -0.1],
  [-0.1, -0.75, -0.65],
];
const POSE_TUCK: Dir[] = [
  [0, 0.95, 0.32],
  [0, 0.9, 0.4],
  [0.65, 0.1, 0.75],
  [-0.3, 0.6, 0.7],
  [-0.7, -0.2, 0.6],
  [0.2, 0.7, 0.6],
  [0.26, -0.45, 0.85],
  [0.0, -0.85, -0.5],
  [-0.3, -0.7, 0.65],
  [0.0, -0.6, -0.8],
];
const POSE_REST: Dir[] = [
  [0.04, 1, 0],
  [0.12, 1, 0.02],
  [0.93, 0.26, -0.08],
  [0.6, 0.8, -0.03],
  [-0.72, -0.66, -0.09],
  [-0.3, -0.95, -0.03],
  [0.28, -0.95, -0.05],
  [0.12, -0.99, -0.03],
  [-0.3, -0.72, 0.62],
  [-0.05, -0.72, -0.69],
];
