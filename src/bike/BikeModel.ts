import * as THREE from 'three';
import { BikePhysicsState, BikeSpec, BikeUpgrades, LiveryConfig } from '../types';
import { BikeMaterials, BikeRig, buildBike, createBikeMaterials, poseRear, poseSteer } from './bikeParts';
import { J, Rider, RiderPose, RideInput, createRideInput, fillHandContacts } from './Rider';
import { ModelDetail, clamp, lerp, num, smoothstep } from './geo';
import { AIR_BAR_LOCK, WHIP_MAX, tabletopSide } from './whipStyle';

/**
 * Loamline bike + rider.
 *
 * Hierarchy
 *   root            position + yaw (origin on the ground between the contact patches)
 *   +- wheelPivot   pitch / whip / roll about the active pivot (rear patch, front patch or CoM)
 *   |  +- bikeBody  un-does the pivot offset
 *   |     +- chassis  frame; sinks/pitches so the wheels stay planted as the suspension compresses
 *   |        +- swingarm -> rear wheel      +- crank / pedals / chain
 *   |        +- seatstays, rocker, shock    (posed by poseRear() in bikeParts.ts)
 *   |        +- steerTilt -> steerSpin -> bar, crown(s), stanchions, forkLower -> front wheel
 *   +- rider        IK puppet posed in root space (so it can leave the bike in a crash)
 */

const _v1 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _qIdentity = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const Z_AXIS = new THREE.Vector3(0, 0, 1);
function wrapPi(a: number): number {
  let x = (a + Math.PI) % (Math.PI * 2);
  if (x < 0) x += Math.PI * 2;
  return x - Math.PI;
}

