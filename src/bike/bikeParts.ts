import * as THREE from 'three';
import { BikeSpec, BikeUpgrades, LiveryConfig } from '../types';
import { ColorArg, ColorFn, GeoBuilder, clamp, ringXY, v3 } from './geo';

/** The three shared vertex-colour materials (plus a shadow-only one for first person). */
export interface BikeMaterials {
  paint: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  matte: THREE.MeshStandardMaterial;
  shadowOnly: THREE.MeshBasicMaterial;
}

export function createBikeMaterials(): BikeMaterials {
  return {
    paint: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.46, metalness: 0.08 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.34, metalness: 0.38 }),
    matte: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86, metalness: 0 }),
    shadowOnly: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  };
}

/** One rigid part = up to three merged meshes (paint / metal / matte). */
export class PartSet {
  public paint = new GeoBuilder();
  public metal = new GeoBuilder();
  public matte = new GeoBuilder();

  public attach(parent: THREE.Object3D, mats: BikeMaterials, geos: THREE.BufferGeometry[]): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    const pairs: Array<[GeoBuilder, THREE.Material]> = [
      [this.paint, mats.paint],
      [this.metal, mats.metal],
      [this.matte, mats.matte],
    ];
    for (const [builder, mat] of pairs) {
      if (builder.empty) continue;
      const geo = builder.build();
      geos.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      out.push(mesh);
    }
    return out;
  }

  public get triangles(): number {
    return this.paint.triangles + this.metal.triangles + this.matte.triangles;
  }
}

/** Everything BikeModel needs to animate the bike. All points are chassis-local at rest. */
export interface BikeRig {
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
  chainTop: THREE.Mesh;
  chainBottom: THREE.Mesh;
  geos: THREE.BufferGeometry[];
  triangles: number;

  bb: THREE.Vector3;
  rearAxle: THREE.Vector3;
  frontAxle: THREE.Vector3;
  crown: THREE.Vector3;
  steerAxis: THREE.Vector3;
  headAngle: number;
  swingPivot: THREE.Vector3;
  swingArmLen: number;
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
  shockArmEye: THREE.Vector3;
  shockRestLen: number;
  shockBodyLen: number;
  coilRestLen: number;
  chainRingTop: THREE.Vector3;
  chainRingBottom: THREE.Vector3;
  chainCogTop: THREE.Vector3;
  chainPulley: THREE.Vector3;
  comHeight: number;
}

const DARK = '#1c1f23';
const DARKER = '#131517';
const RUBBER = '#18191c';
const STEEL = '#aeb5be';
const SILVER = '#d3d7dd';
const CHAIN = '#33363c';

function lvl(v: number): number {
  return clamp(Math.round(Number.isFinite(v) ? v : 1), 1, 3);
}

function hash3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Livery painter: turns the livery pattern into per-facet colours along the frame tubes. */
class Paint {
  public primary: THREE.Color;
  public accent: THREE.Color;
  public deep: THREE.Color;
  public white = new THREE.Color('#f4f3ee');
  public decal: THREE.Color;
  public pattern: LiveryConfig['pattern'];

  constructor(livery: LiveryConfig) {
    this.primary = new THREE.Color(livery.primaryColor);
    this.accent = new THREE.Color(livery.accentColor);
    this.deep = this.primary.clone().multiplyScalar(0.32).lerp(new THREE.Color('#14181d'), 0.45);
    this.pattern = livery.pattern;
    // Decals must stay readable on the paint they sit on.
    const hslA = { h: 0, s: 0, l: 0 };
    const hslP = { h: 0, s: 0, l: 0 };
    this.accent.getHSL(hslA);
    this.primary.getHSL(hslP);
    this.decal = this.pattern === 'racing' ? this.white.clone() : this.accent.clone();
    if (this.pattern !== 'racing' && Math.abs(hslA.l - hslP.l) < 0.12 && Math.abs(hslA.h - hslP.h) < 0.06) {
      this.decal = hslP.l > 0.5 ? new THREE.Color('#1c1f23') : this.white.clone();
    }
  }

  /** Colour function for a frame tube running a -> b. `main` tubes carry the bold graphics. */
  public tubeColor(a: THREE.Vector3, b: THREE.Vector3, main: boolean): ColorArg {
    const { primary, accent, deep, white, pattern } = this;
    if (pattern === 'solid') return primary;
    const dir = b.clone().sub(a);
    const len = Math.max(1e-6, dir.length());
    dir.multiplyScalar(1 / len);
    let fn: ColorFn;
    if (pattern === 'stripes') {
      fn = (_x, y, z) => {
        const v = (z * 0.8 + y * 0.6) / 0.105;
        const f = v - Math.floor(v);
        return f < 0.36 ? accent : primary;
      };
    } else if (pattern === 'racing') {
      fn = (x, y, z) => {
        if (!main) return primary;
        const t = ((x - a.x) * dir.x + (y - a.y) * dir.y + (z - a.z) * dir.z) / len;
        if (t > 0.3 && t < 0.72) return accent;
        if ((t > 0.235 && t <= 0.3) || (t >= 0.72 && t < 0.785)) return white;
        return primary;
      };
    } else if (pattern === 'splatter') {
      fn = (x, y, z) => {
        const h = hash3(Math.round(x * 90), Math.round(y * 61), Math.round(z * 61));
        if (h < 0.2) return accent;
        if (h > 0.95) return white;
        return primary;
      };
    } else {
      fn = (x, y, z) => {
        const n1 = Math.sin(z * 19 + 1.3) * Math.cos(y * 23 + 0.7) + 0.55 * Math.sin(z * 43 + y * 31 + x * 60 + 2.1);
        if (n1 > 0.42) return accent;
        if (n1 < -0.48) return deep;
        return primary;
      };
    }
    return fn;
  }

