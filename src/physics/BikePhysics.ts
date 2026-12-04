import { BikePhysicsState, BikeSpec, InputState } from '../types';
import { WorldData } from '../world/ZoneStructures';
import { AIR_WIND_ALONG, AIR_WIND_K, GROUND_WIND_K } from '../world/Conditions';
import { Difficulty, RIDE_TUNING, RideTuning } from './Difficulty';

export interface PhysicsCallbacks {
  onHop: (charge: number) => void;
  onLanding: (
    quality: 'stomped' | 'clean' | 'sketchy',
    impactSpeed: number,
    airHeight: number,
    airTime: number,
    isDrop: boolean,
    /** 0..1: how close to a crash the landing was on the harder rider levels (0 on Easy, and for a landing that cost nothing). */
    heavy?: number
  ) => void;
  onPumpBoost: (speedGain: number) => void;
  onTrick: (name: string, points: number, color: string) => void;
  onManualComplete: (timeSec: number, dist: number) => void;
  onStoppieComplete: (timeSec: number) => void;
  onCrash: (reason: string) => void;
  onBump?: (severity: number) => void;
}

export const GRAVITY = 12.5;
/** Height of the combined bike + rider centre of mass above the contact line. */
export const comHeight = (spec: BikeSpec): number => spec.wheelRadius + 0.45;

const PHI0 = 0.92; // angle of the centre of mass above the wheelbase, seen from a contact patch
const SHIFT = 0.3; // how far a full weight shift swings that angle
const AG = 16.5; // gravity / pendulum length
const LOOP_LIMIT = 1.22;
const OTB_LIMIT = 1.12;
const SPRING_K = 256; // suspension natural frequency ~2.5 Hz for a unit mass
const SPRING_C = 17.5;
const TRAVEL = 0.19;
const SAG = GRAVITY / SPRING_K;

const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const wrapPi = (a: number): number => {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
};

type Mode = 'both' | 'rear' | 'front';

/**
 * Arcade-sim bike model.
 *
 * Ground: the bike's speed lives along the surface; the wheelbase midpoint has real vertical
 * inertia, so any lip, crest or drop launches the bike on its own (no scripted jump triggers).
 * Pitch is an inverted pendulum about whichever wheel is carrying the bike, which is what makes
 * manuals and stoppies a balance game. Cornering is grip-limited and helped by berms and body lean.
 */
export class BikePhysics {
  public state: BikePhysicsState;
  private spec: BikeSpec;
  private cb: PhysicsCallbacks;

  private mode: Mode = 'both';
  private pitchVel = 0;
  private slip = 0; // sideways speed relative to the heading (m/s, + = toward rider's right)
  private yawRate = 0;
  private load = 1; // smoothed normal-force factor (1 = static weight)
  private noContact = 0; // seconds since the wheels last pressed on the ground
  private prevHF = 0;
  private prevHR = 0;
  private prevValid = false;
  private bumpAccum = 0;
  private bumpTimer = 0;
  private hopLock = 0;
  private pumpGain = 0;
  private pumpCooldown = 0;
  private airStartY = 0;
  private airFromHop = false;
  private barspinDoneInAir = false;
  private whipAwardedInAir = false;
  private fatWhipAwardedInAir = false;
  private whipVel = 0;
  private tabletopTime = 0;
  private tabletopAwarded = false;
  private wobblePhase = 0;
  private stoppieGrace = 0;
  private offCourse = 0;
  private offEdge = 0; // seconds spent well beyond the trail edge (harder rider levels only)
  private offNow = 0; // metres beyond the trail edge at the last ground step
  private tune: RideTuning = RIDE_TUNING.easy;
  private level: Difficulty = 'easy';
  private ext = 0; // height of the wheels' contact line with the suspension fully extended
  private prevSupport = 0;
  private supportValid = false;
  private airMaxY = 0;
  private travel = 0;
  private lipSlope = 0;
  private lipSlopeTimer = 0;
  private landSlope = 0;
  private barspinBuffer = 0;
  private spinVel = 0;
  private spinDir = 0;
  private spinHold = 0;
  private spinNeedRelease = false;
  private spinKeysTime = 0;
  private spinsThisAir = 0;
  private noHandTime = 0;
  private noHandAwarded = false;
  private flipCommitted = false;

  constructor(spec: BikeSpec, callbacks: PhysicsCallbacks) {
    this.spec = spec;
    this.cb = callbacks;
    this.state = this.createInitialState(0, 0, 0, 0);
  }

  public setSpec(spec: BikeSpec): void {
    this.spec = spec;
  }

  /** Rider level (src/physics/Difficulty.ts). Easy is the original handling. */
  public setDifficulty(level: Difficulty): void {
    this.level = level;
    this.tune = RIDE_TUNING[level] ?? RIDE_TUNING.easy;
  }

  public get difficulty(): Difficulty {
    return this.level;
  }

  private createInitialState(x: number, y: number, z: number, yaw: number): BikePhysicsState {
    return {
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw,
      pitch: 0,
      roll: 0,
      pitchVel: 0,
      rollVel: 0,
      yawVel: 0,
      steerAngle: 0,
      leanAngle: 0,
      speed: 0,
      wheelSpin: 0,
      crankAngle: 0,
      frontCompression: 0.2,
      rearCompression: 0.22,
      frontGrounded: true,
      rearGrounded: true,
      grounded: true,
      surface: 'dirt',
      groundPitch: 0,
      groundRoll: 0,
      airTime: 0,
      airPeakHeight: 0,
      groundHeightBelow: y,
      crouchAmount: 0,
      hopCharge: 0,
      manualActive: false,
      manualTime: 0,
      manualDist: 0,
      stoppieActive: false,
      stoppieTime: 0,
      pivotMode: 'center',
      barspinAngle: 0,
      barspinActive: false,
      whipAngle: 0,
      tabletopAmount: 0,
      flipAccumulator: 0,
      spinAccumulator: 0,
      spinAngle: 0,
      noHandAmount: 0,
      mudSplashIntensity: 0,
      skidding: false,
      pumping: false,
      crashed: false,
      crashReason: '',
      crashTimer: 0,
      mudVisorAmount: 0,
      weightShift: 0,
      pedalCadence: 0,
      brakeInput: 0,
      suspensionVel: 0,
      balance: 0,
      trailS: 0,
      onTrail: true,
      sliding: 0,
    };
  }

  public reset(x: number, y: number, z: number, yaw: number, speed = 0): void {
    this.state = this.createInitialState(x, y, z, yaw);
    this.state.speed = speed;
    this.mode = 'both';
    this.pitchVel = 0;
    this.slip = 0;
    this.yawRate = 0;
    this.load = 1;
    this.noContact = 0;
    this.prevValid = false;
    this.bumpAccum = 0;
    this.bumpTimer = 0;
    this.hopLock = 0;
    this.pumpGain = 0;
    this.pumpCooldown = 0;
    this.airStartY = y;
    this.airFromHop = false;
    this.barspinDoneInAir = false;
    this.barspinBuffer = 0;
    this.whipAwardedInAir = false;
    this.fatWhipAwardedInAir = false;
    this.whipVel = 0;
    this.tabletopTime = 0;
    this.tabletopAwarded = false;
    this.stoppieGrace = 0;
    this.offCourse = 0;
    this.offEdge = 0;
    this.offNow = 0;
    this.ext = y - SAG;
    this.supportValid = false;
    this.airMaxY = y;
    this.travel = 0;
    this.lipSlope = 0;
    this.lipSlopeTimer = 0;
  }