function approach(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

/**
 * The slice of the physics state the model reads. Keeping this explicit means
 * new state fields never break the model, and removing a used one fails loudly.
 */
type ModelState = Pick<
  BikePhysicsState,
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'pitch'
  | 'pitchVel'
  | 'roll'
  | 'steerAngle'
  | 'leanAngle'
  | 'wheelSpin'
  | 'crankAngle'
  | 'frontCompression'
  | 'rearCompression'
  | 'grounded'
  | 'airTime'
  | 'crouchAmount'
  | 'pivotMode'
  | 'barspinAngle'
  | 'barspinActive'
  | 'whipAngle'
  | 'tabletopAmount'
  | 'spinAngle'
  | 'noHandAmount'
  | 'crashed'
  | 'crashTimer'
  | 'weightShift'
  | 'pedalCadence'
  | 'brakeInput'
  | 'suspensionVel'
  | 'groundPitch'
  | 'speed'
>;

export class BikeModel {
  public root = new THREE.Group();

  private wheelPivot = new THREE.Group();
  private bikeBody = new THREE.Group();
  private mats: BikeMaterials;
  private rig!: BikeRig;
  private rider!: Rider;

  private spec: BikeSpec;
  private upgrades: BikeUpgrades;
  private livery: LiveryConfig;
  private firstPerson = false;
  /** Geometry budget for bike and rider, fixed for the life of the model. */
  public readonly detail: ModelDetail;

  // ---- Secondary-motion state (advanced by update(dt)) -------------------------
  private last: ModelState | null = null;
  private appliesSinceUpdate = 0;
  private settled = false;
  private coast = 1; // 1 = cranks eased to level
  private pedal = 0; // smoothed cadence
  private handsOff = 0; // 1 = hands off the bar (barspin)
  private air = 0; // smoothed airborne factor
  private heave = 0; // body-absorption spring displacement (m)
  private heaveVel = 0;
  private pivotY = 0;
  private pivotZ = 0;
  private crankShown = 0;
  private prevCrank = 0;
  private brake = 0;
  private descent = 0; // steep-descent posture (weight low and back)
  private brakePose = 0; // hard-braking posture
  private flipTuck = 0;
  private flipRate = 0; // smoothed pitch rate (rad/s, + = backflip)
  private prevPitch = 0;
  private spinLead = 0; // -1..1 leading into a 360 (+ = left)
  private prevSpin = 0;
  private landKick = 0; // decaying landing impulse
  private land = 0; // landing squash (follows landKick)
  private wasGrounded = true;
  private lastAirVy = 0;

  // ---- Crash --------------------------------------------------------------------
  private wasCrashed = false;
  private fallDir = 1;
  private haveRidePose = false;

  private rideInput: RideInput = createRideInput();
  private poseLocal = new RiderPose();
  private poseRide = new RiderPose(); // last riding pose in root space
  private poseCrash = new RiderPose();
  private poseFinal = new RiderPose();
  private chassisMatrix = new THREE.Matrix4();
  private chassisQuat = new THREE.Quaternion();
  private camRest = new THREE.Vector3();

  constructor(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig, detail: ModelDetail = 'hero') {
    this.detail = detail;
    this.spec = spec;
    this.upgrades = upgrades;
    this.livery = livery;
    this.mats = createBikeMaterials();
    this.root.rotation.order = 'YXZ';
    this.wheelPivot.rotation.order = 'YXZ';
    this.root.add(this.wheelPivot);
    this.wheelPivot.add(this.bikeBody);
    this.rebuild(spec, upgrades, livery);
  }

  /** Rebuild all geometry for a new bike / upgrades / livery. Old geometry is disposed. */
  public rebuild(spec: BikeSpec, upgrades: BikeUpgrades, livery: LiveryConfig): void {
    this.spec = spec;
    this.upgrades = upgrades;
    this.livery = livery;

    if (this.rig) {
      this.bikeBody.remove(this.rig.chassis);
      for (const g of this.rig.geos) g.dispose();
      this.rig.sheet.dispose();
    }
    if (this.rider) {
      this.root.remove(this.rider.group);
      this.rider.dispose();
    }

    this.rig = buildBike(spec, upgrades, livery, this.mats, this.detail);
    // One sheet per bike carries the frame's paint and the rider's kit.
    this.mats.paint.map = this.rig.sheet.texture;
    this.mats.kit.map = this.rig.sheet.texture;
    this.mats.paint.needsUpdate = true;
    this.mats.kit.needsUpdate = true;
    this.bikeBody.add(this.rig.chassis);
    this.rider = new Rider(this.mats, livery, this.detail);
    this.root.add(this.rider.group);
    this.rider.setFirstPerson(this.firstPerson);
    this.haveRidePose = false;
    this.computeRestCam();

    if (this.last) {
      this.applyState(this.last);
      this.appliesSinceUpdate = Math.max(0, this.appliesSinceUpdate - 1);
    } else {
      this.applyState(NEUTRAL_STATE);
      this.last = null;
      this.appliesSinceUpdate = 0;
      this.settled = false;
    }
  }

  /** Free GPU resources (geometry + the shared materials). */
  public dispose(): void {
    for (const g of this.rig.geos) g.dispose();
    this.rider.dispose();
    this.rig.sheet.dispose();
    this.mats.kit.dispose();
    this.mats.paint.dispose();
    this.mats.metal.dispose();
    this.mats.matte.dispose();
    this.mats.shadowOnly.dispose();
  }

  /**
   * First person keeps the real bike, arms and legs; only the head, neck and
   * torso stop drawing (they still cast shadows).
   */
  public setFirstPerson(enabled: boolean): void {
    this.firstPerson = enabled;
    this.rider.setFirstPerson(enabled);
  }

  /** Eye / helmet-cam point in world space + the yaw-only bike root orientation. */
  public getHelmetWorldTransform(outPos: THREE.Vector3, outQuat: THREE.Quaternion): void {
    this.root.updateMatrixWorld(true);
    outPos.copy(this.poseFinal.cam).applyMatrix4(this.root.matrixWorld);
    this.root.getWorldQuaternion(outQuat);
  }

  /** Total triangle count of bike + rider (debug / budget checks). */
  public getTriangleCount(): number {
    return this.rig.triangles + this.rider.triangles;
  }

  /**
   * Optional per-frame secondary animation: crank levelling, hands leaving the
   * bar, body absorption, pivot blending. Call after applyPhysicsState. If it is
   * never called the model falls back to un-smoothed, purely state-driven poses.
   */
  public update(dt: number): void {
    const s = this.last;
    this.appliesSinceUpdate = 0;
    if (!s || !(dt > 0)) return;
    const step = Math.min(dt, 0.1);
    const t = this.targets(s);
    if (!this.settled) {
      this.snapTo(t);
      this.settled = true;
      return;
    }
    this.coast = approach(this.coast, t.coast, t.coast > this.coast ? 5 : 12, step);
    this.pedal = approach(this.pedal, t.pedal, 6, step);
    this.handsOff = approach(this.handsOff, t.handsOff, t.handsOff > this.handsOff ? 20 : 13, step);
    this.air = approach(this.air, t.air, 9, step);
    this.brake = approach(this.brake, t.brake, 18, step);
    this.descent = approach(this.descent, t.descent, 5, step);
    this.brakePose = approach(this.brakePose, t.brakePose, t.brakePose > this.brakePose ? 9 : 5, step);
    this.flipTuck = approach(this.flipTuck, t.flipTuck, t.flipTuck > this.flipTuck ? 9 : 6, step);

    // Trick rates from the change in attitude since the last update.
    const airborne = !s.grounded && !s.crashed;
    const pitchNow = num(s.pitch);
    const pitchRate = clamp(wrapPi(pitchNow - this.prevPitch) / step, -12, 12);
    this.prevPitch = pitchNow;
    this.flipRate = approach(this.flipRate, airborne ? pitchRate : 0, 10, step);
    const spinNow = airborne ? num(s.spinAngle) : 0;
    const spinRate = clamp(wrapPi(spinNow - this.prevSpin) / step, -12, 12);
    this.prevSpin = spinNow;
    // Wind in quickly as the spin starts, open out more slowly as it finishes.
    const leadTarget = airborne ? clamp(spinRate / 4.5, -1, 1) : 0;
    this.spinLead = approach(this.spinLead, leadTarget, Math.abs(leadTarget) > Math.abs(this.spinLead) ? 11 : 4.5, step);

    // Landings: the legs soak up the hit, then push back up.
    const grounded = !!s.grounded;
    if (!grounded) this.lastAirVy = num(s.vy);
    if (grounded && !this.wasGrounded && !s.crashed) {
      const hit = clamp((-this.lastAirVy - 1.2) / 6.5, 0, 1);
      this.landKick = Math.max(this.landKick, hit);
      this.heaveVel -= hit * 1.5;
    }
    this.wasGrounded = grounded;
    this.landKick = approach(this.landKick, 0, 4, step);
    this.land = approach(this.land, s.crashed ? 0 : this.landKick, 24, step);
    this.pivotY = approach(this.pivotY, t.pivotY, 16, step);
    this.pivotZ = approach(this.pivotZ, t.pivotZ, 16, step);

    // Body absorption: a soft spring pushed around by chassis heave.
    const heaveTarget = clamp(-num(s.suspensionVel) * 0.042, -0.1, 0.065) * (s.crashed ? 0 : 1);
    const k = 170;
    const damp = 17;
    this.heaveVel += (k * (heaveTarget - this.heave) - damp * this.heaveVel) * step;
    this.heave = clamp(this.heave + this.heaveVel * step, -0.13, 0.085);

    // Cranks: follow the physics angle while pedalling, settle level while coasting.
    const a = num(s.crankAngle);
    this.crankShown += wrapPi(a - this.crankShown) * (1 - this.coast) * (1 - Math.exp(-10 * step));
    const level = Math.round(this.crankShown / Math.PI) * Math.PI;
    this.crankShown += (level - this.crankShown) * this.coast * (1 - Math.exp(-7 * step));
  }

  private targets(s: ModelState): SmoothTargets {
    const half = this.spec.wheelbase * 0.5;
    const cadence = clamp(num(s.pedalCadence), 0, 1);
    let pivotY = s.grounded ? 0 : this.rig.comHeight;
    let pivotZ = 0;
    // Manuals / stoppies hinge on the wheel that is still on the ground. The hinge
    // is that wheel's axle (directly above its contact patch) so the tyre keeps
    // rolling on the ground instead of sinking into it as the bike pitches.
    if (s.grounded && s.pivotMode === 'rear') {
      pivotZ = -half;
      pivotY = this.spec.wheelRadius;
    } else if (s.grounded && s.pivotMode === 'front') {
      pivotZ = half;
      pivotY = this.spec.wheelRadius;
    }
    const riding = s.grounded && !s.crashed;
    const airborne = !s.grounded && !s.crashed;
    const speedK = smoothstep(2.5, 8, Math.abs(num(s.speed)));
    return {
      descent: riding ? smoothstep(0.1, 0.42, -num(s.groundPitch)) : 0,
      brakePose: riding ? clamp(num(s.brakeInput), 0, 1) * speedK : 0,
      flipTuck: airborne ? smoothstep(0.7, 1.35, Math.abs(wrapPi(num(s.pitch)))) : 0,
      coast: cadence < 0.05 ? 1 : 0,
      pedal: cadence,
      handsOff: Math.max(s.barspinActive ? 1 : 0, clamp(num(s.noHandAmount), 0, 1)),
      air: s.grounded ? 0 : 1,
      brake: clamp(num(s.brakeInput), 0, 1),
      pivotY,
      pivotZ,
    };
  }

  private snapTo(t: SmoothTargets): void {
    this.coast = t.coast;
    this.pedal = t.pedal;
    this.handsOff = t.handsOff;
    this.air = t.air;
    this.brake = t.brake;
    this.descent = t.descent;
    this.brakePose = t.brakePose;
    this.flipTuck = t.flipTuck;
    this.flipRate = 0;
    this.landKick = 0;
    this.land = 0;
    // Without update(dt) there is no spin rate: shape the lead from the angle
    // itself (winds in over the first half turn, opens out over the last).
    const sp = this.last && !this.last.grounded && !this.last.crashed ? num(this.last.spinAngle) : 0;
    this.spinLead = Math.sign(sp) * Math.abs(Math.sin(sp * 0.5));
    this.prevSpin = sp;
    this.prevPitch = this.last ? num(this.last.pitch) : 0;
    this.pivotY = t.pivotY;
    this.pivotZ = t.pivotZ;
    this.heave = 0;
    this.heaveVel = 0;
  }

  public applyPhysicsState(state: BikePhysicsState): void {
    this.applyState(state);
  }

  private applyState(s: ModelState): void {
    const rig = this.rig;
    this.last = s;
    this.appliesSinceUpdate++;

    // If update(dt) is not being driven, behave statelessly.
    const stateless = this.appliesSinceUpdate > 2 || !this.settled;
    const tg = this.targets(s);
    if (stateless) this.snapTo(tg);

    const pitch = num(s.pitch);
    const rollIn = num(s.roll);
    const whip = num(s.whipAngle);
    const tabletop = num(s.tabletopAmount);
    const steerIn = num(s.steerAngle);
    const barspin = num(s.barspinAngle);
    const fc = clamp(num(s.frontCompression), 0, 1);
    const rc = clamp(num(s.rearCompression), 0, 1);
    const crashed = !!s.crashed;
    const ct = crashed ? Math.max(0, num(s.crashTimer)) : 0;

    // ---- Crash bookkeeping -------------------------------------------------------
    if (crashed && !this.wasCrashed) {
      this.fallDir = rollIn > 0.04 ? 1 : rollIn < -0.04 ? -1 : steerIn > 0.02 ? 1 : steerIn < -0.02 ? -1 : 1;
    }
    if (!crashed && this.wasCrashed) {
      this.snapTo(tg);
      this.crankShown = Math.round(num(s.crankAngle) / Math.PI) * Math.PI;
    }
    this.wasCrashed = crashed;

    // ---- Root ---------------------------------------------------------------------
    this.root.position.set(num(s.x), num(s.y), num(s.z));
    this.root.rotation.set(0, num(s.yaw) + (crashed ? 0 : num(s.spinAngle)), 0);

    // ---- Pitch / whip / roll about the active pivot --------------------------------
    const whipFrac = crashed || !!s.grounded ? 0 : clamp(Math.abs(whip) / WHIP_MAX, 0, 1.05) * this.air;
    let pivotY = this.pivotY;
    let pivotZ = this.pivotZ;
    // A whip brings the rear end up as well as round: the nose drops a little as the bike lays over.
    const whipPitchDip = 0.3 * whipFrac * (1 - this.flipTuck);
    // Yaw, then pitch, then roll about the bike's own long axis: the bike lays over toward the side
    // its nose has turned to (the physics drives roll with the whip angle, and a tabletop adds to
    // it), so from behind the rider sees the top of the bike and the wheels swing out ahead.
    // (A tabletop lays the bike the way it is already going, and the two together stop short of upside down.)
    const ttSide = tabletopSide(whip);
    const rollAll = tabletop > 0.001 ? clamp(rollIn + ttSide * tabletop * 0.95, -STYLE_ROLL_MAX, STYLE_ROLL_MAX) : rollIn;
    _euler.set(-pitch + whipPitchDip, whip, rollAll, 'YXZ');
    this.wheelPivot.quaternion.setFromEuler(_euler);
    // The bike does not hinge about its middle. The rider's hands hold the front end roughly on
    // the line of flight, under the chest, while hips and legs swing the rear out: the whip's yaw
    // turns about a point near the steering axis. (Pitch and roll stay about the centre of mass.)
    const yawFwd = (crashed ? 0 : this.air) * WHIP_PIVOT_FWD * rig.crown.z;
    const yawOffX = -yawFwd * Math.sin(whip);
    const yawOffZ = yawFwd * (1 - Math.cos(whip));
    let lift = 0;
    // Style: the bars are turned into a tabletop (front wheel laid flat). In a whip thrown with the
    // hips alone the hands turn them back against it, toward the direction of travel, so the front
    // wheel keeps pointing at the landing; the rider steering into the whip (`steerIn`, the bars the
    // physics turned) keeps them turned in instead. (A little less in helmet view, so the bars are
    // seen to swing out under the rider.)
    const whipBarK = this.firstPerson ? 0.45 : 0.62;
    const barsIn = Math.abs(whip) > 1e-3 ? clamp((steerIn * Math.sign(whip)) / AIR_BAR_LOCK, 0, 1) : 0;
    // (Bars and style together stop short of the fork hitting the frame.)
    const styleSteer = crashed || !!s.grounded ? 0 : (clamp(steerIn + clamp(-ttSide * tabletop * 0.42 - whip * whipBarK * (1 - barsIn), -1.08, 1.08), -1.15, 1.15) - steerIn) * this.air;
    let steer = steerIn + barspin + styleSteer;
    if (crashed) {
      // The bike lets go of whatever attitude it had and topples onto its side.
      const settle = smoothstep(0, 0.34, ct);
      const fallT = clamp(ct / 0.46, 0, 1);
      let fall = 1.3 * fallT * fallT;
      if (ct > 0.46) fall -= 0.07 * Math.sin((ct - 0.46) * 17) * Math.exp(-(ct - 0.46) * 7);
      _q1.copy(this.wheelPivot.quaternion).slerp(_qIdentity, settle);
      _q2.setFromAxisAngle(Z_AXIS, this.fallDir * fall);
      this.wheelPivot.quaternion.copy(_q2).multiply(_q1);
      pivotY = lerp(pivotY, 0, settle);
      pivotZ = lerp(pivotZ, 0, settle);
      lift = 0.1 * Math.sin(Math.min(Math.PI, ct * 5.5)) + 0.028 * settle;
      steer = lerp(wrapPi(steer), this.fallDir * -0.62, smoothstep(0.05, 0.5, ct));
    }
    this.wheelPivot.position.set(yawOffX, pivotY, pivotZ + yawOffZ);
    this.bikeBody.position.set(0, -pivotY + lift, -pivotZ);

    // ---- Suspension: wheels stay put, the chassis sinks and pitches ------------------
    const forkStroke = rig.travelFront * fc;
    const rearRise = rig.travelRear * rc;
    const dyF = forkStroke * Math.sin(rig.headAngle);
    rig.forkLower.position.y = forkStroke;
    // Swingarm, linkage, shock, chain and derailleur all follow from the axle's rise; the chain's
    // links move with the cranks (their angle as last shown: one call behind, which cannot be seen).
    poseRear(rig, rearRise, this.crankShown);
    rig.chassis.position.y = -(dyF + rearRise) * 0.5;
    rig.chassis.rotation.x = (dyF - rearRise) / this.spec.wheelbase;

    // ---- Steering, wheels, levers -----------------------------------------------------
    poseSteer(rig, steer);
    const spin = num(s.wheelSpin);
    rig.frontWheel.rotation.x = spin;
    rig.rearWheel.rotation.x = spin;
    const brake = crashed ? 0 : this.brake;
    rig.leverL.rotation.y = brake * 0.26;
    rig.leverR.rotation.y = -brake * 0.26;

    // ---- Cranks + pedals ---------------------------------------------------------------
    const crankIn = num(s.crankAngle);
    if (stateless) {
      const level = Math.round(crankIn / Math.PI) * Math.PI;
      this.crankShown = crankIn + (level - crankIn) * this.coast;
    } else {
      const d = crankIn - this.prevCrank;
      if (Math.abs(d) < 2) this.crankShown += d * (1 - this.coast);
    }
    this.prevCrank = crankIn;
    const ca = this.crankShown;
    rig.crank.rotation.x = ca;
    const inp = this.rideInput;
    const sinA = Math.sin(ca);
    const cosA = Math.cos(ca);
    inp.pedalR.set(rig.bb.x - rig.pedalX, rig.bb.y - rig.crankLen * sinA, rig.bb.z + rig.crankLen * cosA);
    inp.pedalL.set(rig.bb.x + rig.pedalX, rig.bb.y + rig.crankLen * sinA, rig.bb.z - rig.crankLen * cosA);
    const pedalling = this.pedal;
    // Foot pitch (+ = toes down): heel dropped on the forward pedal, toes down at the back.
    // Dropped heels: more on the leading foot, more again when braking or pointing downhill.
    const heel = -0.1 * (1 - 0.6 * pedalling) - 0.1 * Math.max(this.descent, this.brakePose);
    inp.footPitchR = heel - 0.14 * cosA + 0.1 * sinA * pedalling;
    inp.footPitchL = heel + 0.14 * cosA - 0.1 * sinA * pedalling;
    rig.pedalR.position.copy(inp.pedalR);
    rig.pedalL.position.copy(inp.pedalL);
    rig.pedalR.rotation.x = crashed ? 0.4 : inp.footPitchR;
    rig.pedalL.rotation.x = crashed ? -0.3 : inp.footPitchL;

    // ---- Chassis transform relative to root (the rider lives in root space) -------------
    this.wheelPivot.updateMatrix();
    this.bikeBody.updateMatrix();
    rig.chassis.updateMatrix();
    this.chassisMatrix.multiplyMatrices(this.wheelPivot.matrix, this.bikeBody.matrix).multiply(rig.chassis.matrix);
    this.chassisMatrix.decompose(_v3, this.chassisQuat, _scale);

    // ---- Rider ---------------------------------------------------------------------------
    if (!crashed || !this.haveRidePose) {
      this.fillRideInput(s, steerIn + barspin + styleSteer, pitch, rollAll, whip, ttSide * tabletop, rig.travelRear * rc);
      this.rider.solveRide(inp, this.poseLocal);
      // The first-person point follows the upper body, but only part of the way:
      // a full-range dip would bury the camera behind the bars in a deep crouch.
      const cam = this.poseLocal.cam;
      const chest = this.poseLocal.j[J.chest];
      cam.x = this.camRest.x + (cam.x - this.camRest.x) * FP_FOLLOW_X;
      cam.y = this.camRest.y + (cam.y - this.camRest.y) * FP_FOLLOW_Y;
      cam.z = this.camRest.z + (cam.z - this.camRest.z) * FP_FOLLOW_Z;
      // ...but never let the shoulders get above / ahead of the lens, or the
      // upper arms would hang into the top corners of the view.
      cam.y = Math.max(cam.y, chest.y - FP_MAX_BELOW_SHOULDERS);
      cam.z = Math.max(cam.z, chest.z - FP_MAX_BEHIND_SHOULDERS);
      // A twisted upper body (spin, whip, tabletop) swings one shoulder forward:
      // keep the lens level with it so that shoulder cannot slide into the frame edge.
      // The view looks along the root's forward axis, which a whip / tabletop turns away
      // from the bike's own: measure along that axis (in chassis space) and slide the
      // lens forward until the leading shoulder is no longer ahead of it.
      const pj = this.poseLocal.j;
      _q1.copy(this.chassisQuat).invert();
      _v1.set(0, 0, 1).applyQuaternion(_q1);
      const lead = Math.max(pj[J.shL].dot(_v1), pj[J.shR].dot(_v1)) - FP_MAX_BEHIND_LEAD_SHOULDER;
      const flipFade = 1 - smoothstep(0.6, 1.0, Math.abs(wrapPi(pitch)));
      cam.addScaledVector(_v1, clamp(lead - cam.dot(_v1), 0, 0.14) * flipFade);
      this.poseRide.copy(this.poseLocal).transform(this.chassisMatrix, this.chassisQuat);
      if (this.firstPerson && whipFrac > 0.01) {
        // Helmet view of a whip: the eye stays on the line of flight, a little above and behind
        // the bars, so the bars, front wheel and frame are seen to swing out underneath.
        this.poseRide.cam.x = lerp(this.poseRide.cam.x, 0, 0.9 * whipFrac);
        this.poseRide.cam.y = lerp(this.poseRide.cam.y, this.camRest.y + 0.14, 0.88 * whipFrac);
        this.poseRide.cam.z = lerp(this.poseRide.cam.z, this.camRest.z - 0.06, 0.85 * whipFrac);
      }
      this.haveRidePose = true;
    }
    if (crashed) {
      this.rider.solveCrash(ct, this.fallDir, this.poseRide, this.poseCrash);
      this.poseFinal.blend(this.poseRide, this.poseCrash, smoothstep(0, 0.22, ct));
      this.rider.applyPose(this.poseFinal, 0, smoothstep(0, 0.15, ct));
    } else {
      this.poseFinal.copy(this.poseRide);
      this.rider.applyPose(this.poseFinal, brake, this.handsOff);
    }
  }

  /** First-person anchor of the neutral attack stance (chassis space) for this bike. */
  private computeRestCam(): void {
    const rig = this.rig;
    const inp = this.rideInput;
    inp.bb.copy(rig.bb);
    inp.pedalR.set(rig.bb.x - rig.pedalX, rig.bb.y, rig.bb.z + rig.crankLen);
    inp.pedalL.set(rig.bb.x + rig.pedalX, rig.bb.y, rig.bb.z - rig.crankLen);
    inp.footPitchR = -0.24;
    inp.footPitchL = 0.04;
    inp.gripL.copy(rig.gripL);
    inp.gripR.copy(rig.gripR);
    inp.restGripL.copy(rig.gripL);
    inp.restGripR.copy(rig.gripR);
    inp.barRight.set(-1, 0, 0);
    inp.barFwd.set(0, 0, 1);
    inp.barUp.set(0, 1, 0);
    inp.saddleTop.copy(rig.saddleTop);
    inp.saddleRearZ = rig.saddleRearZ;
    inp.saddleNoseZ = rig.saddleNoseZ;
    inp.rearTyreTopY = rig.rearAxle.y + this.spec.wheelRadius;
    inp.rearAxleZ = rig.rearAxle.z;
    inp.crouch = inp.shift = inp.lean = inp.pedal = inp.crankAngle = 0;
    inp.handsOff = inp.armsOut = inp.airExtend = inp.airTuck = inp.heave = 0;
    inp.pitchComp = inp.rollComp = inp.yawComp = inp.steer = 0;
    inp.spinLead = inp.flipTuck = inp.flipLook = inp.style = inp.pop = inp.square = 0;
    inp.tilt.identity();
    fillHandContacts(inp, rig, 0, 0);
    this.rider.solveRide(inp, this.poseLocal);
    this.camRest.copy(this.poseLocal.cam);
  }

  /** `roll` is the bike's whole lay-over (tabletop included); `tabletop` is signed (+ = laid to the right). */
  private fillRideInput(
    s: ModelState,
    steer: number,
    pitch: number,
    roll: number,
    whip: number,
    tabletop: number,
    rearRise: number
  ): void {
    const rig = this.rig;
    const inp = this.rideInput;
    inp.bb.copy(rig.bb);
    inp.restGripL.copy(rig.gripL);
    inp.restGripR.copy(rig.gripR);
    inp.gripL.copy(rig.gripL).sub(rig.crown).applyAxisAngle(rig.steerAxis, steer).add(rig.crown);
    inp.gripR.copy(rig.gripR).sub(rig.crown).applyAxisAngle(rig.steerAxis, steer).add(rig.crown);
    inp.barRight.set(-1, 0, 0).applyAxisAngle(rig.steerAxis, steer);
    inp.barFwd.set(0, 0, 1).applyAxisAngle(rig.steerAxis, steer);
    inp.barUp.set(0, 1, 0).applyAxisAngle(rig.steerAxis, steer);
    inp.saddleTop.copy(rig.saddleTop);
    inp.saddleRearZ = rig.saddleRearZ;
    inp.saddleNoseZ = rig.saddleNoseZ;
    inp.rearTyreTopY = rig.rearAxle.y + rearRise + this.spec.wheelRadius;
    inp.rearAxleZ = rig.rearAxle.z;
    // Grip axes and brake-blade pads for the rider's hands (the lever angle matches applyState).
    fillHandContacts(inp, rig, steer, s.crashed ? 0 : this.brake * 0.26);

    const air = this.air;
    const airTime = num(s.airTime);
    const vy = num(s.vy);
    // Take-off / hop release: spring up off the pedals for the first instants of flight.
    const pop = s.grounded ? 0 : clamp(vy / 3.5, 0, 1) * (1 - smoothstep(0.04, 0.3, airTime));
    // Suspension deep in its travel: the legs are soaking it up too.
    const soak = s.grounded
      ? smoothstep(0.45, 1, Math.max(clamp(num(s.frontCompression), 0, 1), clamp(num(s.rearCompression), 0, 1)))
      : 0;
    const descent = this.descent;
    const brk = this.brakePose;
    inp.crouch = clamp(
      num(s.crouchAmount) * (1 - 0.6 * pop) + 0.6 * this.land + 0.22 * soak + 0.3 * descent + 0.22 * brk,
      0,
      1
    );
    inp.shift = clamp(num(s.weightShift) - 0.6 * descent - 0.5 * brk, -1, 1);
    inp.pop = pop;
    inp.spinLead = this.spinLead * air;
    inp.flipTuck = this.flipTuck;
    const p0 = wrapPi(pitch);
    const pv = num(s.pitchVel);
    const flipDir = Math.abs(pv) > 0.5 ? Math.sign(pv) : Math.abs(this.flipRate) > 0.6 ? Math.sign(this.flipRate) : Math.sign(p0);
    // Spot the landing: strongest through the middle of the rotation.
    inp.flipLook = flipDir * this.flipTuck;
    inp.style = clamp(tabletop - whip * 0.65, -1, 1) * air;
    inp.lean = clamp(num(s.leanAngle), -1, 1);
    inp.pedal = this.pedal * (1 - air);
    inp.crankAngle = this.crankShown;
    inp.handsOff = this.handsOff;
    inp.armsOut = clamp(num(s.noHandAmount), 0, 1);
    // In the air: float up off the bike first, then fold the legs as the ground comes back.
    const falling = clamp(-vy / 7, 0, 1);
    const hang = smoothstep(0.05, 0.35, airTime);
    inp.airExtend = air * hang * (1 - falling);
    inp.airTuck = air * falling;
    inp.heave = this.heave;
    inp.steer = clamp(wrapPi(num(s.steerAngle)), -0.8, 0.8);

    // Keep the torso closer to upright in the world than the bike is.
    const p = wrapPi(pitch);
    const pitchFade = 1 - smoothstep(0.9, 1.5, Math.abs(p));
    inp.pitchComp = clamp(p, -0.8, 0.8) * (p < 0 ? 0.7 : 0.5) * pitchFade;
    const airRoll = roll;
    inp.rollComp = -(airRoll * 0.58);
    inp.yawComp = -(whip * 0.52);
    // Whip / tabletop: shoulders and head stay square to the trail while the bike goes sideways.
    inp.square = air * (1 - this.flipTuck) * smoothstep(0, 1, Math.max(Math.abs(whip) / 0.9, Math.abs(airRoll) / 0.75));
    inp.tilt.copy(this.chassisQuat);
  }
}

/** Where a whip's yaw turns about: this share of the way from the middle of the wheelbase to the fork crown. */
const WHIP_PIVOT_FWD = 0.9;
/** The most a whip and a tabletop together lay the bike over (rad). */
const STYLE_ROLL_MAX = 1.32;

/** How much of the upper body's travel the first-person point follows (per chassis axis). */
const FP_FOLLOW_X = 0.6;
const FP_FOLLOW_Y = 0.45;
const FP_FOLLOW_Z = 0.5;
const FP_MAX_BELOW_SHOULDERS = 0.09;
const FP_MAX_BEHIND_SHOULDERS = 0.07;
const FP_MAX_BEHIND_LEAD_SHOULDER = 0.035;

interface SmoothTargets {
  coast: number;
  pedal: number;
  handsOff: number;
  air: number;
  brake: number;
  descent: number;
  brakePose: number;
  flipTuck: number;
  pivotY: number;
  pivotZ: number;
}

const NEUTRAL_STATE: ModelState = {
  x: 0,
  y: 0,
  z: 0,
  vy: 0,
  yaw: 0,
  pitch: 0,
  pitchVel: 0,
  roll: 0,
  steerAngle: 0,
  leanAngle: 0,
  wheelSpin: 0,
  crankAngle: 0,
  frontCompression: 0,
  rearCompression: 0,
  grounded: true,
  airTime: 0,
  crouchAmount: 0,
  pivotMode: 'center',
  barspinAngle: 0,
  barspinActive: false,
  whipAngle: 0,
  tabletopAmount: 0,
  spinAngle: 0,
  noHandAmount: 0,
  crashed: false,
  crashTimer: 0,
  weightShift: 0,
  pedalCadence: 0,
  brakeInput: 0,
  suspensionVel: 0,
  groundPitch: 0,
  speed: 0,
};
