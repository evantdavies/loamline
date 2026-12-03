import * as THREE from 'three';
import { BikeMaterials } from './bikeParts';
import { GeoBuilder, clamp, lerp, quatFromYX, quatFromYZ, ringXY, ringXZ, smoothstep, v3 } from './geo';

/**
 * Low-poly IK rider.
 *
 * The rider is a puppet: every frame a set of joint positions is solved in
 * bike (chassis) space - feet pinned to the pedals, hands to the grips, pelvis
 * and chest driven by crouch / weight shift / lean - and each limb segment
 * mesh is then oriented between its two joints. Nothing is baked.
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
  wristBack: 0.068, // wrist behind the grip centre
  wristUp: 0.03, // wrist above the grip centre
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
  /** Bike orientation relative to the yaw-only root (for keeping the head level). */
  tilt: THREE.Quaternion;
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
    tilt: new THREE.Quaternion(),
  };
}

// ---- Pro Downhill / Freeride Kit Palette ------------------------------------
// Full-face helmet, black wrap goggles, long-sleeve athletic jersey, tapered DH pants, black flat-pedal shoes.
const COL = {
  helmet: '#f0eee8',
  helmetDark: '#1b1e24',
  visorUnderside: '#16181d',
  lens: '#0c0e13',
  lensFrame: '#161920',
  jersey: '#2b303c',
  jerseyShade: '#1f232c',
  collar: '#15181f',
  pants: '#464b57',
  pantsDark: '#323640',
  skin: '#cfa07a',
  glove: '#1a1d24',
  gloveDark: '#111318',
  shoe: '#17191f',
  sole: '#2a231c',
  strap: '#1c2028',
};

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

interface Segment {
  mesh: THREE.Mesh;
  rest: number;
}

export class Rider {
  public group = new THREE.Group();
  public triangles = 0;

  private geos: THREE.BufferGeometry[] = [];
  private mats: BikeMaterials;
  private pelvis!: THREE.Mesh;
  private torso!: THREE.Mesh;
  private neck!: Segment;
  private head = new THREE.Group();
  private headMeshes: THREE.Mesh[] = [];
  private upperArm: Segment[] = [];
  /** Helmet view: whip / tabletop body english is toned down and the upper arms drop out of frame. */
  private firstPerson = false;
  private fpStyle = 0;
  private forearm: Segment[] = [];
  private hand: THREE.Mesh[] = [];
  private finger: THREE.Mesh[] = [];
  private thigh: Segment[] = [];
  private shin: Segment[] = [];
  private foot: THREE.Mesh[] = [];
  private fpHidden: THREE.Mesh[] = [];

  constructor(mats: BikeMaterials, accentColor: string) {
    this.mats = mats;
    this.group.matrixAutoUpdate = true;
    this.build(accentColor);
  }

  public dispose(): void {
    for (const g of this.geos) g.dispose();
    this.geos.length = 0;
    this.group.clear();
  }

  private mesh(builder: GeoBuilder, mat: THREE.Material, parent: THREE.Object3D = this.group): THREE.Mesh {
    const geo = builder.build();
    this.geos.push(geo);
    this.triangles += builder.triangles;
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    parent.add(m);
    return m;
  }