  // ===========================================================================================
  public step(dt: number, input: InputState, world: WorldData): void {
    const s = this.state;

    if (s.mudVisorAmount > 0) {
      s.mudVisorAmount = Math.max(0, s.mudVisorAmount - dt * (0.09 + Math.abs(s.speed) * 0.008));
    }

    if (s.crashed) {
      this.stepCrashed(dt, world);
      return;
    }

    if (this.hopLock > 0) this.hopLock -= dt;
    if (this.pumpCooldown > 0) this.pumpCooldown -= dt;
    if (this.bumpTimer > 0) {
      this.bumpTimer -= dt;
      if (this.bumpTimer <= 0) this.bumpAccum = 0;
    }

    // Rider body targets shared by ground and air.
    s.leanAngle += (input.lean - s.leanAngle) * Math.min(1, dt * 8.5);
    // How long the spin combination (steer + lean the same way) has been held, on the ground too.
    const comboHeld = Math.abs(input.steer) > 0.45 && Math.abs(input.lean) > 0.5 && input.steer * input.lean > 0;
    this.spinKeysTime = comboHeld ? this.spinKeysTime + dt : 0;
    const autoBack = s.grounded && input.pitch === 0 ? -0.35 * input.brake * smooth(3, 9, s.speed) : 0;
    s.weightShift += (clamp(-input.pitch + autoBack, -1, 1) - s.weightShift) * Math.min(1, dt * 9);
    s.brakeInput += (input.brake - s.brakeInput) * Math.min(1, dt * 18);
    s.hopCharge = input.hopCharge;

    if (s.grounded) this.stepGround(dt, input, world);
    else this.stepAir(dt, input, world);
    if (s.crashed) return;

    // Barspin runs to completion once thrown.
    if (s.barspinActive) {
      s.barspinAngle += dt * 15.5 * this.spec.agility;
      if (s.barspinAngle >= Math.PI * 2) {
        s.barspinAngle = 0;
        s.barspinActive = false;
        if (!s.grounded && !this.barspinDoneInAir) {
          this.barspinDoneInAir = true;
          this.cb.onTrick('BARSPIN', 320, '#facc15');
        }
      }
    }

    s.wheelSpin += (s.speed / Math.max(0.2, this.spec.wheelRadius)) * dt;
    if (s.pedalCadence > 0.02) s.crankAngle += (3.5 + Math.abs(s.speed) * 0.5) * s.pedalCadence * dt;

    this.collideObstacles(world);
    if (s.crashed) return;

    if (world.waterY !== undefined && s.y < world.waterY - 0.25) {
      this.triggerCrash('Went for a swim');
      return;
    }

    // Wandered far off the course: send the rider back to their last gate.
    if (s.trailS < 0) {
      this.offCourse += dt;
      if (this.offCourse > this.tune.lostNoTrail) this.triggerCrash('Lost the trail');
    } else {
      this.offCourse = 0;
    }
    // Harder rider levels: riding on well beyond the trail edge ends the run too (never judged in the air).
    if (s.grounded && this.offNow > this.tune.lostBeyond) {
      this.offEdge += dt;
      if (this.offEdge > this.tune.lostAfter) this.triggerCrash('Left the trail');
    } else if (s.grounded) {
      this.offEdge = 0;
    }
    const b = world.bounds;
    if (s.x < b.minX + 6 || s.x > b.maxX - 6 || s.z < b.minZ + 6 || s.z > b.maxZ - 6) {
      this.triggerCrash('Lost the trail');
    }
  }