  public segsFor(a: THREE.Vector3, b: THREE.Vector3): number {
    if (this.pattern === 'solid') return 1;
    return Math.max(1, Math.round(a.distanceTo(b) / 0.036));
  }

  public tube(
    builder: GeoBuilder,
    a: THREE.Vector3,
    b: THREE.Vector3,
    r1: number,
    r2: number,
    sides: number,
    main = false,
    flatX = 1
  ): void {
    builder.tube(a, b, r1, r2, sides, this.tubeColor(a, b, main), { segs: this.segsFor(a, b), flatX });
  }
}

interface WheelOpts {
  radius: number;
  rimColor: string;
  rear: boolean;
  tireLevel: number;
  brakeLevel: number;
  accent: THREE.Color;
}

function buildWheel(opts: WheelOpts, mats: BikeMaterials, geos: THREE.BufferGeometry[]): { group: THREE.Group; tris: number } {
  const set = new PartSet();
  const wr = opts.radius;
  const knobH = 0.007 + opts.tireLevel * 0.003;
  const knobW = 0.017 + opts.tireLevel * 0.003;
  const tyreOuter = wr - knobH;
  const origin = v3();

  // Tyre carcass: ~58 mm wide, ~55 mm tall rounded section.
  set.matte.revolve(
    [
      [tyreOuter, -0.013],
      [tyreOuter, 0.013],
      [tyreOuter - 0.017, 0.029],
      [tyreOuter - 0.043, 0.027],
      [tyreOuter - 0.055, 0.015],
      [tyreOuter - 0.055, -0.015],
      [tyreOuter - 0.043, -0.027],
      [tyreOuter - 0.017, -0.029],
    ],
    36,
    RUBBER,
    origin
  );

  // Knobs: a centre row plus staggered shoulder blocks.
  const knobCount = 30;
  const knobCol = '#111214';
  for (let i = 0; i < knobCount; i++) {
    const ang = (i / knobCount) * Math.PI * 2;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const rC = wr - knobH * 0.5 - 0.0015;
    set.matte.box(0, c * rC, s * rC, knobW * 1.5, knobH + 0.004, 0.02, knobCol, ang, 0, 0);
    const side = i % 2 === 0 ? 1 : -1;
    const ang2 = ang + Math.PI / knobCount;
    const rS = wr - knobH - 0.0085;
    set.matte.box(
      side * 0.0235,
      Math.cos(ang2) * rS,
      Math.sin(ang2) * rS,
      knobW * 0.8,
      knobH + 0.006,
      0.024,
      knobCol,
      ang2,
      0,
      0
    );
  }

  // Box-section rim.
  const rimOuter = tyreOuter - 0.047;
  const rimInner = rimOuter - 0.024;
  set.metal.revolve(
    [
      [rimOuter, -0.0165],
      [rimOuter, 0.0165],
      [rimInner, 0.011],
      [rimInner, -0.011],
    ],
    36,
    opts.rimColor,
    origin
  );

  // Hub shell + flanges.
  const hubHalf = opts.rear ? 0.062 : 0.05;
  set.metal.cylX(0, 0, 0, 0.017, hubHalf * 2, 12, DARK);
  set.metal.cylX(0.03, 0, 0, 0.028, 0.006, 14, DARK);
  set.metal.cylX(-0.03, 0, 0, 0.028, 0.006, 14, DARK);

  // Spokes (laced tangentially).
  const spokes = 24;
  for (let i = 0; i < spokes; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const aRim = (i / spokes) * Math.PI * 2;
    const aHub = aRim + side * 0.42;
    set.metal.tube(
      v3(side * 0.03, Math.cos(aHub) * 0.026, Math.sin(aHub) * 0.026),
      v3(side * 0.004, Math.cos(aRim) * (rimInner + 0.003), Math.sin(aRim) * (rimInner + 0.003)),
      0.0026,
      0.0026,
      4,
      STEEL,
      { caps: false }
    );
  }

  // Disc rotor on the rider's left (+X).
  const rotorR = 0.082 + opts.brakeLevel * 0.01;
  const rotorX = hubHalf - 0.002;
  set.metal.revolve(
    [
      [rotorR, -0.0012],
      [rotorR, 0.0012],
      [rotorR - 0.02, 0.0012],
      [rotorR - 0.02, -0.0012],
    ],
    24,
    SILVER,
    v3(rotorX, 0, 0)
  );
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const rMid = (rotorR - 0.02 + 0.022) / 2;
    set.metal.box(
      rotorX,
      Math.cos(ang) * rMid,
      Math.sin(ang) * rMid,
      0.0024,
      rotorR - 0.04,
      0.011,
      STEEL,
      ang + 0.25,
      0,
      0
    );
  }

  if (opts.rear) {
    // Cassette on the drive side (-X): big dinner-plate cog + stepped cone.
    set.metal.cylX(-0.043, 0, 0, 0.094, 0.004, 12, STEEL);
    set.metal.revolve(
      [
        [0.078, 0.0],
        [0.03, -0.024],
        [0.014, -0.024],
        [0.014, 0.0],
      ],
      12,
      '#8d949d',
      v3(-0.046, 0, 0)
    );
  }

  const group = new THREE.Group();
  set.attach(group, mats, geos);
  return { group, tris: set.triangles };
}