  private build(accentColor: string): void {
    const matte = this.mats.matte;
    const accent = new THREE.Color(accentColor || '#f97316');

    // ---- Pelvis: clean riding pants waist + jersey hem (NO hip pack!) --------
    {
      const g = new GeoBuilder();
      g.loft(
        [
          ringXZ(-0.115, 0.114, 0.08, 14, -0.004),
          ringXZ(-0.045, 0.156, 0.102, 14, -0.004),
          ringXZ(0.04, 0.154, 0.102, 14, 0),
          ringXZ(0.095, 0.152, 0.1, 14, 0.003),
        ],
        [COL.pants, COL.pants, COL.jerseyShade],
        true,
        true
      );
      this.pelvis = this.mesh(g, matte);
      this.fpHidden.push(this.pelvis);
    }

    // ---- Torso: athletic long-sleeve MTB jersey -------------------------------
    {
      const g = new GeoBuilder();
      const J1 = COL.jersey;
      g.loft(
        [
          ringXZ(0.05, 0.153, 0.102, 14, 0.0),
          ringXZ(0.185, 0.152, 0.1, 14, 0.004),
          ringXZ(0.3, 0.168, 0.112, 14, 0.01),
          ringXZ(0.38, 0.18, 0.118, 14, 0.012),
          ringXZ(0.46, 0.186, 0.106, 14, 0.006),
          ringXZ(0.515, 0.122, 0.08, 14, -0.003),
          ringXZ(0.548, 0.068, 0.064, 14, -0.002),
        ],
        [COL.jerseyShade, J1, J1, J1, COL.jerseyShade, COL.collar],
        true,
        true
      );
      this.torso = this.mesh(g, matte);
      this.fpHidden.push(this.torso);
    }

    // ---- Neck (dark collar gaiter / neck base) --------------------------------
    {
      const g = new GeoBuilder();
      g.tube(v3(0, -0.02, 0), v3(0, BODY.neck + 0.04, 0), 0.052, 0.048, 12, COL.collar);
      this.neck = { mesh: this.mesh(g, matte), rest: 1 };
      this.fpHidden.push(this.neck.mesh);
    }

    // ---- Head: Full-Face Downhill MTB Helmet + Black Wrap Goggles -------------
    {
      const g = new GeoBuilder();
      // Inner dark liner / neck seal so no gaps show from underneath
      g.loft(
        [
          ringXZ(-0.092, 0.072, 0.084, 14, -0.008),
          ringXZ(-0.02, 0.094, 0.108, 14, -0.005),
          ringXZ(0.05, 0.092, 0.104, 14, 0),
        ],
        COL.helmetDark,
        true,
        true
      );
      // Small bridge of skin / brow barely visible inside the goggle eyeport
      g.box(0, -0.008, 0.084, 0.12, 0.042, 0.03, COL.helmetDark);

      // Outer full-face helmet main shell (cranium + rear + cheek shell)
      const shellRings = [
        ringXZ(-0.088, 0.104, 0.122, 16, -0.01, 0.02, -0.03),
        ringXZ(-0.032, 0.116, 0.136, 16, -0.01, 0.01, -0.02),
        ringXZ(0.038, 0.118, 0.14, 16, -0.01, 0.0, 0),
        ringXZ(0.098, 0.103, 0.122, 16, -0.012, 0.0, 0),
        ringXZ(0.14, 0.064, 0.08, 16, -0.014, 0, 0),
      ];
      g.loft(shellRings, [COL.helmetDark, COL.helmet, COL.helmet, COL.helmet], true, true);

      // Sleek forward-swept DH full-face chinbar (smooth lofted jaw wedge from cheeks to mouthguard)
      g.loft(
        [
          ringXY(0.015, 0.106, -0.092, -0.028, 0.26),
          ringXY(0.078, 0.092, -0.098, -0.032, 0.28),
          ringXY(0.132, 0.064, -0.096, -0.034, 0.3),
          ringXY(0.158, 0.038, -0.086, -0.038, 0.34),
        ],
        [COL.helmet, COL.helmet, COL.helmet],
        true,
        true
      );
      // Lower black rubber chinbar edge trim + subtle front mouth vent slit
      g.loft(
        [
          ringXY(0.02, 0.103, -0.098, -0.086, 0.28),
          ringXY(0.082, 0.089, -0.104, -0.091, 0.3),
          ringXY(0.148, 0.044, -0.096, -0.083, 0.34),
        ],
        [COL.helmetDark, COL.helmetDark],
        true,
        true
      );
      g.box(0, -0.062, 0.156, 0.044, 0.018, 0.01, COL.helmetDark, 0.08, 0, 0);

      // Top crown aero stripe
      g.box(0, 0.142, -0.01, 0.03, 0.007, 0.125, accent);
      g.box(0, 0.114, -0.108, 0.03, 0.007, 0.095, accent, -0.72, 0, 0);

      // Aggressive peaked DH moto visor
      g.loft(
        [
          ringXY(0.086, 0.094, 0.052, 0.068, 0.22),
          ringXY(0.154, 0.08, 0.06, 0.073, 0.22),
          ringXY(0.22, 0.05, 0.064, 0.073, 0.26),
        ],
        [COL.helmet, COL.helmet],
        true,
        true
      );
      g.box(0, 0.072, 0.155, 0.028, 0.006, 0.11, accent, -0.08, 0, 0);

      // Wide matte-black goggle strap wrapping cleanly around the full-face shell
      for (const side of [-1, 1]) {
        g.box(side * 0.116, 0.008, -0.004, 0.012, 0.032, 0.18, COL.strap, 0.03, side * 0.07, 0);
      }
      g.box(0, 0.01, -0.136, 0.154, 0.032, 0.014, COL.strap);

      // Sleek curved matte-black MTB goggle frame (flush in the eyeport)
      g.box(0, 0.008, 0.112, 0.094, 0.056, 0.024, COL.lensFrame);
      for (const side of [-1, 1]) {
        g.box(side * 0.066, 0.008, 0.103, 0.054, 0.055, 0.024, COL.lensFrame, 0, side * 0.34, 0);
        g.box(side * 0.098, 0.008, 0.082, 0.034, 0.052, 0.028, COL.lensFrame, 0, side * 0.72, 0);
      }
      const headMatte = this.mesh(g, matte, this.head);

      // Curved jet-black wrap goggle lens
      const lens = new GeoBuilder();
      lens.box(0, 0.008, 0.121, 0.088, 0.042, 0.012, COL.lens);
      for (const side of [-1, 1]) {
        lens.box(side * 0.064, 0.008, 0.112, 0.05, 0.041, 0.012, COL.lens, 0, side * 0.34, 0);
        lens.box(side * 0.093, 0.008, 0.092, 0.028, 0.039, 0.014, COL.lens, 0, side * 0.72, 0);
      }
      const headLens = this.mesh(lens, this.mats.metal, this.head);
      this.headMeshes.push(headMatte, headLens);
      this.fpHidden.push(headMatte, headLens);
      this.group.add(this.head);
    }

    // ---- Arms: Long-Sleeve MTB Jersey + Stealth Black Gloves ------------------
    for (let i = 0; i < 2; i++) {
      const up = new GeoBuilder();
      up.blob(0, 0, 0, 0.066, COL.jersey, 1, 1, 1, 1);
      up.tube(v3(0, 0.0, 0), v3(0, BODY.upperArm, 0), 0.055, 0.045, 12, COL.jersey, { caps: false });
      up.blob(0, BODY.upperArm, 0, 0.046, COL.jerseyShade, 1, 1, 1, 1);
      this.upperArm.push({ mesh: this.mesh(up, matte), rest: BODY.upperArm });

      const fore = new GeoBuilder();
      // Long sleeve all the way to the wrist cuff
      fore.tube(v3(0, 0, 0), v3(0, BODY.forearm - 0.038, 0), 0.045, 0.036, 12, COL.jersey, { caps: false });
      fore.tube(v3(0, BODY.forearm - 0.042, 0), v3(0, BODY.forearm - 0.024, 0), 0.038, 0.036, 12, accent, { caps: false });
      fore.tube(v3(0, BODY.forearm - 0.024, 0), v3(0, BODY.forearm + 0.004, 0), 0.036, 0.034, 12, COL.gloveDark);
      this.forearm.push({ mesh: this.mesh(fore, matte), rest: BODY.forearm });

      const inner = i === 0 ? 1 : -1;
      const hand = new GeoBuilder();
      hand.box(0, 0.04, 0.004, 0.09, 0.08, 0.034, COL.glove, 0.1, 0, 0);
      hand.box(0, 0.088, -0.022, 0.09, 0.04, 0.056, COL.glove, 0.3, 0, 0);
      hand.box(0, 0.07, -0.052, 0.086, 0.05, 0.022, COL.gloveDark, 0, 0, 0);
      hand.box(inner * 0.05, 0.05, -0.03, 0.022, 0.06, 0.026, COL.gloveDark, 0.5, 0, 0);
      hand.box(0, 0.058, 0.023, 0.046, 0.022, 0.005, COL.gloveDark, 0.1, 0, 0);
      const handMesh = this.mesh(hand, matte);
      this.hand.push(handMesh);

      const fin = new GeoBuilder();
      fin.box(0, 0.036, 0, 0.02, 0.072, 0.018, COL.gloveDark);
      const finMesh = this.mesh(fin, matte, handMesh);
      finMesh.position.set(inner * 0.03, 0.092, -0.004);
      this.finger.push(finMesh);
    }

    // ---- Legs: Tapered Full-Length DH Riding Pants + Black Flat-Pedal Shoes ----
    for (let i = 0; i < 2; i++) {
      const th = new GeoBuilder();
      th.blob(0, 0, 0, 0.092, COL.pants, 1, 1, 1, 1);
      th.tube(v3(0, 0, 0), v3(0, 0.35, 0), 0.092, 0.07, 12, COL.pants, { caps: false });
      th.tube(v3(0, 0.35, 0), v3(0, BODY.thigh, 0), 0.07, 0.062, 12, COL.pantsDark, { caps: false });
      this.thigh.push({ mesh: this.mesh(th, matte), rest: BODY.thigh });

      const sh = new GeoBuilder();
      // Articulated knee panel integrated cleanly into the tapered pants
      sh.blob(0, 0, 0, 0.06, COL.pantsDark, 1, 1, 1, 1);
      sh.loft(
        [
          ringXZ(-0.05, 0.056, 0.032, 12, 0.036),
          ringXZ(0.0, 0.064, 0.036, 12, 0.04),
          ringXZ(0.075, 0.06, 0.032, 12, 0.034),
          ringXZ(0.14, 0.05, 0.026, 12, 0.028),
        ],
        COL.pantsDark,
        true,
        true
      );
      sh.tube(v3(0, 0, 0), v3(0, 0.16, -0.004), 0.062, 0.06, 12, COL.pants, { caps: false });
      sh.tube(v3(0, 0.16, -0.004), v3(0, BODY.shin - 0.03, 0), 0.06, 0.045, 12, COL.pants, { caps: false });
      // Tapered elastic ankle cuff meeting the shoe collar (no tall white socks!)
      sh.tube(v3(0, BODY.shin - 0.03, 0), v3(0, BODY.shin + 0.01, 0), 0.046, 0.043, 12, COL.pantsDark);
      this.shin.push({ mesh: this.mesh(sh, matte), rest: BODY.shin });

      // Sleek black flat-pedal MTB shoe (origin ankle, +Z toes, +Y up)
      const ft = new GeoBuilder();
      const s0 = -BODY.ankleHeight;
      ft.loft(
        [
          ringXY(-0.08, 0.041, s0, s0 + 0.02, 0.25),
          ringXY(0.0, 0.051, s0, s0 + 0.02, 0.2),
          ringXY(0.12, 0.054, s0, s0 + 0.02, 0.2),
          ringXY(0.2, 0.037, s0, s0 + 0.018, 0.3),
        ],
        COL.sole,
        true,
        true
      );
      ft.loft(
        [
          ringXY(-0.076, 0.038, s0 + 0.02, s0 + 0.08, 0.3),
          ringXY(-0.02, 0.045, s0 + 0.02, s0 + 0.1, 0.3),
          ringXY(0.04, 0.048, s0 + 0.02, s0 + 0.086, 0.3),
          ringXY(0.12, 0.05, s0 + 0.02, s0 + 0.058, 0.3),
          ringXY(0.192, 0.035, s0 + 0.018, s0 + 0.042, 0.3),
        ],
        COL.shoe,
        true,
        true
      );
      ft.box(0, s0 + 0.072, 0.055, 0.05, 0.012, 0.07, COL.gloveDark, 0.42, 0, 0);
      this.foot.push(this.mesh(ft, matte));
    }
  }