  // ===========================================================================================
  // GROUND
  // ===========================================================================================
  private stepGround(dt: number, input: InputState, world: WorldData): void {
    const s = this.state;
    const spec = this.spec;
    const wb = spec.wheelbase;
    const halfWB = wb * 0.5;

    let fwdX = Math.sin(s.yaw);
    let fwdZ = Math.cos(s.yaw);
    let rightX = -fwdZ;
    let rightZ = fwdX;
    const probeY = s.y + 0.45;

    const gC = world.sampleGround(s.x, s.z, probeY);
    const contact = this.noContact < 0.03;
    const loadNow = contact ? this.load : 0;

    s.surface = gC.surface;
    s.trailS = gC.trailS;
    s.onTrail = gC.onTrail;
    const base = this.travel; // slope the bike is actually rolling along
    const bankDot = gC.nx * rightX + gC.nz * rightZ; // <0: surface faces the rider's left
    s.groundRoll = Math.asin(clamp(bankDot, -0.75, 0.75));

    let v = s.speed;
    const absV = Math.abs(v);
    const frontUp = this.mode === 'rear';
    const rearUp = this.mode === 'front';
    // Harder rider levels: the ground beside the trail is rough (less grip, more drag the further out).
    const tune = this.tune;
    const off = tune.roughDrag > 0 || tune.lostBeyond < 90 ? gC.trailOff ?? 0 : 0;
    this.offNow = off;
    const grip = gC.grip * spec.grip * (off > 0 ? 1 - (1 - tune.roughGrip) * Math.min(1, off / 2) : 1);

    // ---- drive, drag, brakes --------------------------------------------------------------
    // Gravity only drives the bike along the slope while the tyres are actually pressing on it.
    let acc = contact ? -GRAVITY * Math.sin(base) : 0;

    const pedalling = input.throttle > 0.05 && !rearUp && loadNow > 0.2;
    if (pedalling) {
      const ratio = Math.max(0, v / spec.maxSpeed);
      const torque = Math.max(0, 1 - ratio * ratio * 0.98);
      const mud = gC.surface === 'mud' ? 0.6 : 1;
      acc += input.throttle * spec.pedalPower * torque * mud * Math.min(1, loadNow);
    }
    const cadTarget = pedalling && v < spec.maxSpeed * 1.04 ? input.throttle : 0;
    s.pedalCadence += (cadTarget - s.pedalCadence) * Math.min(1, dt * 8);

    acc -= 0.0052 * v * absV;
    // Riding conditions: wind along the bike changes the air drag (absent in calm air). Sideways the
    // tyres hold the line; a crosswind only moves the bike in the air.
    const wind = world.wind;
    if (wind && contact) {
      wind.sample(s.x, s.z, gC.trailS);
      const rel = v - (wind.wx * fwdX + wind.wz * fwdZ);
      acc += GROUND_WIND_K * 0.0052 * (v * absV - rel * Math.abs(rel));
    }
    acc -= gC.drag * (gC.surface === 'mud' ? 3.6 : 1.5) * v * Math.min(1.5, loadNow + 0.2);
    if (off > 0 && tune.roughDrag > 0) acc -= tune.roughDrag * Math.min(off, tune.roughReach) * v * Math.min(1.5, loadNow + 0.2);

    s.skidding = false;
    let brakeDecel = 0;
    if (input.brake > 0.03 && loadNow > 0.1) {
      if (v > 0.25) {
        const frontShare = rearUp ? 0.62 : frontUp ? 0.35 : 1;
        brakeDecel = input.brake * spec.brakePower * Math.min(1.15, grip) * Math.min(1.3, loadNow) * frontShare;
        if (rearUp) {
          // Rider eases the lever as the rear comes up so a stoppie can be held, not just survived.
          brakeDecel *= 1 - 0.55 * smooth(0.28, 0.56, s.groundPitch - s.pitch);
        }
        acc -= brakeDecel;
        if (input.brake > 0.8 && v > 4.5 && this.mode === 'both') s.skidding = true;
      } else {
        // Brakes hold the bike still on a slope.
        acc = 0;
        v *= Math.max(0, 1 - dt * 12);
      }
    }

    // ---- pumping: push on the backsides, stay light on the faces ---------------------------
    s.pumping = input.pumpHeld;
    if (input.pumpHeld && loadNow > 0.3 && absV > 3) {
      const sl = Math.sin(base);
      if (sl < -0.04) {
        acc += -sl * 8.5;
        this.pumpGain += -sl * 8.5 * dt;
        if (this.pumpGain > 0.55 && this.pumpCooldown <= 0) {
          this.cb.onPumpBoost(this.pumpGain);
          this.pumpGain = 0;
          this.pumpCooldown = 0.7;
        }
      } else if (sl > 0.05) {
        acc -= sl * 6;
        this.pumpGain = 0;
      }
    } else if (!input.pumpHeld) {
      this.pumpGain = 0;
    }

    v += acc * dt;
    if (v > spec.maxSpeed * 2.1) v = spec.maxSpeed * 2.1;
    if (v < -3) v = -3;
    if (Math.abs(v) < 0.02 && Math.abs(acc) < 0.6 && input.throttle < 0.05) v = 0;

    // ---- steering ---------------------------------------------------------------------------
    const turnSign = v >= -0.1 ? 1 : -1;
    const leanBoost = 1 + 0.24 * Math.abs(s.leanAngle);
    // Handlebars do nothing with the front wheel in the air: manuals are steered with the hips.
    const bar = frontUp ? input.steer * 0.22 : input.steer;
    // Progressive high-speed calm: the bike tracks straight down fast chutes instead of darting,
    // while leaning with the bike unlocks full berm-carving authority.
    const speedDamp = 1 / (1 + Math.max(0, absV - 5.5) * 0.03);
    const turn = clamp(bar * 0.68 * speedDamp + s.leanAngle * (frontUp ? 0.72 : 0.44), -1.1, 1.1);
    const aFlat = 12.8 * grip * (gC.surface === 'mud' ? 0.75 : 1);
    // A berm (or any camber) on the outside of the turn adds real cornering force.
    const bankHelp = clamp(-bankDot * Math.sign(turn || 1), -0.3, 0.75);
    const aLim = Math.max(2, aFlat * Math.max(0.15, loadNow) * leanBoost + GRAVITY * Math.tan(bankHelp) * 1.08);
    const lowSpeedRate = 1.78 * spec.agility;
    const yawMax = Math.min(lowSpeedRate * Math.min(1, absV / 2.6), (aLim * 1.04) / Math.max(1.8, absV));
    const yawTarget = turn * yawMax * turnSign * (contact ? 1 : 0.12);
    this.yawRate += (yawTarget - this.yawRate) * Math.min(1, dt * (4.8 + 1.9 * spec.agility));
    s.yaw += this.yawRate * dt;
    s.yawVel = this.yawRate;

    const steerVis = (input.steer * 0.36) / (1 + absV * 0.11) + s.leanAngle * 0.05;
    s.steerAngle += (steerVis - s.steerAngle) * Math.min(1, dt * 7.2);

    // ---- sideways grip ----------------------------------------------------------------------
    // Re-express the velocity in the new heading: turning creates slip, tyres work it off.
    const vhOld = v * Math.cos(base);
    const wvx = fwdX * vhOld + rightX * this.slip;
    const wvz = fwdZ * vhOld + rightZ * this.slip;
    fwdX = Math.sin(s.yaw);
    fwdZ = Math.cos(s.yaw);
    rightX = -fwdZ;
    rightZ = fwdX;
    let vh = wvx * fwdX + wvz * fwdZ;
    this.slip = wvx * rightX + wvz * rightZ;

    // Camber pulls the bike down the fall line.
    this.slip += GRAVITY * bankDot * 0.9 * dt * Math.min(1, loadNow + 0.2);
    const gripRate = (s.skidding ? 3.2 : 12.5) * grip;
    const want = gripRate * Math.abs(this.slip);
    const limit = (s.skidding ? aLim * 0.5 : aLim) * (contact ? 1 : 0.05);
    const applied = Math.min(want, limit);
    this.slip -= Math.sign(this.slip) * Math.min(Math.abs(this.slip), applied * dt);
    const slide = want > limit * 1.02 ? clamp((want - limit) / (limit + 1), 0, 1) : 0;
    s.sliding += (Math.max(slide, s.skidding ? 0.7 : 0) - s.sliding) * Math.min(1, dt * 10);
    if (slide > 0) vh -= Math.sign(vh) * Math.min(Math.abs(vh), slide * 4.2 * dt);
    v = vh / Math.max(0.3, Math.cos(base));

    // ---- move ---------------------------------------------------------------------------------
    s.vx = fwdX * vh + rightX * this.slip;
    s.vz = fwdZ * vh + rightZ * this.slip;
    const dxz = Math.hypot(s.vx, s.vz) * dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;

    const gF = world.sampleGround(s.x + fwdX * halfWB, s.z + fwdZ * halfWB, probeY);
    const gR = world.sampleGround(s.x - fwdX * halfWB, s.z - fwdZ * halfWB, probeY);
    const hF = gF.height;
    const hR = gR.height;
    const newBase = Math.atan2(hF - hR, wb);
    s.groundHeightBelow = Math.max(hF, hR);

    // ---- wheels meeting sudden edges ---------------------------------------------------------
    if (this.prevValid && dxz > 1e-4 && contact) {
      const slopeLine = Math.tan(base);
      const riseF = hF - (this.prevHF + slopeLine * dxz);
      const riseR = hR - (this.prevHR + slopeLine * dxz);
      if (this.mode === 'both') {
        // Ground vanished under one wheel: hang off the other instead of pivoting into the hole.
        if (riseF < -0.11 && riseF / dxz < -1.1) this.mode = 'rear';
        else if (riseR < -0.11 && riseR / dxz < -1.1 && riseF > -0.05) this.mode = 'front';
      }
      // Square-edged hits (logs, cased landings).
      const hit = Math.max(this.mode !== 'rear' ? riseF : 0, riseR * 0.6);
      if (hit > 0.035 && hit / dxz > 1.15 && v > 1.5) {
        this.bumpAccum += hit;
        this.bumpTimer = 0.18;
        v *= Math.max(0.35, 1 - hit * 1.25);
        s.frontCompression = Math.min(1, s.frontCompression + hit * 2.4);
        this.cb.onBump?.(hit);
        if (this.bumpAccum > 0.31 && v > 4.2) {
          s.speed = v;
          this.triggerCrash(this.bumpAccum > 0.6 ? 'Cased it' : 'Front wheel stopped dead');
          return;
        }
      }
    }
    this.prevHF = hF;
    this.prevHR = hR;
    this.prevValid = true;

    // ---- pitch: both wheels down, or balancing on one -----------------------------------------
    const back = -s.weightShift; // +1 = hips fully behind the saddle
    const wantsBack = input.pitch > 0.15;
    let brakeTorque = brakeDecel;

    const rearAlpha = (p: number, w: number, hanging: boolean): number => {
      const phi = PHI0 + SHIFT * back;
      let a = -AG * Math.cos(phi + p);
      const lift = p - newBase;
      if (wantsBack && !hanging) {
        // The pull that gets the front wheel up: aims for a lift *rate*, so a tap is a small lift
        // and a hold floats the wheel up to the balance point instead of flinging it over.
        const wantRate = 2.4 * input.pitch * spec.agility * (1 - smooth(0.04, 0.34, lift));
        a += clamp(13 * (wantRate - w), 0, 30);
        // Small automatic hip corrections: strong at first, fading as the manual goes on.
        const auth = 4.2 * Math.exp(-s.manualTime / 3.4) * (spec.stability / 1.2);
        a += clamp(-15 * (phi + p - Math.PI / 2) - 4.5 * w, -auth, auth);
        const wob = 0.4 + Math.min(2.4, s.manualTime * 0.3);
        a += wob * (Math.sin(this.wobblePhase * 2.3) + 0.6 * Math.sin(this.wobblePhase * 5.1 + 1.3));
      }
      if (input.throttle > 0.1 && v < spec.maxSpeed && lift < 0.9 && wantsBack) a += 3.5 * input.throttle;
      a -= 26 * input.brake;
      if (hanging) a += 0.92 * smooth(1.5, 6.5, v) * AG * Math.cos(phi + p);
      return a - 3.0 * w;
    };
    const frontAlpha = (q: number, w: number): number => {
      // q = nose-down angle from horizontal; forward weight makes the rear light.
      const phi = PHI0 + 0.14 * clamp(s.weightShift, 0, 1);
      let a = -AG * Math.cos(phi + q) + 0.82 * brakeTorque * Math.sin(phi + q) - 3.2 * w;
      if (input.pitch < -0.15) {
        const auth = 6.5 * Math.exp(-s.stoppieTime / 3.5);
        a += clamp(-14 * (phi + q - (Math.PI / 2 - 0.14)) - 4 * w, -auth, auth);
      }
      if (v < 1.1) a -= 12;
      return a;
    };
    // True when the front wheel is over a void (drop edge, gap) rather than lifted by the rider.
    const frontHanging = hR + Math.tan(this.travel) * wb - hF > 0.32;

    if (this.mode === 'both') {
      s.pitch = newBase;
      this.pitchVel = 0;
      if (contact && v > 1.8) {
        if (wantsBack && !input.hopHeld && !frontHanging && rearAlpha(newBase, 0, false) > 0) {
          this.mode = 'rear';
        } else if (input.pitch < -0.15 && input.brake > 0.25 && v > 2.6) {
          brakeTorque = Math.max(brakeDecel, input.brake * spec.brakePower * 0.62 * Math.min(1.15, grip));
          if (frontAlpha(-newBase, 0) > 0) this.mode = 'front';
        }
      }
    }

    if (this.mode === 'rear') {
      this.wobblePhase += dt * (1 + s.manualTime * 0.1);
      const hanging = frontHanging;
      this.pitchVel += rearAlpha(s.pitch, this.pitchVel, hanging) * dt;
      s.pitch += this.pitchVel * dt;
      if (s.pitch <= newBase) {
        // Front wheel comes back down.
        if (this.pitchVel < -1.5) s.frontCompression = Math.min(1, s.frontCompression + -this.pitchVel * 0.12);
        s.pitch = newBase;
        this.pitchVel = 0;
        this.mode = 'both';
      } else if (s.pitch - newBase > LOOP_LIMIT && !hanging) {
        s.speed = v;
        this.triggerCrash('Looped out');
        return;
      } else if (v < 1.2 && !hanging) {
        this.pitchVel -= 14 * dt;
      }
    } else if (this.mode === 'front') {
      if (brakeTorque < 0.5 && input.brake > 0.05 && v > 0.25) {
        brakeTorque = input.brake * spec.brakePower * 0.62 * Math.min(1.15, grip);
      }
      brakeTorque *= 1 - 0.9 * smooth(0.28, 0.56, newBase - s.pitch);
      const aq = frontAlpha(-s.pitch, -this.pitchVel);
      this.pitchVel -= aq * dt;
      s.pitch += this.pitchVel * dt;
      if (s.pitch >= newBase) {
        if (this.pitchVel > 1.5) s.rearCompression = Math.min(1, s.rearCompression + this.pitchVel * 0.12);
        s.pitch = newBase;
        this.pitchVel = 0;
        this.mode = 'both';
      } else if (newBase - s.pitch > OTB_LIMIT) {
        s.speed = v;
        this.triggerCrash('Over the bars');
        return;
      }
    }
    s.pitchVel = this.pitchVel;
    s.groundPitch = newBase;
    // With one wheel off the ground the bike rolls along whatever is under the other one.
    // (Measured over the ground just behind that wheel, so an edge ahead cannot fool it.)
    let travelNext = newBase;
    if (this.mode === 'rear') {
      const hb = world.sampleGround(s.x - fwdX * (halfWB + 0.35), s.z - fwdZ * (halfWB + 0.35), probeY).height;
      travelNext = Math.atan2(hR - hb, 0.35);
    } else if (this.mode === 'front') {
      const hb = world.sampleGround(s.x + fwdX * (halfWB - 0.35), s.z + fwdZ * (halfWB - 0.35), probeY).height;
      travelNext = Math.atan2(hF - hb, 0.35);
    }

    // ---- manual / stoppie bookkeeping ---------------------------------------------------------
    const lifted = s.pitch - newBase;
    const manualNow = this.mode === 'rear' && lifted > 0.1 && contact && !frontHanging;
    if (manualNow) {
      s.manualActive = true;
      s.manualTime += dt;
      s.manualDist += Math.abs(v) * dt;
    } else if (s.manualActive && (this.mode !== 'rear' || lifted < 0.04)) {
      if (s.manualTime >= 0.6) this.cb.onManualComplete(s.manualTime, s.manualDist);
      s.manualActive = false;
      s.manualTime = 0;
      s.manualDist = 0;
    }
    const stoppieNow = this.mode === 'front' && -lifted > 0.1 && contact;
    if (stoppieNow) {
      s.stoppieActive = true;
      s.stoppieTime += dt;
      this.stoppieGrace = 0.12;
    } else if (s.stoppieActive) {
      this.stoppieGrace -= dt;
      if (this.stoppieGrace <= 0) {
        if (s.stoppieTime >= 0.45) this.cb.onStoppieComplete(s.stoppieTime);
        s.stoppieActive = false;
        s.stoppieTime = 0;
      }
    }
    // Balance read-out for the HUD: 0 = wheel down, 1 = sweet spot, ~3 = going over.
    if (this.mode === 'rear' && !frontHanging) s.balance = lifted / (Math.PI / 2 - PHI0 - SHIFT - newBase);
    else if (this.mode === 'front') s.balance = lifted / 0.5;
    else s.balance += (0 - s.balance) * Math.min(1, dt * 12);

    // ---- vertical: sprung mass riding on the wheels (one-way contact) ----------------------------
    const sp = Math.sin(s.pitch) * halfWB;
    const support = this.mode === 'both' ? (hF + hR) * 0.5 : this.mode === 'rear' ? hR + sp : hF - sp;
    const rate = this.supportValid ? clamp((support - this.prevSupport) / dt, -60, 60) : s.vy;
    this.prevSupport = support;
    this.supportValid = true;
    let compress = support - this.ext;
    let force = 0;
    if (compress > 0) {
      force = SPRING_K * compress + SPRING_C * (rate - s.vy);
      if (force < 0) force = 0;
      if (force > GRAVITY * 9) force = GRAVITY * 9;
    }
    s.vy += (force - GRAVITY) * dt;
    this.ext += s.vy * dt;
    compress = support - this.ext;
    if (compress > TRAVEL) {
      // Bottomed out: the ground wins.
      this.ext = support - TRAVEL;
      // A square edge can only kick the chassis so hard before something else gives.
      if (s.vy < rate) s.vy = Math.min(rate, s.vy + 2.2);
      compress = TRAVEL;
      force = Math.max(force, GRAVITY * 3);
    }
    this.load += (force / GRAVITY - this.load) * Math.min(1, dt * 26);
    if (compress < -0.015) this.noContact += dt;
    else this.noContact = 0;
    // Only ground that is actually carrying the bike can redirect it; a face falling away cannot.
    if (compress > 0) {
      this.travel = travelNext;
      if (travelNext > 0.16) {
        this.lipSlope = Math.max(this.lipSlope, travelNext);
        this.lipSlopeTimer = 0.09;
      } else if (this.lipSlopeTimer > 0) {
        this.lipSlopeTimer -= dt;
        if (this.lipSlopeTimer <= 0) this.lipSlope = 0;
      }
    } else if (this.lipSlopeTimer > 0) {
      this.lipSlopeTimer -= dt;
      if (this.lipSlopeTimer <= 0) this.lipSlope = 0;
    }
    s.y = Math.max(support, this.ext);
    s.speed = v;
    const travelUse = clamp(compress / TRAVEL, 0, 1);

    // ---- bunny hop -------------------------------------------------------------------------------
    const crouchTarget = input.hopHeld ? 0.35 + input.hopCharge * 0.65 : input.pumpHeld ? 0.6 : 0;
    s.crouchAmount += (crouchTarget - s.crouchAmount) * Math.min(1, dt * 16);
    if (input.hopJustReleased && this.hopLock <= 0 && this.noContact < 0.09) {
      const pop = spec.hopPower * (0.32 + 0.27 * input.hopCharge);
      const rising = Math.max(s.vy, rate, 0);
      s.vy = Math.max(pop, rising + pop * 0.45);
      this.ext = Math.max(this.ext, support) + 0.02;
      s.y = this.ext;
      this.pitchVel = 0.9;
      this.hopLock = 0.3;
      this.cb.onHop(input.hopCharge);
      this.beginAir(true);
      return;
    }

    // ---- leave the ground once the wheels have truly unloaded --------------------------------
    const leavingLip = this.lipSlope > 0.2 && v > 5.0 && compress < -0.045;
    if (leavingLip || compress < -0.12 || this.noContact > 0.075) {
      if (!leavingLip && this.lipSlope <= 0.2) this.lipSlope = 0;
      this.beginAir(false);
      return;
    }

    // ---- suspension & body ----------------------------------------------------------------------
    s.suspensionVel = clamp(this.load - 1, -1, 3);
    const rock = gC.surface === 'rock' ? Math.abs(Math.sin(s.x * 2.7 + s.z * 2.3)) * 0.14 * smooth(1, 6, absV) : 0;
    const dive = brakeDecel * 0.018;
    let fTarget = 0.06 + travelUse * 0.82 + s.crouchAmount * 0.25 + dive + rock;
    let rTarget = 0.08 + travelUse * 0.84 + s.crouchAmount * 0.27 - dive * 0.4 + rock;
    if (this.mode === 'rear') {
      fTarget = 0.02;
      rTarget += 0.2;
    } else if (this.mode === 'front') {
      rTarget = 0.02;
      fTarget += 0.28;
    }
    s.frontCompression += (clamp(fTarget, 0, 1) - s.frontCompression) * Math.min(1, dt * 24);
    s.rearCompression += (clamp(rTarget, 0, 1) - s.rearCompression) * Math.min(1, dt * 24);

    const aLat = this.yawRate * v;
    const leanTarget = clamp(-Math.atan2(aLat, GRAVITY) * 0.9 + s.groundRoll * 0.55 - s.leanAngle * 0.18, -0.82, 0.82);
    s.roll += (leanTarget - s.roll) * Math.min(1, dt * 7.5);
    s.whipAngle *= Math.exp(-12 * dt);
    this.whipVel = 0;
    s.tabletopAmount *= Math.exp(-12 * dt);
    s.noHandAmount *= Math.exp(-14 * dt);

    s.frontGrounded = this.mode !== 'rear';
    s.rearGrounded = this.mode !== 'front';
    s.pivotMode = this.mode === 'rear' ? 'rear' : this.mode === 'front' ? 'front' : 'center';
    s.airTime = 0;

    // Mud spray.
    if (gC.surface === 'mud' && absV > 3) {
      s.mudSplashIntensity = Math.min(1, absV / 12);
      s.mudVisorAmount = Math.min(1, s.mudVisorAmount + dt * 0.2 * s.mudSplashIntensity);
    } else {
      s.mudSplashIntensity = 0;
    }
  }