export function buildBike(
  spec: BikeSpec,
  upgrades: BikeUpgrades,
  livery: LiveryConfig,
  mats: BikeMaterials
): BikeRig {
  const geos: THREE.BufferGeometry[] = [];
  let tris = 0;

  const paint = new Paint(livery);
  const accent = paint.accent;
  const lvFork = lvl(upgrades?.fork);
  const lvShock = lvl(upgrades?.shock);
  const lvTires = lvl(upgrades?.tires);
  const lvBrakes = lvl(upgrades?.brakes);

  const wr = clamp(spec.wheelRadius, 0.25, 0.42);
  const half = clamp(spec.wheelbase, 0.9, 1.5) / 2;
  const fs = !!spec.fullSuspension;
  const dc = !!spec.dualCrown;
  const travelF = clamp(spec.forkTravel || 0.12, 0.06, 0.24);
  const travelR = fs ? clamp(spec.shockTravel || 0.12, 0.05, 0.24) * 0.62 : 0; // visual axle travel (keeps the tyre off the saddle)

  // ---------------------------------------------------------------------------
  // Geometry skeleton (side view, chassis space: +Z forward, +Y up, origin on the ground)
  // ---------------------------------------------------------------------------
  const headAngle = THREE.MathUtils.degToRad(dc ? 63.5 : fs ? 65 : 66.5);
  const rake = Math.PI / 2 - headAngle;
  const u = v3(0, Math.sin(headAngle), -Math.cos(headAngle)); // steering axis (up/back)
  const n = v3(0, Math.cos(headAngle), Math.sin(headAngle)); // perpendicular, forward
  const forkOffset = 0.046;
  const a2c = wr + travelF + 0.052;
  const frontAxle = v3(0, wr, half);
  const rearAxle = v3(0, wr, -half);
  const crown = frontAxle.clone().addScaledVector(n, -forkOffset).addScaledVector(u, a2c);
  const headLen = dc ? 0.1 : 0.112;
  const headBot = crown.clone().addScaledVector(u, 0.01);
  const headTop = crown.clone().addScaledVector(u, headLen);

  const bbDrop = fs ? 0.028 : 0.046;
  const csLen = fs ? 0.442 : 0.428;
  const bb = v3(0, wr - bbDrop, -half + Math.sqrt(csLen * csLen - bbDrop * bbDrop));
  const seatAngle = THREE.MathUtils.degToRad(fs ? 75 : 73);
  const seatDir = v3(0, Math.sin(seatAngle), -Math.cos(seatAngle));
  const stLen = fs ? 0.4 : 0.41;
  const seatTop = bb.clone().addScaledVector(seatDir, stLen);
  const ttSeat = bb.clone().addScaledVector(seatDir, stLen * 0.83);
  const ttHead = headTop.clone().addScaledVector(u, -0.03).addScaledVector(n, -0.012);
  const dtHead = headBot.clone().addScaledVector(u, 0.03).addScaledVector(n, -0.014);
  const dtBB = bb.clone().add(v3(0, 0.03, 0.036));

  const chassis = new THREE.Group();

  // ---------------------------------------------------------------------------
  // Front triangle
  // ---------------------------------------------------------------------------
  const frame = new PartSet();
  paint.tube(frame.paint, headBot, headTop, 0.032, 0.031, 12, false);
  frame.metal.tube(headBot.clone().addScaledVector(u, -0.01), headBot, 0.034, 0.034, 12, DARK);
  frame.metal.tube(headTop, headTop.clone().addScaledVector(u, 0.008), 0.033, 0.03, 12, DARK);
  // Head badge
  {
    const c = headBot.clone().lerp(headTop, 0.5).addScaledVector(n, 0.0315);
    frame.paint.box(c.x, c.y, c.z, 0.03, 0.05, 0.006, paint.decal, -rake, 0, 0);
  }
  paint.tube(frame.paint, dtBB, dtHead, 0.035, 0.033, 12, true, 0.86);
  paint.tube(frame.paint, ttSeat, ttHead, 0.022, 0.027, 12, true, 0.92);
  paint.tube(frame.paint, bb, seatTop, 0.023, 0.021, 12, false);
  // Seat-tube brace (low-standover kink)
  {
    const onTT = ttSeat.clone().lerp(ttHead, 0.2);
    paint.tube(frame.paint, onTT, seatTop.clone().addScaledVector(seatDir, -0.022), 0.015, 0.015, 10, false);
  }
  // Head-tube gusset
  paint.tube(
    frame.paint,
    dtHead.clone().lerp(dtBB, 0.2).add(v3(0, 0.03, -0.012)),
    ttHead.clone().lerp(ttSeat, 0.14).add(v3(0, -0.012, 0)),
    0.013,
    0.013,
    8,
    false
  );
  frame.paint.cylX(bb.x, bb.y, bb.z, 0.037, 0.09, 12, paint.primary);
  // Down-tube guard near the BB
  {
    const dtDir = dtHead.clone().sub(dtBB).normalize();
    const dtAng = Math.atan2(dtDir.y, dtDir.z);
    const c = dtBB.clone().addScaledVector(dtDir, 0.13).add(v3(0, -Math.cos(dtAng) * 0.03, Math.sin(dtAng) * 0.03));
    frame.matte.box(c.x, c.y, c.z, 0.05, 0.016, 0.2, DARKER, -dtAng, 0, 0);
    // Down-tube wordmark: a row of abstract decal blocks on both sides
    for (let i = 0; i < 5; i++) {
      const t = 0.4 + i * 0.062;
      const p = dtBB.clone().lerp(dtHead, t);
      const w = i === 2 ? 0.02 : 0.034;
      for (const side of [-1, 1]) {
        frame.paint.box(side * 0.0305, p.y, p.z, 0.003, 0.024, w, paint.decal, -dtAng, 0, 0);
      }
    }
  }
  // Seat collar, dropper post (dropped), saddle
  frame.metal.tube(
    seatTop.clone().addScaledVector(seatDir, -0.012),
    seatTop.clone().addScaledVector(seatDir, 0.008),
    0.0255,
    0.0255,
    8,
    accent
  );
  frame.metal.tube(seatTop, seatTop.clone().addScaledVector(seatDir, 0.052), 0.0155, 0.0155, 6, DARKER);
  const saddleClamp = seatTop.clone().addScaledVector(seatDir, 0.062);
  frame.metal.box(saddleClamp.x, saddleClamp.y, saddleClamp.z, 0.03, 0.02, 0.05, DARK);
  const saddleC = saddleClamp.clone().add(v3(0, 0.012, -0.012));
  {
    const tilt = 0.05;
    const sec: Array<[number, number, number, number]> = [
      // z, halfWidth, yBottom, yTop
      [-0.128, 0.05, 0.004, 0.022],
      [-0.09, 0.07, -0.006, 0.026],
      [-0.02, 0.064, -0.008, 0.022],
      [0.06, 0.03, -0.004, 0.018],
      [0.13, 0.02, 0.0, 0.014],
    ];
    const rings = sec.map(([z, hw, y0, y1]) =>
      ringXY(z, hw, y0, y1, 0.28).map((p) => p.applyAxisAngle(v3(1, 0, 0), tilt).add(saddleC))
    );
    frame.matte.loft(rings, '#1d1e22', true, true);
    for (const side of [-1, 1]) {
      frame.metal.tube(
        saddleC.clone().add(v3(side * 0.022, -0.004, -0.07)),
        saddleC.clone().add(v3(side * 0.018, -0.006, 0.07)),
        0.0035,
        0.0035,
        3,
        STEEL
      );
    }
  }
  const saddleTop = saddleC.clone().add(v3(0, 0.024, 0));

  // ---------------------------------------------------------------------------
  // Rear triangle / swingarm
  // ---------------------------------------------------------------------------
  const swingPivot = fs ? bb.clone().add(v3(0, 0.1, -0.022)) : bb.clone();
  const swingarm = new THREE.Group();
  swingarm.position.copy(swingPivot);
  const arm = new PartSet();
  const A = rearAxle.clone().sub(swingPivot); // axle in swingarm space
  const armU = v3(0, 0.2, -0.066); // upper swingarm node (full suspension)
  const armEye = v3(0, 0.205, -0.02); // shock yoke eye (full suspension)
  if (fs) {
    for (const side of [-1, 1]) {
      const pivotPt = v3(side * 0.05, 0, 0);
      const mid = v3(side * 0.068, A.y * 0.42, A.z * 0.42);
      const axle = v3(side * 0.078, A.y, A.z);
      const upper = v3(side * 0.047, armU.y, armU.z);
      paint.tube(arm.paint, pivotPt, mid, 0.0175, 0.016, 6, false);
      paint.tube(arm.paint, mid, axle, 0.016, 0.013, 6, false);
      paint.tube(arm.paint, axle, upper, 0.012, 0.0135, 6, false);
      paint.tube(arm.paint, upper, pivotPt, 0.014, 0.016, 6, false);
      arm.paint.tube(upper, v3(side * 0.024, armEye.y, armEye.z), 0.011, 0.01, 4, paint.primary);
      arm.paint.box(axle.x, axle.y, axle.z, 0.012, 0.046, 0.05, paint.primary);
    }
    arm.metal.cylX(0, 0, 0, 0.0155, 0.128, 6, accent);
    arm.metal.cylX(armEye.x, armEye.y, armEye.z, 0.009, 0.066, 6, DARK);
    arm.metal.cylX(0, armU.y, armU.z, 0.008, 0.108, 6, DARK);
  } else {
    const ssTop = ttSeat.clone().sub(swingPivot).add(v3(0, 0.012, -0.004));
    for (const side of [-1, 1]) {
      const csFront = v3(side * 0.04, 0.002, -0.03);
      const mid = v3(side * 0.064, A.y * 0.4, A.z * 0.4);
      const axle = v3(side * 0.074, A.y, A.z);
      paint.tube(arm.paint, csFront, mid, 0.016, 0.015, 6, false);
      paint.tube(arm.paint, mid, axle, 0.015, 0.012, 6, false);
      paint.tube(arm.paint, axle, v3(side * 0.03, ssTop.y, ssTop.z), 0.0105, 0.012, 6, false);
      arm.paint.box(axle.x, axle.y, axle.z, 0.012, 0.046, 0.05, paint.primary);
    }
    // Bridges
    arm.paint.cylX(0, A.y * 0.3 + 0.004, A.z * 0.3 - 0.02, 0.011, 0.1, 5, paint.primary);
    const br = v3(0, ssTop.y, ssTop.z).lerp(v3(0, A.y, A.z), 0.24);
    arm.paint.cylX(br.x, br.y, br.z, 0.009, 0.075, 5, paint.primary);
  }
  arm.metal.cylX(A.x, A.y, A.z, 0.0085, 0.172, 6, DARK);
  // Rear caliper (left) and derailleur (right)
  arm.metal.box(0.058, A.y + 0.062, A.z + 0.058, 0.024, 0.05, 0.036, lvBrakes >= 3 ? accent : DARK, -0.6, 0, 0);
  arm.metal.box(-0.09, A.y - 0.046, A.z + 0.004, 0.02, 0.05, 0.05, DARK, 0.3, 0, 0);
  const pulleyHi = v3(-0.066, A.y - 0.086, A.z + 0.018);
  const pulleyLo = v3(-0.066, A.y - 0.168, A.z + 0.05);
  arm.metal.tube(v3(-0.079, pulleyHi.y, pulleyHi.z), v3(-0.079, pulleyLo.y, pulleyLo.z), 0.012, 0.012, 4, DARK, {
    flatX: 0.3,
  });
  arm.metal.cylX(pulleyHi.x, pulleyHi.y, pulleyHi.z, 0.02, 0.008, 8, accent);
  arm.metal.cylX(pulleyLo.x, pulleyLo.y, pulleyLo.z, 0.022, 0.008, 8, accent);
  // Static chain wrap through the cage
  arm.metal.tube(v3(-0.066, pulleyLo.y - 0.018, pulleyLo.z - 0.012), v3(-0.066, pulleyHi.y, pulleyHi.z - 0.02), 0.005, 0.005, 4, CHAIN, {
    flatX: 0.6,
  });
  arm.attach(swingarm, mats, geos);
  tris += arm.triangles;

  const rearWheelBuilt = buildWheel(
    { radius: wr, rimColor: livery.rimColor, rear: true, tireLevel: lvTires, brakeLevel: lvBrakes, accent },
    mats,
    geos
  );
  const rearWheel = rearWheelBuilt.group;
  tris += rearWheelBuilt.tris;
  rearWheel.position.copy(A);
  swingarm.add(rearWheel);
  chassis.add(swingarm);

  // ---------------------------------------------------------------------------
  // Rear shock (full suspension only)
  // ---------------------------------------------------------------------------
  let shockBody: THREE.Group | null = null;
  let shockShaft: THREE.Group | null = null;
  let shockCoil: THREE.Mesh | null = null;
  const shockArmEye = swingPivot.clone().add(armEye);
  const shockFrameEye = v3();
  let shockRestLen = 0.22;
  let shockBodyLen = 0.12;
  let coilRestLen = 0.1;
  if (fs) {
    // Find the down-tube mount that gives a ~225 mm eye-to-eye shock.
    const dtDir = dtHead.clone().sub(dtBB).normalize();
    const dtNormal = v3(0, dtDir.z, -dtDir.y); // up/back, perpendicular to the down tube
    let best = 1e9;
    for (let t = 0.12; t <= 0.8; t += 0.01) {
      const p = dtBB.clone().lerp(dtHead, t).addScaledVector(dtNormal, 0.052);
      const d = Math.abs(p.distanceTo(shockArmEye) - 0.225);
      if (d < best && p.z > shockArmEye.z + 0.08) {
        best = d;
        shockFrameEye.copy(p);
      }
    }
    if (best > 1e8) shockFrameEye.copy(dtBB.clone().lerp(dtHead, 0.4).addScaledVector(dtNormal, 0.052));
    shockRestLen = shockFrameEye.distanceTo(shockArmEye);
    shockBodyLen = shockRestLen * 0.52;
    // Mount tabs on the down tube
    for (const side of [-1, 1]) {
      const foot = shockFrameEye.clone().addScaledVector(dtNormal, -0.03);
      frame.paint.box(side * 0.02, (foot.y + shockFrameEye.y) / 2, (foot.z + shockFrameEye.z) / 2, 0.007, 0.05, 0.034, paint.primary, Math.atan2(dtDir.y, dtDir.z) * -1, 0, 0);
    }
    frame.metal.cylX(shockFrameEye.x, shockFrameEye.y, shockFrameEye.z, 0.008, 0.056, 6, DARK);

    // Body: anchored at the frame eye, local +Y points at the swingarm eye.
    shockBody = new THREE.Group();
    const body = new PartSet();
    const canR = lvShock === 3 ? 0.016 : 0.024;
    body.metal.tube(v3(0, 0.012, 0), v3(0, shockBodyLen, 0), canR, canR, 8, lvShock === 1 ? '#2b2e34' : DARKER);
    body.metal.tube(v3(0, shockBodyLen - 0.012, 0), v3(0, shockBodyLen, 0), canR + 0.004, canR + 0.004, 8, lvShock === 1 ? STEEL : accent);
    body.metal.cylX(0, 0, 0, 0.013, 0.03, 6, DARK);
    if (lvShock >= 2) {
      // Piggyback reservoir
      body.metal.tube(v3(0, 0.0, -0.036), v3(0, shockBodyLen * 0.82, -0.036), 0.014, 0.014, 6, DARKER);
      body.metal.tube(v3(0, shockBodyLen * 0.82, -0.036), v3(0, shockBodyLen * 0.82 + 0.01, -0.036), 0.012, 0.012, 6, accent);
      body.metal.box(0, 0.012, -0.02, 0.024, 0.02, 0.03, DARKER);
    }
    if (lvShock === 3) {
      body.metal.tube(v3(0, shockBodyLen * 0.3, 0), v3(0, shockBodyLen * 0.3 + 0.008, 0), 0.03, 0.03, 8, DARK);
    }
    body.attach(shockBody, mats, geos);
    tris += body.triangles;
    chassis.add(shockBody);

    // Shaft: anchored at the swingarm eye, local +Y points at the frame eye.
    shockShaft = new THREE.Group();
    const shaft = new PartSet();
    const shaftCol = lvShock === 1 ? SILVER : lvShock === 2 ? '#c79a3a' : SILVER;
    shaft.metal.tube(v3(0, 0.008, 0), v3(0, shockRestLen * 0.62, 0), lvShock === 3 ? 0.007 : 0.011, lvShock === 3 ? 0.007 : 0.011, 6, shaftCol);
    shaft.metal.cylX(0, 0, 0, 0.012, 0.03, 6, DARK);
    if (lvShock === 3) {
      shaft.metal.tube(v3(0, 0.014, 0), v3(0, 0.022, 0), 0.03, 0.03, 8, DARK);
    }
    shaft.attach(shockShaft, mats, geos);
    tris += shaft.triangles;
    chassis.add(shockShaft);

    if (lvShock === 3) {
      // Coil spring: stacked rings, stretched between the two collars every frame.
      const coil = new GeoBuilder();
      coilRestLen = shockRestLen - shockBodyLen * 0.7 - 0.022;
      const turns = 6;
      for (let i = 0; i < turns; i++) {
        const y = ((i + 0.5) / turns) * coilRestLen;
        const h = (coilRestLen / turns) * 0.3;
        coil.revolve(
          [
            [0.03, -h],
            [0.03, h],
            [0.021, h],
            [0.021, -h],
          ],
          7,
          accent,
          v3(0, y, 0),
          'y'
        );
      }
      const coilGeo = coil.build();
      geos.push(coilGeo);
      tris += coil.triangles;
      shockCoil = new THREE.Mesh(coilGeo, mats.metal);
      shockCoil.castShadow = true;
      shockShaft.add(shockCoil);
      shockCoil.position.y = 0.022;
    }
  }

  frame.attach(chassis, mats, geos);
  tris += frame.triangles;

  // ---------------------------------------------------------------------------
  // Cranks, chainring, pedals, chain
  // ---------------------------------------------------------------------------
  const crankLen = 0.165;
  const pedalX = 0.138;
  const crank = new THREE.Group();
  crank.position.copy(bb);
  {
    const set = new PartSet();
    set.metal.cylX(0, 0, 0, 0.012, 0.165, 6, DARK);
    // Right (drive side, -X) arm points +Z at angle 0, left arm opposite.
    set.metal.box(-0.079, 0, crankLen / 2, 0.015, 0.03, crankLen + 0.034, DARK);
    set.metal.box(0.079, 0, -crankLen / 2, 0.015, 0.03, crankLen + 0.034, DARK);
    set.metal.cylX(-0.079, 0, 0, 0.022, 0.018, 6, DARK);
    set.metal.cylX(0.079, 0, 0, 0.022, 0.018, 6, DARK);
    set.metal.cylX(-0.092, 0, crankLen, 0.007, 0.03, 5, STEEL);
    set.metal.cylX(0.092, 0, -crankLen, 0.007, 0.03, 5, STEEL);
    // Chainring + spider
    set.metal.revolve(
      [
        [0.071, -0.0025],
        [0.071, 0.0025],
        [0.055, 0.0025],
        [0.055, -0.0025],
      ],
      12,
      DARKER,
      v3(-0.056, 0, 0)
    );
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      set.metal.box(-0.058, Math.cos(ang) * 0.036, Math.sin(ang) * 0.036, 0.005, 0.05, 0.014, accent, ang, 0, 0);
    }
    set.attach(crank, mats, geos);
    tris += set.triangles;
  }
  chassis.add(crank);

  const makePedal = (side: number): THREE.Group => {
    const g = new THREE.Group();
    const set = new PartSet();
    set.metal.box(0, 0, 0, 0.1, 0.016, 0.105, accent);
    set.metal.box(0, 0, 0, 0.104, 0.008, 0.04, DARK);
    for (const px of [-0.04, 0.04]) {
      for (const pz of [-0.042, 0.042]) {
        set.metal.box(px, 0.0105, pz, 0.008, 0.005, 0.008, STEEL);
      }
    }
    set.metal.cylX(-side * 0.052, 0, 0, 0.007, 0.02, 5, STEEL);
    set.attach(g, mats, geos);
    tris += set.triangles;
    return g;
  };
  const pedalL = makePedal(1);
  const pedalR = makePedal(-1);
  chassis.add(pedalL, pedalR);

  const chainGeo = new THREE.BoxGeometry(0.007, 1, 0.011);
  chainGeo.translate(0, 0.5, 0);
  {
    const colAttr = new Float32Array(chainGeo.getAttribute('position').count * 3);
    const cc = new THREE.Color(CHAIN);
    for (let i = 0; i < colAttr.length; i += 3) {
      colAttr[i] = cc.r;
      colAttr[i + 1] = cc.g;
      colAttr[i + 2] = cc.b;
    }
    chainGeo.setAttribute('color', new THREE.BufferAttribute(colAttr, 3));
  }
  geos.push(chainGeo);
  const chainTop = new THREE.Mesh(chainGeo, mats.metal);
  const chainBottom = new THREE.Mesh(chainGeo, mats.metal);
  chassis.add(chainTop, chainBottom);
  tris += 24;

  // ---------------------------------------------------------------------------
  // Steering assembly: crown(s), stanchions, stem, bar, levers
  // ---------------------------------------------------------------------------
  const steerTilt = new THREE.Group();
  steerTilt.position.copy(crown);
  steerTilt.rotation.x = -rake;
  const steerSpin = new THREE.Group();
  steerTilt.add(steerSpin);
  chassis.add(steerTilt);

  const sx = dc ? 0.078 : 0.066;
  const rst = dc ? 0.0205 : 0.0185;
  const stanchionCol = lvFork === 1 ? '#aab1ba' : lvFork === 2 ? '#22252a' : '#b98a2e';
  const upper = new PartSet();
  upper.metal.box(0, -0.016, 0.012, sx * 2 + 0.056, 0.036, 0.058, DARK);
  const stTop = dc ? headLen + 0.03 : -0.016;
  for (const side of [-1, 1]) {
    upper.metal.tube(v3(side * sx, stTop, 0.014), v3(side * sx, -(travelF + 0.15), 0.014), rst, rst, 12, stanchionCol);
  }
  const clampPt = v3();
  if (dc) {
    upper.metal.box(0, headLen + 0.018, 0.012, sx * 2 + 0.054, 0.028, 0.062, DARK);
    for (const side of [-1, 1]) {
      upper.metal.tube(v3(side * sx, headLen + 0.03, 0.014), v3(side * sx, headLen + 0.042, 0.014), rst + 0.003, rst, 8, side > 0 ? accent : STEEL);
    }
    upper.metal.box(0, headLen + 0.044, 0.026, 0.06, 0.03, 0.066, DARK);
    upper.metal.box(0, headLen + 0.052, 0.058, 0.07, 0.04, 0.014, DARKER);
    upper.metal.tube(v3(0, headLen + 0.03, 0), v3(0, headLen + 0.038, 0), 0.016, 0.014, 6, accent);
    clampPt.set(0, headLen + 0.052, 0.044);
  } else {
    upper.metal.tube(v3(0, headLen + 0.006, 0), v3(0, headLen + 0.024, 0), 0.02, 0.02, 8, DARKER);
    upper.metal.box(0, headLen + 0.044, 0.0, 0.042, 0.042, 0.046, DARK);
    upper.metal.box(0, headLen + 0.046, 0.03, 0.038, 0.034, 0.05, DARK);
    upper.metal.box(0, headLen + 0.046, 0.058, 0.05, 0.042, 0.012, DARKER);
    upper.metal.tube(v3(0, headLen + 0.065, 0), v3(0, headLen + 0.071, 0), 0.016, 0.014, 6, accent);
    clampPt.set(0, headLen + 0.046, 0.048);
  }
  upper.attach(steerSpin, mats, geos);
  tris += upper.triangles;

  // Handlebar lives in a world-aligned frame at the stem clamp.
  const barGroup = new THREE.Group();
  barGroup.position.copy(clampPt);
  barGroup.rotation.x = rake;
  steerSpin.add(barGroup);
  const bar = new PartSet();
  const rise = dc ? 0.024 : 0.034;
  const gripLocal: THREE.Vector3[] = [];
  const leverL = new THREE.Group();
  const leverR = new THREE.Group();
  bar.metal.tube(v3(-0.046, 0, 0), v3(0.046, 0, 0), 0.0165, 0.0165, 12, DARK);
  for (const side of [-1, 1]) {
    const p1 = v3(side * 0.045, 0, 0);
    const p2 = v3(side * 0.118, rise * 0.82, -0.008);
    const p3 = v3(side * 0.39, rise + 0.012, -0.046);
    const d = p3.clone().sub(p2).normalize();
    bar.metal.tube(p1, p2, 0.015, 0.012, 12, DARK);
    bar.metal.tube(p2, p3.clone().addScaledVector(d, -0.128), 0.012, 0.0115, 12, DARK);
    const gIn = p3.clone().addScaledVector(d, -0.132);
    bar.matte.tube(gIn, p3, 0.0172, 0.0172, 12, '#15161a');
    bar.metal.tube(gIn.clone().addScaledVector(d, -0.008), gIn, 0.0195, 0.0195, 12, accent);
    bar.metal.tube(p3, p3.clone().addScaledVector(d, 0.006), 0.019, 0.016, 12, DARK);
    gripLocal.push(p3.clone().addScaledVector(d, -0.064));
    // Brake perch + master cylinder
    const perch = p3.clone().addScaledVector(d, -0.172);
    bar.metal.box(perch.x, perch.y - 0.002, perch.z + 0.012, 0.018, 0.026, 0.036, DARK);
    bar.metal.tube(
      perch.clone().add(v3(0, -0.006, 0.026)),
      perch.clone().add(v3(-side * 0.055, -0.004, 0.03)),
      0.009,
      0.008,
      5,
      lvBrakes >= 3 ? accent : DARKER
    );
    // Lever blade (animated): pivots at the perch, tip sits in front of the grip.
    const lever = side > 0 ? leverL : leverR;
    lever.position.copy(perch).add(v3(0, -0.01, 0.03));
    const lb = new PartSet();
    lb.metal.tube(v3(0, 0, 0), v3(side * 0.03, -0.004, 0.018), 0.0055, 0.005, 4, STEEL);
    lb.metal.tube(v3(side * 0.03, -0.004, 0.018), v3(side * 0.105, -0.012, 0.016), 0.005, 0.0042, 4, STEEL);
    lb.attach(lever, mats, geos);
    tris += lb.triangles;
    barGroup.add(lever);
    // Shifter (right) / dropper remote (left)
    bar.metal.box(perch.x - side * 0.03, perch.y - 0.022, perch.z + 0.004, 0.03, 0.014, 0.03, DARKER);
  }
  bar.attach(barGroup, mats, geos);
  tris += bar.triangles;

  // ---------------------------------------------------------------------------
  // Fork lowers + front wheel
  // ---------------------------------------------------------------------------
  const forkLower = new THREE.Group();
  steerSpin.add(forkLower);
  const lower = new PartSet();
  const yLt = -(travelF + 0.056);
  const forkCol = livery.forkColor;
  for (const side of [-1, 1]) {
    lower.metal.tube(v3(side * sx, yLt, 0.014), v3(side * sx, yLt + 0.014, 0.014), 0.0285, 0.026, 12, DARKER);
    lower.paint.tube(v3(side * sx, yLt, 0.014), v3(side * sx, -a2c + 0.05, 0.02), 0.0272, 0.0245, 12, forkCol);
    lower.paint.tube(v3(side * sx, -a2c + 0.05, 0.02), v3(side * sx, -a2c - 0.022, forkOffset - 0.002), 0.0245, 0.019, 12, forkCol);
    lower.paint.box(side * sx, -a2c, forkOffset, 0.03, 0.044, 0.046, forkCol);
    // Arch leg
    lower.paint.tube(v3(side * sx, yLt - 0.045, 0.034), v3(side * 0.04, yLt + 0.03, 0.058), 0.014, 0.013, 10, forkCol);
    // Decal
    lower.paint.box(side * (sx + 0.0262), yLt - 0.11, 0.016, 0.003, 0.085, 0.022, paint.decal);
  }
  lower.paint.box(0, yLt + 0.031, 0.058, 0.094, 0.024, 0.024, forkCol);
  lower.metal.cylX(0, -a2c, forkOffset, 0.009, sx * 2 + 0.04, 6, DARK);
  lower.metal.box(sx - 0.02, -a2c + 0.07, forkOffset - 0.062, 0.024, 0.052, 0.036, lvBrakes >= 3 ? accent : DARK, 0.7, 0, 0);
  lower.attach(forkLower, mats, geos);
  tris += lower.triangles;

  const frontWheelBuilt = buildWheel(
    { radius: wr, rimColor: livery.rimColor, rear: false, tireLevel: lvTires, brakeLevel: lvBrakes, accent },
    mats,
    geos
  );
  const frontWheel = frontWheelBuilt.group;
  tris += frontWheelBuilt.tris;
  frontWheel.position.set(0, -a2c, forkOffset);
  forkLower.add(frontWheel);

  // Grip centres in chassis space at zero steer.
  const toChassis = (pBar: THREE.Vector3): THREE.Vector3 =>
    pBar
      .clone()
      .applyAxisAngle(v3(1, 0, 0), rake)
      .add(clampPt)
      .applyAxisAngle(v3(1, 0, 0), -rake)
      .add(crown);
  const gripR = toChassis(gripLocal[0]);
  const gripL = toChassis(gripLocal[1]);

  return {
    chassis,
    swingarm,
    rearWheel,
    frontWheel,
    crank,
    pedalL,
    pedalR,
    steerTilt,
    steerSpin,
    forkLower,
    leverL,
    leverR,
    shockBody,
    shockShaft,
    shockCoil,
    chainTop,
    chainBottom,
    geos,
    triangles: tris,
    bb,
    rearAxle,
    frontAxle,
    crown,
    steerAxis: u,
    headAngle,
    swingPivot,
    swingArmLen: Math.abs(A.z),
    travelFront: travelF,
    travelRear: travelR,
    crankLen,
    pedalX,
    gripL,
    gripR,
    saddleTop,
    saddleRearZ: saddleC.z - 0.13,
    saddleNoseZ: saddleC.z + 0.13,
    shockFrameEye,
    shockArmEye,
    shockRestLen,
    shockBodyLen,
    coilRestLen,
    chainRingTop: bb.clone().add(v3(-0.056, 0.069, 0)),
    chainRingBottom: bb.clone().add(v3(-0.056, -0.069, 0)),
    chainCogTop: rearAxle.clone().add(v3(-0.058, 0.06, 0.0)),
    chainPulley: swingPivot.clone().add(v3(-0.066, pulleyLo.y - 0.02, pulleyLo.z)),
    comHeight: wr + 0.45,
  };
}