  public setFirstPerson(enabled: boolean): void {
    this.firstPerson = enabled;
    if (!enabled) {
      for (const seg of this.upperArm) seg.mesh.material = this.mats.matte;
      for (const seg of this.thigh) seg.mesh.material = this.mats.matte;
    }
    for (const m of this.fpHidden) {
      const isLens = m === this.headMeshes[1];
      m.material = enabled ? this.mats.shadowOnly : isLens ? this.mats.metal : this.mats.matte;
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
    // Helmet view only: keep most of the shoulder twist out of a whip / tabletop, so the
    // trailing arm is not swung across the lens. The chase view is untouched.
    const fp = this.firstPerson ? 1 : 0;
    const fpTwist = 1 - 0.65 * fp * Math.min(1, styleA * 2.5);
    this.fpStyle = styleA;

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
      // Gripping frame: X along the bar (to the rider's right), Y over the top of the grip.
      const droop = 0.3 + 0.25 * c - 0.2 * back;
      _x.copy(inp.barRight);
      _y.copy(inp.barFwd).multiplyScalar(Math.cos(droop)).addScaledVector(inp.barUp, -Math.sin(droop));
      quatFromYX(hq, _y, _x);
      _a.set(0, -BODY.wristBack, BODY.wristUp).applyQuaternion(hq);
      wr.copy(grip).add(_a);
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
      lean * 0.05 + sway + style * 0.085 + spin * 0.03,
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
    const twist = inp.yawComp * fpTwist + inp.steer * 0.18 + lean * 0.16 + spin * 0.3 - style * 0.24 * fpTwist;
    const torsoLen = BODY.torso - 0.035 * c;

    const torsoDir = _torsoDir.set(0, Math.cos(tau), Math.sin(tau)).applyAxisAngle(Z, roll);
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
      chestX.addScaledVector(torsoDir, -chestX.dot(torsoDir)).normalize();
      pelvisY.set(0, 1, 0).lerp(torsoDir, 0.5).normalize();
      pelvisX.set(Math.cos(twist * 0.35), 0, -Math.sin(twist * 0.35));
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
    quatFromYX(q[F.chest], torsoDir, chestX);
    pelvisY.set(0, 1, 0).lerp(torsoDir, 0.5).normalize();
    pelvisX.set(Math.cos(twist * 0.35), 0, -Math.sin(twist * 0.35));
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
      _pole
        .copy(chestX)
        .multiplyScalar(side * (0.8 + 0.3 * c + 0.2 * fwd - 0.45 * inside))
        .addScaledVector(chestZ, -0.6 + 0.2 * fwd - 0.2 * inside)
        .addScaledVector(Y, -0.5 + 0.18 * outside - 0.6 * inside + 0.25 * fwd);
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
    const body = _q1.multiply(_q2).multiply(_q3).clone();

    // Key-pose blend weights: flung -> tucked -> sprawled.
    const kB = smoothstep(0.22, 0.58, t) * (1 - smoothstep(0.62, 1.05, t));
    const kC = smoothstep(0.62, 1.05, t);
    const kA = Math.max(0, 1 - kB - kC);
    const flail = (1 - ease) * 0.22;
    const dir = (idx: number, phase: number, target: THREE.Vector3): THREE.Vector3 => {
      const A0 = POSE_FLUNG[idx];
      const B0 = POSE_TUCK[idx];
      const C0 = POSE_REST[idx];
      target.set(
        A0[0] * kA + B0[0] * kB + C0[0] * kC + Math.sin(t * 13 + phase) * flail,
        A0[1] * kA + B0[1] * kB + C0[1] * kC + Math.cos(t * 11 + phase * 1.7) * flail * 0.6,
        A0[2] * kA + B0[2] * kB + C0[2] * kC + Math.sin(t * 9 + phase * 2.3) * flail
      );
      if (fallDir < 0) target.x = -target.x; // mirror the sprawl with the fall side
      return target.normalize().applyQuaternion(body);
    };
    const mirror = fallDir < 0;
    const L = mirror ? 1 : 0; // which anatomical side uses the "left" pose slots
    const bodyX = new THREE.Vector3(1, 0, 0).applyQuaternion(body);
    const bodyZ = new THREE.Vector3(0, 0, 1).applyQuaternion(body);

    const spine = dir(0, 0.3, new THREE.Vector3());
    const chest = j[J.chest];
    chest.copy(pel).addScaledVector(spine, BODY.torso);
    quatFromYX(q[F.chest], spine, bodyX);
    quatFromYX(q[F.pelvis], _a.copy(spine).lerp(_b.set(0, 1, 0).applyQuaternion(body), 0.5), bodyX);
    const chestX = new THREE.Vector3(1, 0, 0).applyQuaternion(q[F.chest]);

    const neckDir = dir(1, 1.1, new THREE.Vector3());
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
      const ua = dir(2 + slot * 2, 2.0 + i, _c);
      el.copy(sh).addScaledVector(ua, BODY.upperArm);
      const fa = dir(3 + slot * 2, 3.1 + i, _c);
      wr.copy(el).addScaledVector(fa, BODY.forearm);
      quatFromYZ(q[i === 0 ? F.handL : F.handR], fa, bodyZ);

      const hip = j[i === 0 ? J.hipL : J.hipR];
      const kn = j[i === 0 ? J.knL : J.knR];
      const an = j[i === 0 ? J.anL : J.anR];
      hip.copy(pel).addScaledVector(bodyX, side * BODY.hipHalf).addScaledVector(spine, -0.02);
      const th = dir(6 + slot * 2, 4.2 + i, _c);
      kn.copy(hip).addScaledVector(th, BODY.thigh);
      const sn = dir(7 + slot * 2, 5.3 + i, _c);
      an.copy(kn).addScaledVector(sn, BODY.shin);
      // Foot: sole perpendicular to the shin, toes toward the body's front.
      _d.copy(sn).multiplyScalar(-1);
      quatFromYZ(q[i === 0 ? F.footL : F.footR], _d, _e.copy(bodyZ).addScaledVector(th, 0.4));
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

    for (let i = 0; i < 2; i++) {
      const sh = j[i === 0 ? J.shL : J.shR];
      const el = j[i === 0 ? J.elL : J.elR];
      const wr = j[i === 0 ? J.wrL : J.wrR];
      _c.copy(sh).add(wr).multiplyScalar(0.5);
      _pole.subVectors(el, _c);
      if (_pole.lengthSq() < 1e-6) _pole.copy(_z).multiplyScalar(-1);
      this.poseSegment(this.upperArm[i], sh, el, _pole, BODY.upperArm);
      // Helmet view: a twisted upper body puts an upper arm right in front of the lens.
      const upMat = this.firstPerson && this.fpStyle > 0.12 ? this.mats.shadowOnly : this.mats.matte;
      if (this.upperArm[i].mesh.material !== upMat) this.upperArm[i].mesh.material = upMat;
      this.poseSegment(this.forearm[i], el, wr, _pole, BODY.forearm);
      this.hand[i].position.copy(wr);
      this.hand[i].quaternion.copy(q[i === 0 ? F.handL : F.handR]);
      // Index finger: curled on the grip, reaching for the lever under braking,
      // loosely open when the hands are off the bar.
      const f = this.finger[i];
      const reach = clamp(brake, 0, 1) * (1 - handsOff);
      f.rotation.x = lerp(-1.25, -0.28, reach) + handsOff * 0.7;
      f.scale.set(1, lerp(0.62, 1, Math.max(reach, handsOff)), 1);

      const hip = j[i === 0 ? J.hipL : J.hipR];
      const kn = j[i === 0 ? J.knL : J.knR];
      const an = j[i === 0 ? J.anL : J.anR];
      _c.copy(hip).add(an).multiplyScalar(0.5);
      _pole.subVectors(kn, _c);
      if (_pole.lengthSq() < 1e-6) _pole.set(0, 0, 1).applyQuaternion(q[F.pelvis]);
      this.poseSegment(this.thigh[i], hip, kn, _pole, BODY.thigh);
      const thMat = this.firstPerson && this.fpStyle > 0.2 ? this.mats.shadowOnly : this.mats.matte;
      if (this.thigh[i].mesh.material !== thMat) this.thigh[i].mesh.material = thMat;
      this.poseSegment(this.shin[i], kn, an, _pole, BODY.shin);
      this.foot[i].position.copy(an);
      this.foot[i].quaternion.copy(q[i === 0 ? F.footL : F.footR]);
    }
  }

  private poseSegment(seg: Segment, a: THREE.Vector3, b: THREE.Vector3, front: THREE.Vector3, restLen: number): void {
    _d.subVectors(b, a);
    const len = _d.length();
    quatFromYZ(seg.mesh.quaternion, _d, front);
    seg.mesh.position.copy(a);
    seg.mesh.scale.set(1, Math.max(0.05, len / restLen), 1);
  }
}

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
  [0.86, 0.5, -0.1],
  [0.25, 0.95, -0.04],
  [-0.72, -0.66, -0.09],
  [-0.3, -0.95, -0.03],
  [0.28, -0.95, -0.05],
  [0.12, -0.99, -0.03],
  [-0.3, -0.72, 0.62],
  [-0.05, -0.72, -0.69],
];