  // ===========================================================================================
  // AIR
  // ===========================================================================================
  private beginAir(fromHop: boolean): void {
    const s = this.state;
    if (s.manualActive && s.manualTime >= 0.6) this.cb.onManualComplete(s.manualTime, s.manualDist);
    if (s.stoppieActive && s.stoppieTime >= 0.45) this.cb.onStoppieComplete(s.stoppieTime);
    s.manualActive = false;
    s.manualTime = 0;
    s.manualDist = 0;
    s.stoppieActive = false;
    s.stoppieTime = 0;

    // Preserve true tangent launch pop off sculpted jump lips so suspension sag never eats the jump.
    if (!fromHop && this.lipSlope > 0.2 && s.speed > 5.0) {
      const lipVy = s.speed * Math.sin(this.lipSlope) * 1.02;
      if (s.vy < lipVy) s.vy = lipVy;
    }
    this.lipSlope = 0;
    this.lipSlopeTimer = 0;

    // Horizontal velocity is whatever the ground step last produced.
    // Switch the reference point from the wheelbase midpoint to "under the centre of mass" so
    // rotation in the air happens about the rider, not the tyres.
    const hc = comHeight(this.spec);
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    s.x -= Math.sin(s.yaw) * hc * sp;
    s.z -= Math.cos(s.yaw) * hc * sp;
    s.y -= hc * (1 - cp);

    s.grounded = false;
    s.frontGrounded = false;
    s.rearGrounded = false;
    s.pivotMode = 'center';
    s.skidding = false;
    s.pumping = false;
    s.sliding = 0;
    s.mudSplashIntensity = 0;
    s.airTime = 0;
    s.airPeakHeight = 0;
    s.flipAccumulator = 0;
    s.spinAccumulator = 0;
    s.spinAngle = 0;
    this.spinVel = 0;
    this.spinDir = 0;
    this.spinHold = 0;
    // Steering and leaning through a corner must not turn into a spin if the bike leaves the ground
    // mid-turn. Throwing it just before the lip is fine; having held it for a while is cornering.
    this.spinNeedRelease = this.spinKeysTime > 0.35;
    this.spinsThisAir = 0;
    this.noHandTime = 0;
    this.noHandAwarded = false;
    this.flipCommitted = false;
    s.balance = 0;
    this.airStartY = s.y;
    this.airMaxY = s.y;
    this.airFromHop = fromHop;
    this.supportValid = false;
    this.landSlope = s.groundPitch;
    this.barspinDoneInAir = false;
    this.barspinBuffer = 0;
    this.whipAwardedInAir = false;
    this.fatWhipAwardedInAir = false;
    this.whipVel = 0;
    this.tabletopTime = 0;
    this.tabletopAwarded = false;
    this.mode = 'both';
    this.prevValid = false;
    this.load = 0;
  }

  private stepAir(dt: number, input: InputState, world: WorldData): void {
    const s = this.state;
    const spec = this.spec;
    const halfWB = spec.wheelbase * 0.5;
    const hc = comHeight(spec);

    s.airTime += dt;
    s.vy -= GRAVITY * dt;
    const dragK = Math.exp(-0.035 * dt);
    s.vx *= dragK;
    s.vz *= dragK;
    // Riding conditions: the wind pushes bike and rider in the air (absent in calm air).
    const wind = world.wind;
    if (wind) {
      wind.sample(s.x, s.z, s.trailS);
      // Full push across the flight line, a gentler one along it (a headwind shortens a jump, never ruins it).
      const vl = Math.hypot(s.vx, s.vz);
      const ax = vl > 0.5 ? s.vx / vl : 0;
      const az = vl > 0.5 ? s.vz / vl : 0;
      const along = (wind.wx * ax + wind.wz * az) * (1 - AIR_WIND_ALONG);
      s.vx += (wind.wx - along * ax) * AIR_WIND_K * dt;
      s.vz += (wind.wz - along * az) * AIR_WIND_K * dt;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    const vh = Math.hypot(s.vx, s.vz);
    s.speed = vh;
    s.pedalCadence += (0 - s.pedalCadence) * Math.min(1, dt * 8);

    s.frontCompression += (0.04 - s.frontCompression) * Math.min(1, dt * 9);
    s.rearCompression += (0.04 - s.rearCompression) * Math.min(1, dt * 9);
    s.crouchAmount += ((input.hopHeld ? 0.4 : 0) - s.crouchAmount) * Math.min(1, dt * 8);

    // ---- rotation -------------------------------------------------------------------------------
    // Flips need room. On a small air (a hop, a roller) leaning only tilts the bike a little, so a
    // manual held over a log comes down on the back wheel instead of going over backwards.
    const fallTime = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * GRAVITY * Math.max(0, s.y - s.groundHeightBelow)))) / GRAVITY;
    if (s.airTime + fallTime > (this.airFromHop ? 1.0 : 0.5)) this.flipCommitted = true;
    if (Math.abs(input.pitch) > 0.08 && this.flipCommitted) {
      const rate = 7.0 * spec.agility;
      this.pitchVel += (input.pitch * rate - this.pitchVel) * Math.min(1, dt * 9);
    } else if (Math.abs(input.pitch) > 0.08) {
      const err = wrapPi(this.landSlope * 0.8 + input.pitch * 0.4 - s.pitch);
      this.pitchVel += (clamp(err * 6, -3.2, 3.2) - this.pitchVel) * Math.min(1, dt * 7);
    } else {
      // Hands off: the rider matches the bike to the ground coming up underneath (with a little of
      // the flight path mixed in), so a jump taken at the right speed lands itself.
      const path = clamp(Math.atan2(s.vy, Math.max(2, vh)) * 0.3, -0.3, 0.3);
      const err = wrapPi(this.landSlope * 0.8 + path - s.pitch);
      const upright = Math.abs(err) < 1.25;
      const target = upright ? clamp(err * 5.5, -3.2, 3.2) : 0;
      this.pitchVel += (target - this.pitchVel) * Math.min(1, dt * (upright ? 6 : 1.2));
    }
    const dPitch = this.pitchVel * dt;
    s.pitch += dPitch;
    s.pitchVel = this.pitchVel;
    s.flipAccumulator += dPitch;
    if (s.flipAccumulator > Math.PI * 1.7) {
      s.flipAccumulator -= Math.PI * 2;
      this.cb.onTrick('BACKFLIP', 650, '#f43f5e');
    } else if (s.flipAccumulator < -Math.PI * 1.7) {
      s.flipAccumulator += Math.PI * 2;
      this.cb.onTrick('FRONTFLIP', 700, '#fb7185');
    }

    // Small heading trim; the flight path itself cannot change.
    const spinning = this.spinDir !== 0 || this.spinHold > 0;
    this.yawRate += ((spinning ? 0 : input.steer * 0.15) - this.yawRate) * Math.min(1, dt * 6);
    s.yaw += this.yawRate * dt;
    s.steerAngle += (input.steer * 0.4 - s.steerAngle) * Math.min(1, dt * 10);

    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);
    const gBelow = world.sampleGround(s.x, s.z, s.y + 0.5);
    s.groundHeightBelow = gBelow.height;
    s.trailS = gBelow.trailS;
    const above = s.y - gBelow.height;
    if (above > s.airPeakHeight) s.airPeakHeight = above;
    // Slope of the ground a little ahead of the bike, along its heading: where it will come down.
    const gAhead = world.sampleGround(s.x + s.vx * 0.22, s.z + s.vz * 0.22, s.y + 0.5);
    const slopeAhead = Math.atan(-(gAhead.nx * fx + gAhead.nz * fz) / Math.max(0.3, gAhead.ny));
    this.landSlope += (clamp(slopeAhead, -0.7, 0.5) - this.landSlope) * Math.min(1, dt * 9);
    if (s.y > this.airMaxY) this.airMaxY = s.y;

    // ---- style: 90-degree Jackson Goldstone whips & 360 spins ----------------------------------
    // Time until touchdown, measured against the actual landing ground ahead (NOT a flat tabletop
    // deck directly underneath the wheels, which used to trick height checks into choking whips!).
    const fall = (h: number): number => (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * GRAVITY * Math.max(0, h)))) / GRAVITY;
    let airLeft = fall(above);
    for (let i = 0; i < 2; i++) {
      const g = world.sampleGround(s.x + s.vx * airLeft, s.z + s.vz * airLeft, s.y + 0.5);
      airLeft = fall(s.y - g.height);
    }
    const totalFlight = s.airTime + airLeft;

    // Spins: deliberate full steer + full lean held the same way when there is plenty of air.
    // Crucially, `wantSpin` NEVER cancels a whip when `spinDir === 0`!
    const spinKeys = Math.abs(input.steer) > 0.68 && Math.abs(input.lean) > 0.68 && input.steer * input.lean > 0;
    const wantSpin = spinKeys && s.airTime > 0.04;
    this.spinHold = wantSpin ? this.spinHold + dt : 0;
    if (!spinKeys) this.spinNeedRelease = false;
    if (this.spinDir === 0 && !this.spinNeedRelease && this.spinHold > 0.09) {
      if (airLeft > (Math.PI * 2 * 1.14) / (9.4 * spec.agility)) this.spinDir = Math.sign(input.lean);
    }
    if (this.spinDir !== 0) {
      const TAU = Math.PI * 2;
      const rate = 9.4 * spec.agility;
      const turns = (s.spinAngle * this.spinDir) / TAU;
      const remaining = (Math.floor(turns + 1e-4) + 1 - turns) * TAU;
      const target = clamp(remaining * 16, 3.2, rate);
      this.spinVel += (target - this.spinVel) * Math.min(1, dt * 22);
      const stepAngle = this.spinVel * dt;
      if (stepAngle >= remaining) {
        s.spinAngle = 0;
        this.spinVel = 0;
        this.spinDir = 0;
        this.spinNeedRelease = true;
        this.spinsThisAir += 1;
        this.awardSpin();
      } else {
        s.spinAngle += this.spinDir * stepAngle;
      }
      this.whipVel = 0;
      s.whipAngle += (0 - s.whipAngle) * Math.min(1, dt * 12);
    } else {
      // Proper 90° Jackson Goldstone whip:
      // - Zero cancellation from steering or tabletop decks (`totalFlight` sees the real landing!)
      // - Kicks rear wheel out to ~94° (1.64 rad) with flat bike lay-over
      // - Automatically tucks back inline in the final 0.19s before touchdown if still held, or
      //   immediately when the rider releases lean!
      const WHIP_MAX = 1.64;
      const airRoom = smooth(0.01, 0.08, s.airTime) * smooth(0.28, 0.48, totalFlight);
      const whipIn = clamp(input.lean, -1, 1);
      const mustBringBack = s.airTime > 0.22 && airLeft < 0.23 && s.vy < -1.2;
      if (Math.abs(whipIn) > 0.1 && !mustBringBack) {
        const whipTarget = whipIn * WHIP_MAX * airRoom;
        const counterSnap = whipIn * s.whipAngle < -0.08 ? 1.7 : 1.0;
        this.whipVel += ((whipTarget - s.whipAngle) * 152 * counterSnap - this.whipVel * 14.8) * dt;
      } else {
        const urgency = mustBringBack ? 2.1 : s.vy < -0.8 && airLeft < 0.38 ? 1.55 : 1.15;
        this.whipVel += (-s.whipAngle * 168 * urgency - this.whipVel * 18.0) * dt;
      }
      s.whipAngle = clamp(s.whipAngle + this.whipVel * dt, -1.72, 1.72);

      if (!this.whipAwardedInAir && Math.abs(s.whipAngle) > 0.68 && s.airTime > 0.14 && totalFlight > 0.42) {
        this.whipAwardedInAir = true;
        this.cb.onTrick('WHIP', 300, '#38bdf8');
      }
      if (!this.fatWhipAwardedInAir && Math.abs(s.whipAngle) > 1.38 && s.airTime > 0.18 && totalFlight > 0.48) {
        this.fatWhipAwardedInAir = true;
        this.cb.onTrick('90° WHIP', 260, '#fbbf24');
      }
    }

    const whipNorm = clamp(s.whipAngle / 1.58, -1.06, 1.06);
    const rollTarget = this.spinDir !== 0 ? -s.leanAngle * 0.42 : -whipNorm * 1.05 - input.steer * 0.12;
    s.roll += (rollTarget - s.roll) * Math.min(1, dt * 13.5);

    // No-hander: let go of the bars for as long as you dare.
    const nhTarget = input.noHandHeld && above > 0.7 && s.airTime > 0.1 && !s.barspinActive ? 1 : 0;
    s.noHandAmount += (nhTarget - s.noHandAmount) * Math.min(1, dt * (nhTarget ? 11 : 14));
    if (s.noHandAmount > 0.7) {
      this.noHandTime += dt;
      if (!this.noHandAwarded && this.noHandTime > 0.28) {
        this.noHandAwarded = true;
        this.cb.onTrick('NO-HANDER', 380, '#c084fc');
      }
    }

    if (input.barspinPressed) this.barspinBuffer = 0.3;
    else if (this.barspinBuffer > 0) this.barspinBuffer -= dt;
    if (this.barspinBuffer > 0 && !s.barspinActive && s.airTime > 0.06) {
      s.barspinActive = true;
      s.barspinAngle = 0;
      this.barspinBuffer = 0;
    }
    const ttTarget = input.tabletopHeld && above > 0.5 ? 1 : 0;
    s.tabletopAmount += (ttTarget - s.tabletopAmount) * Math.min(1, dt * 9);
    if (s.tabletopAmount > 0.7) {
      this.tabletopTime += dt;
      if (!this.tabletopAwarded && this.tabletopTime > 0.24) {
        this.tabletopAwarded = true;
        this.cb.onTrick('TABLETOP', 350, '#a3e635');
      }
    }

    if (this.hopLock > 0.12) return;

    // ---- touchdown: whichever wheel reaches the ground first ----------------------------------
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    const lift = hc * (1 - cp);
    const fOff = hc * sp + halfWB * cp;
    const rOff = hc * sp - halfWB * cp;
    const fY = s.y + lift + halfWB * sp;
    const rY = s.y + lift - halfWB * sp;
    const probe = Math.min(fY, rY) + 0.5;
    const hFw = world.sampleGround(s.x + fx * fOff, s.z + fz * fOff, probe).height;
    const hRw = world.sampleGround(s.x + fx * rOff, s.z + fz * rOff, probe).height;

    // Upside down and out of room: the rider's head finds the ground before a wheel does.
    if (cp < 0.2 && s.y + hc + cp * 0.8 < gBelow.height + 0.15) {
      this.triggerCrash('Landed on your head');
      return;
    }
    if (fY > hFw && rY > hRw) return;
    // Just left a lip: the rear wheel is still skimming it. That is not a landing.
    if (s.airTime < 0.1 && s.vy > -2.5) return;
    if (cp < 0.1) {
      this.triggerCrash('Landed upside down');
      return;
    }
    // One wheel down with the other over thin air (edge of a drop, lip of a gap): judge the landing
    // against the ground that wheel is actually on.
    const slopeBehind = (off: number, h: number): number =>
      Math.atan2(h - world.sampleGround(s.x + fx * (off - 0.35), s.z + fz * (off - 0.35), probe).height, 0.35);
    let single: 'rear' | 'front' | null = null;
    let singleSlope = 0;
    if (rY <= hRw && fY - hFw > 0.3) {
      single = 'rear';
      singleSlope = slopeBehind(rOff, hRw);
    } else if (fY <= hFw && rY - hRw > 0.3) {
      single = 'front';
      singleSlope = slopeBehind(fOff, hFw);
    }
    this.land(world, single, singleSlope);
  }

  private land(world: WorldData, single: 'rear' | 'front' | null, singleSlope: number): void {
    const s = this.state;
    const spec = this.spec;
    const wb = spec.wheelbase;
    const halfWB = wb * 0.5;
    const hc = comHeight(spec);

    s.pitch = wrapPi(s.pitch);
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);

    // Back to the wheelbase-midpoint reference.
    s.x += fx * hc * sp;
    s.z += fz * hc * sp;
    s.y += hc * (1 - cp);

    const hF = world.sampleGround(s.x + fx * halfWB, s.z + fz * halfWB, s.y + 0.6).height;
    const hR = world.sampleGround(s.x - fx * halfWB, s.z - fz * halfWB, s.y + 0.6).height;
    const chord = Math.atan2(hF - hR, wb);
    const base = single ? singleSlope : chord;
    const pitchErr = s.pitch - base;

    // Split the arrival velocity into "along the slope" (kept) and "into the slope" (absorbed).
    const vhFwd = s.vx * fx + s.vz * fz;
    const along = vhFwd * Math.cos(base) + s.vy * Math.sin(base);
    const into = vhFwd * Math.sin(base) - s.vy * Math.cos(base);
    this.slip = s.vx * -fz + s.vz * fx;

    const airTime = s.airTime;
    const peak = s.airPeakHeight;
    const dropH = this.airStartY - s.y;
    const real = airTime > 0.26;
    const stab = spec.stability;

    s.grounded = true;
    s.airTime = 0;
    s.groundPitch = chord;
    this.travel = base;
    this.noContact = 0;
    this.prevValid = false;
    this.hopLock = 0.12;
    s.speed = Math.max(0, along);
    // Keep most of the fall for the suspension to soak up; the slope has already taken its share.
    s.vy = Math.tan(base) * vhFwd - Math.min(into, 7.5) * Math.cos(base);
    this.supportValid = false;
    this.load = clamp(1 + into / 3.2, 1, 5);
    const spike = clamp(into / 11, 0, 1);
    s.frontCompression = Math.max(s.frontCompression, spike);
    s.rearCompression = Math.max(s.rearCompression, spike);
    s.flipAccumulator = 0;

    if (single === 'rear' || (!single && pitchErr > 0.07)) {
      this.mode = 'rear';
      this.pitchVel = Math.min(this.pitchVel, 0);
      s.y = hR + Math.sin(s.pitch) * halfWB;
    } else if (single === 'front' || (!single && pitchErr < -0.07)) {
      this.mode = 'front';
      this.pitchVel = Math.max(this.pitchVel, 0);
      s.y = hF - Math.sin(s.pitch) * halfWB;
    } else {
      this.mode = 'both';
      this.pitchVel = 0;
      s.pitch = base;
      s.y = (hF + hR) * 0.5;
    }
    s.pivotMode = this.mode === 'rear' ? 'rear' : this.mode === 'front' ? 'front' : 'center';
    this.ext = s.y;

    if (!real) {
      // A wheel clipped something straight after take-off: no landing to judge, but no spin either.
      s.spinAngle = 0;
      this.spinDir = 0;
      this.spinVel = 0;
      return;
    }

    // ---- how did that go? ---------------------------------------------------------------------
    const tune = this.tune;
    const rise = this.airMaxY - this.airStartY;
    const braced = tune.landDropEase > 0 && !this.airFromHop ? 1 + tune.landDropEase * (1 - smooth(0.2, 0.6, rise)) : 1;
    const hardLimit = (tune.landHardBase + stab * tune.landHardStab) * braced;
    if (into > hardLimit) {
      this.triggerCrash(base > 0.5 ? 'Cased it' : 'Landed too flat');
      return;
    }
    if (pitchErr < -(tune.landNoseDown + stab * 0.16) && into > 3) {
      this.triggerCrash('Over the bars');
      return;
    }
    if (pitchErr > tune.landNoseUp + stab * 0.16 && into > 3) {
      this.triggerCrash('Looped out');
      return;
    }
    // A spin that is not finished lands as sideways as it still is.
    const spinLeft = Math.abs(wrapPi(s.spinAngle));
    s.whipAngle = clamp(s.whipAngle + wrapPi(s.spinAngle), -1.65, 1.65);
    s.spinAngle = 0;
    this.spinDir = 0;
    this.spinVel = 0;
    this.whipVel = 0;
    const sideways = Math.abs(s.whipAngle) * 0.86 + spinLeft * 0.4 + Math.abs(this.slip) / Math.max(4, along) + s.tabletopAmount * 0.9;
    if (sideways > tune.landSideways && into > 2.5) {
      this.triggerCrash('Landed sideways');
      return;
    }
    if (s.barspinActive || s.noHandAmount > 0.4) {
      this.triggerCrash('Hands not on the bars');
      return;
    }

    const isDrop = dropH > 1.2 && this.airMaxY - this.airStartY < 0.45 && !this.airFromHop;
    const absErr = Math.abs(pitchErr);
    // Harder rider levels: a landing close to the limit (flat ground past the downslope) is heavy and costs speed.
    const heavy = tune.landHeavyFrom < 1 ? clamp((into / hardLimit - tune.landHeavyFrom) / (1 - tune.landHeavyFrom), 0, 1) : 0;
    if (heavy > 0) s.speed *= 1 - tune.landHeavyLoss * heavy;
    if (heavy > 0.3) {
      this.yawRate += (Math.random() - 0.5) * 1.2 * heavy;
      this.cb.onLanding('sketchy', into, peak, airTime, isDrop, heavy);
    } else if (absErr < 0.24 && sideways < 0.3 && into < hardLimit * Math.min(0.72, tune.landHeavyFrom)) {
      // Carry speed out of a perfect landing.
      s.speed += 0.9;
      this.cb.onLanding('stomped', into, peak, airTime, isDrop, heavy);
    } else if (absErr < 0.5 && sideways < 0.5) {
      this.cb.onLanding('clean', into, peak, airTime, isDrop, heavy);
    } else {
      s.speed *= 0.8;
      this.yawRate += (Math.random() - 0.5) * 1.2;
      this.cb.onLanding('sketchy', into, peak, airTime, isDrop, heavy);
    }
  }

  // ===========================================================================================
  private collideObstacles(world: WorldData): void {
    const s = this.state;
    const obs = world.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const ob = obs[i];
      const dx = s.x - ob.x;
      if (dx > 6 || dx < -6) continue;
      const dz = s.z - ob.z;
      if (dz > 6 || dz < -6) continue;
      if (s.y > ob.maxY || s.y + 1.5 < ob.minY) continue;
      const minDist = ob.radius + 0.36;
      const d2 = dx * dx + dz * dz;
      if (d2 >= minDist * minDist) continue;
      const dist = Math.sqrt(d2) || 0.01;
      const nx = dx / dist;
      const nz = dz / dist;
      const impact = -(s.vx * nx + s.vz * nz);
      if (impact > this.tune.obstacleCrash) {
        this.triggerCrash(`Hit ${ob.label}`);
        return;
      }
      s.x = ob.x + nx * minDist;
      s.z = ob.z + nz * minDist;
      if (impact > 0) {
        s.speed *= 0.6;
        this.slip *= 0.4;
      }
    }
  }

  private stepCrashed(dt: number, world: WorldData): void {
    const s = this.state;
    s.crashTimer += dt;
    const g = world.sampleGround(s.x, s.z, s.y + 0.6);
    s.vy -= GRAVITY * dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    s.y += s.vy * dt;
    if (s.y <= g.height) {
      s.y = g.height;
      if (s.vy < 0) s.vy = 0;
      const k = Math.pow(0.08, dt);
      s.vx *= k;
      s.vz *= k;
    }
    s.speed = Math.hypot(s.vx, s.vz);
    s.pedalCadence = 0;
    s.sliding = 0;
    s.skidding = false;
    s.mudSplashIntensity = 0;
    s.balance = 0;
  }

  private awardSpin(): void {
    const n = this.spinsThisAir;
    this.cb.onTrick(n >= 3 ? '1080' : n === 2 ? '720' : '360', 450 + n * 250, '#22d3ee');
  }

  public triggerCrash(reason: string): void {
    const s = this.state;
    if (s.crashed) return;
    if (!s.grounded) {
      // Bring the reference point back to the wheels so the wreck lies on the ground.
      s.y += comHeight(this.spec) * (1 - Math.cos(s.pitch));
    } else {
      // Carry the bike's momentum into the tumble.
      const vh = s.speed * Math.cos(this.travel);
      s.vx = Math.sin(s.yaw) * vh;
      s.vz = Math.cos(s.yaw) * vh;
    }
    s.crashed = true;
    s.crashReason = reason;
    s.crashTimer = 0;
    s.barspinActive = false;
    s.barspinAngle = 0;
    s.spinAngle = 0;
    s.noHandAmount = 0;
    this.spinDir = 0;
    this.spinVel = 0;
    s.manualActive = false;
    s.stoppieActive = false;
    s.manualTime = 0;
    s.stoppieTime = 0;
    s.grounded = true;
    s.pivotMode = 'center';
    s.pitch = wrapPi(s.pitch) * 0.2;
    this.mode = 'both';
    this.cb.onCrash(reason);
  }
}
