import * as THREE from 'three';
import { BuildCtx, CHAIN, DARK, DARKER, PartSet, STEEL, finish } from './bikeKit';
import { Geom } from './bikeGeom';
import { Paint } from './bikePaint';
import { N, capX, sidePlate } from './bikeFrame';
import { buildCaliper, hose } from './bikeFork';
import { ColorArg, GeoBuilder, PipeNode, SEC_BOX, hullOutline, secOct, v3 } from './geo';

export const CRANK_LEN = 0.165;
export const PEDAL_X = 0.138;
export const PEDAL_HALF_X = 0.049;
export const PEDAL_HALF_Z = 0.054;
/** Height of the pin tips above the pedal centre: the plane a shoe sole sits on. */
export const PEDAL_TOP_Y = 0.009;

const CHAIN_LIGHT = '#737982';
/** Chain section: the drive side is -X, which is the section's -side. */
const CHAIN_SEC: Array<[number, number]> = [
  [-1, -1],
  [1, 0],
  [-1, 1],
];

/** Tangent points of the belt line over (side = 1) or under (-1) two circles in the bike plane. */
function tangent(c1: THREE.Vector3, r1: number, c2: THREE.Vector3, r2: number, side: number): [THREE.Vector3, THREE.Vector3] {
  const dv = c2.clone().sub(c1);
  dv.x = 0;
  const L = dv.length();
  dv.multiplyScalar(1 / L);
  // "Up" side perpendicular for a run heading backward (-Z): rotate so that side = 1 is above.
  const p = v3(0, -dv.z, dv.y).multiplyScalar(dv.z < 0 ? side : -side);
  const cg = Math.max(-1, Math.min(1, (r1 - r2) / L));
  const nrm = dv.clone().multiplyScalar(cg).addScaledVector(p, Math.sqrt(1 - cg * cg));
  return [c1.clone().addScaledVector(nrm, r1), c2.clone().addScaledVector(nrm, r2)];
}

/** Arc of chain around a sprocket centre from angle a0 to a1 (angles from +Y toward +Z). */
function arcNodes(c: THREE.Vector3, r: number, a0: number, a1: number, steps: number, x: number): PipeNode[] {
  const out: PipeNode[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    out.push(N(v3(x, c.y + Math.cos(a) * r, c.z + Math.sin(a) * r), 0.0036, 0.004));
  }
  return out;
}

function angOf(c: THREE.Vector3, p: THREE.Vector3): number {
  return Math.atan2(p.z - c.z, p.y - c.y);
}

/** Chain pitch: a little coarser than a real half-inch chain, so links read from the garage camera. */
export const CHAIN_PITCH = 0.0159;

/**
 * A run of chain along +Y. Hero: `links` links, one unit long each, every link the same shape (a
 * tall light pin end waisting to a dark plate), so sliding the run by any whole link looks
 * identical: poseRear() moves it by the fraction of a link the cranks have turned. Standard: a
 * plain unit-length strip.
 */
function chainRun(ctx: BuildCtx, links: number): THREE.Mesh {
  const b = new GeoBuilder();
  if (links > 0) {
    const nodes: PipeNode[] = [];
    const cols: ColorArg[] = [];
    for (let i = 0; i < links; i++) {
      nodes.push(N(v3(0, i, 0), 0.0044, 0.0052), N(v3(0, i + 0.5, 0), 0.003, 0.0034));
      cols.push(CHAIN_LIGHT, CHAIN);
    }
    nodes.push(N(v3(0, links, 0), 0.0044, 0.0052));
    // Three-sided: a flat face outward (the side plates) and a ridge toward the frame.
    b.pipe(nodes, CHAIN_SEC, cols, { capStart: false, capEnd: false });
  } else {
    b.pipe([N(v3(0, 0, 0), 0.0036, 0.0042), N(v3(0, 1, 0), 0.0036, 0.0042)], SEC_BOX, CHAIN, { capStart: false, capEnd: false });
  }
  const geo = b.build();
  ctx.geos.push(geo);
  ctx.tris += b.triangles;
  const mesh = new THREE.Mesh(geo, ctx.mats.metal);
  mesh.castShadow = false;
  return mesh;
}

export interface DriveOut {
  crank: THREE.Group;
  pedalL: THREE.Group;
  pedalR: THREE.Group;
  chainTop: THREE.Mesh;
  chainBottom: THREE.Mesh;
  chainRingTop: THREE.Vector3;
  chainRingBottom: THREE.Vector3;
  chainCogTop: THREE.Vector3;
  chainPulley: THREE.Vector3;
  /** Links in each run (0 = plain strip), and the chain's pitch-line radius on the ring. */
  chainLinksTop: number;
  chainLinksBottom: number;
  chainRingR: number;
  /** Derailleur cage: pivots about the guide pulley as the chain grows and shrinks. */
  cage: THREE.Group | null;
  cagePivot: THREE.Vector3;
  /** Change of the lower run's length per radian of cage swing. */
  cageGain: number;
  /** High-pivot idler pulley and how fast it turns relative to the cranks. */
  idler: THREE.Group | null;
  idlerRatio: number;
}

/**
 * Cranks, chainring, pedals, chain, derailleur, chain guide, rear caliper. Static parts go into
 * the frame (`frame`, chassis space) or the swingarm (`arm`, pivot space).
 */
export function buildDrivetrain(ctx: BuildCtx, g: Geom, paint: Paint, chassis: THREE.Group, swingarmGroup: THREE.Group, frame: PartSet, arm: PartSet): DriveOut {
  const d = ctx.d;
  const hero = ctx.hero;
  const cx = g.chainX;
  const ringR = d.chainringR;
  const L = (p: THREE.Vector3): THREE.Vector3 => p.clone().sub(g.pivot);
  const axle = g.rearAxle;
  const dropX = g.hubHalfR + 0.0015;

  // ---- Crankset -------------------------------------------------------------------------------------
  const crank = new THREE.Group();
  crank.position.copy(g.bb);
  {
    const set = new PartSet();
    set.metal.rod(v3(-0.07, 0, 0), v3(0.07, 0, 0), 0.0125, hero ? 8 : 6, DARK, false);
    for (const s of [-1, 1]) {
      // Right (drive, -X) arm points +Z at angle 0, left arm opposite.
      const z = -s;
      const armCol = DARK;
      set.metal.pipe(
        hero
          ? [N(v3(s * 0.069, 0, -z * 0.012), 0.0068, 0.019), N(v3(s * 0.072, 0, z * 0.03), 0.0065, 0.0165), N(v3(s * 0.08, 0, z * (CRANK_LEN - 0.012)), 0.006, 0.0125), N(v3(s * 0.081, 0, z * (CRANK_LEN + 0.013)), 0.006, 0.0105)]
          : [N(v3(s * 0.07, 0, -z * 0.012), 0.0068, 0.018), N(v3(s * 0.081, 0, z * (CRANK_LEN + 0.013)), 0.006, 0.011)],
        hero ? secOct(0.5) : SEC_BOX,
        armCol
      );
      capX(set.metal, v3(), s * 0.062, s * 0.0795, 0.0205, hero ? 10 : 6, DARK);
      if (hero) {
        capX(set.metal, v3(), s * 0.0795, s * 0.0825, 0.0105, 6, STEEL);
        // Pedal washer
        capX(set.metal, v3(0, 0, z * CRANK_LEN), s * 0.0865, s * 0.0895, 0.0085, 6, STEEL);
      }
    }
    // Chainring: toothed ring on a four-arm spider.
    const teeth = hero ? Math.round((Math.PI * 2 * ringR) / CHAIN_PITCH) : 0;
    const rIn = ringR - 0.016;
    const xa = cx - 0.002;
    const xb = cx + 0.002;
    const ringCol = DARKER;
    if (hero) {
      const pitch = (Math.PI * 2) / teeth;
      const pt = (a: number, r: number, x: number): THREE.Vector3 => v3(x, Math.cos(a) * r, Math.sin(a) * r);
      const rRoot = ringR - 0.0028;
      const rTip = ringR + 0.0034;
      for (let i = 0; i < teeth; i++) {
        const a0 = i * pitch;
        const a1 = a0 + pitch;
        for (const x of [xa, xb]) {
          const ref = v3(x === xa ? 1 : -1, 0, 0).multiplyScalar(0.3).add(v3(cx, 0, 0));
          set.metal.quad(pt(a0, rIn, x), pt(a1, rIn, x), pt(a1, rRoot, x), pt(a0, rRoot, x), ringCol, ref);
          set.metal.tri(pt(a0 + pitch * 0.15, rRoot, x), pt(a0 + pitch * 0.5, rTip, x), pt(a0 + pitch * 0.85, rRoot, x), STEEL, ref);
        }
        set.metal.quad(pt(a0, rIn, xa), pt(a1, rIn, xa), pt(a1, rIn, xb), pt(a0, rIn, xb), ringCol, v3(cx, Math.cos(a0 + pitch / 2) * ringR, Math.sin(a0 + pitch / 2) * ringR));
      }
    } else {
      set.metal.lathe(
        [
          [rIn, xb],
          [ringR + 0.002, xb],
          [ringR + 0.002, xa],
          [rIn, xa],
        ],
        12,
        ringCol,
        v3(),
        'x',
        { closed: true }
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const o: Array<[number, number]> = [
        [-0.0115, 0.012],
        [0.0115, 0.012],
        [0.006, rIn + 0.003],
        [-0.006, rIn + 0.003],
      ];
      // Arm outline rotated into place (u = tangential, v = radial).
      const uAx = v3(0, -s, c);
      const vAx = v3(0, c, s);
      set.metal.plate(o, v3(0, 0, 0), uAx, vAx, -(cx + 0.0035), -(cx - 0.0035), ctx.accent);
    }
    finish(ctx, set, crank);
  }
  chassis.add(crank);

  // ---- Flat pedals ------------------------------------------------------------------------------------
  const makePedal = (side: number): THREE.Group => {
    const grp = new THREE.Group();
    const set = new PartSet();
    const hx = PEDAL_HALF_X;
    const hz = PEDAL_HALF_Z;
    const body = ctx.accent;
    if (!hero) {
      // Standard model: a plain platform.
      set.metal.box(0, 0, 0, hx * 2, 0.013, hz * 2, body);
      set.metal.rod(v3(-side * hx, 0, 0), v3(-side * (hx + 0.009), 0, 0), 0.0058, 4, STEEL);
      finish(ctx, set, grp);
      return grp;
    }
    // A frame with windows: leading and trailing bars, two rails, the axle housing through the middle.
    const bar = 0.0135;
    for (const z of [-1, 1]) {
      set.metal.pipe([N(v3(-hx, 0, z * (hz - bar / 2)), 0.0068, bar / 2), N(v3(hx, 0, z * (hz - bar / 2)), 0.0068, bar / 2)], secOct(0.6), body, { hint: v3(0, 1, 0) });
    }
    for (const x of [-1, 1]) {
      const w = x * side > 0 ? 0.0045 : 0.006;
      const xc = x * (hx - w);
      set.metal.box(xc, 0, 0, w * 2, 0.0115, (hz - bar) * 2, body);
    }
    set.metal.pipe([N(v3(-hx, 0, 0), 0.0085, 0.0085), N(v3(hx, 0, 0), 0.0072, 0.0072)].map((n2) => (side > 0 ? n2 : N(v3(-n2.p.x, 0, 0), n2.w, n2.h))), secOct(0.5), DARK, { hint: v3(0, 1, 0) });
    set.metal.rod(v3(-side * hx, 0, 0), v3(-side * (hx + 0.009), 0, 0), 0.0058, hero ? 6 : 4, STEEL);
    // Pins: little steel spikes, both faces.
    const pins: Array<[number, number]> = hero
      ? [
          [-0.036, 0.047],
          [-0.012, 0.047],
          [0.012, 0.047],
          [0.036, 0.047],
          [-0.036, -0.047],
          [-0.012, -0.047],
          [0.012, -0.047],
          [0.036, -0.047],
          [-0.043, 0.018],
          [0.043, 0.018],
          [-0.043, -0.018],
          [0.043, -0.018],
        ]
      : [];
    for (const [px, pz] of pins) {
      for (const f of [-1, 1]) {
        const base = f * 0.0062;
        const tip = v3(px, f * PEDAL_TOP_Y, pz);
        const r = 0.0026;
        const a = v3(px - r, base, pz - r);
        const b = v3(px + r, base, pz - r);
        const c = v3(px, base, pz + r);
        const ref = v3(px, 0, pz);
        set.metal.tri(a, b, tip, STEEL, ref);
        set.metal.tri(b, c, tip, STEEL, ref);
        set.metal.tri(c, a, tip, STEEL, ref);
      }
    }
    finish(ctx, set, grp);
    return grp;
  };
  const pedalL = makePedal(1);
  const pedalR = makePedal(-1);
  chassis.add(pedalL, pedalR);

  // ---- Chain line ---------------------------------------------------------------------------------------
  const rr = ringR + 0.0015; // chain pitch line on the ring
  const cogRR = g.cogR + 0.0015;
  const single = d.gears === 'single';
  const hp = g.layout === 'highpivot';
  const cogC = axle;
  // Derailleur pulleys (chassis space at rest).
  const guideC = axle.clone().add(v3(0, -(g.cogR + 0.027), 0.016));
  const tensC = axle.clone().add(d.gears === 'dh' ? v3(0, -(g.cogR + 0.086), 0.046) : v3(0, -(g.cogR + 0.108), 0.052));
  const pulR = 0.0185;
  const idlerC = hp ? g.pivot.clone().add(v3(0, 0.014, 0.004)) : null;
  const idlerR = 0.0295;
  let idler: THREE.Group | null = null;
  let cage: THREE.Group | null = null;
  let cageGain = 0;

  let chainRingTop: THREE.Vector3;
  let chainCogTop: THREE.Vector3;
  if (idlerC) {
    // Ring -> idler is fixed to the frame; idler -> cog moves with the swingarm.
    const [r1, i1] = tangent(g.bb, rr, idlerC, idlerR, 1);
    const [i2, c2] = tangent(idlerC, idlerR, cogC, cogRR, 1);
    frame.metal.pipe([N(r1.setX(cx), 0.0036, 0.004), N(i1.setX(cx), 0.0036, 0.004)], SEC_BOX, CHAIN, { capStart: false, capEnd: false });
    frame.metal.pipe(arcNodes(idlerC, idlerR, angOf(idlerC, i1), angOf(idlerC, i2), 3, cx), SEC_BOX, CHAIN, { capStart: false, capEnd: false });
    // The idler turns with the chain: a toothed ring on five spokes, in its own group. On the
    // standard model it is part of the frame and does not turn (one draw call fewer per rider).
    if (hero) {
      idler = new THREE.Group();
      idler.position.copy(idlerC);
    }
    {
      const set = hero ? new PartSet() : frame;
      const o = hero ? v3() : idlerC;
      const segs = hero ? 14 : 8;
      set.metal.lathe(
        [
          [idlerR - 0.0105, cx + 0.003],
          [idlerR - 0.003, cx + 0.003],
          [idlerR - 0.003, cx - 0.003],
          [idlerR - 0.0105, cx - 0.003],
        ],
        segs,
        ctx.accent,
        o,
        'x',
        { closed: true, radius: hero ? (seg, r) => (r > idlerR - 0.005 && seg % 2 === 0 ? r + 0.0035 : r) : undefined }
      );
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const rm = (idlerR - 0.0105 + 0.007) / 2;
        set.metal.box(cx, o.y + Math.cos(a) * rm, o.z + Math.sin(a) * rm, 0.0045, idlerR - 0.016, 0.006, ctx.accent, a, 0, 0);
      }
      set.metal.rod(v3(cx - 0.0045, o.y, o.z), v3(cx + 0.0045, o.y, o.z), 0.0085, hero ? 8 : 6, DARK);
      if (idler) {
        finish(ctx, set, idler);
        chassis.add(idler);
      }
    }
    capX(frame.metal, idlerC, cx - 0.0045, cx - 0.0085, 0.006, 6, STEEL);
    capX(frame.metal, idlerC, cx + 0.0045, -0.03, 0.009, 6, DARK);
    chainRingTop = i2.setX(cx);
    chainCogTop = c2.setX(cx);
    // Chain around the front of the ring, from the bottom run up to where it leaves for the idler.
    const [rb] = single ? tangent(g.bb, rr, cogC, cogRR, -1) : tangent(g.bb, rr, tensC, pulR, -1);
    let a0 = angOf(g.bb, rb);
    const a1 = angOf(g.bb, r1);
    if (a0 < a1) a0 += Math.PI * 2;
    frame.metal.pipe(arcNodes(g.bb, rr, a1, a0, hero ? 10 : 5, cx), SEC_BOX, CHAIN, { capStart: false, capEnd: false });
  } else {
    const [r1, c2] = tangent(g.bb, rr, cogC, cogRR, 1);
    chainRingTop = r1.setX(cx);
    chainCogTop = c2.setX(cx);
    const [rb] = single ? tangent(g.bb, rr, cogC, cogRR, -1) : tangent(g.bb, rr, tensC, pulR, -1);
    let a0 = angOf(g.bb, rb);
    const a1 = angOf(g.bb, r1);
    if (a0 < a1) a0 += Math.PI * 2;
    frame.metal.pipe(arcNodes(g.bb, rr, a1, a0, hero ? 10 : 5, cx), SEC_BOX, CHAIN, { capStart: false, capEnd: false });
  }
  let chainRingBottom: THREE.Vector3;
  let chainPulley: THREE.Vector3;
  if (single) {
    const [rb, cb] = tangent(g.bb, rr, cogC, cogRR, -1);
    chainRingBottom = rb.setX(cx);
    chainPulley = cb.setX(cx);
    // Chain around the back of the cog.
    const a0 = angOf(cogC, chainCogTop);
    let a1 = angOf(cogC, cb);
    if (a1 > a0) a1 -= Math.PI * 2;
    arm.metal.pipe(
      arcNodes(L(cogC), cogRR, a0, a1, hero ? 6 : 4, cx),
      SEC_BOX,
      CHAIN,
      { capStart: false, capEnd: false }
    );
  } else {
    const [rb, tb] = tangent(g.bb, rr, tensC, pulR, -1);
    chainRingBottom = rb.setX(cx);
    chainPulley = tb.setX(cx);
    // Around the back of the tension pulley, up across the front of the guide pulley, onto the cog
    // from below, and round the back of the cog to the top run: the derailleur's S.
    const gC = L(guideC);
    const tC = L(tensC);
    const cC = L(cogC);
    // Angles run from straight up (0) toward the front (+): down is +-PI, the back is -PI/2.
    let aT0 = angOf(tensC, tb);
    if (aT0 > 0) aT0 -= Math.PI * 2;
    // The cage and what it carries are modelled about the guide pulley, where the cage pivots.
    // On the standard model the cage is part of the swingarm and does not swing.
    if (hero) {
      cage = new THREE.Group();
      cage.position.copy(gC);
    }
    const cg = hero ? new PartSet() : arm;
    const o = hero ? v3() : gC;
    const tRel = hero ? tC.clone().sub(gC) : tC;
    const lower: PipeNode[] = [];
    lower.push(...arcNodes(tRel, pulR, aT0, -Math.PI * 0.12, hero ? 4 : 2, cx));
    lower.push(...arcNodes(o, pulR, Math.PI * 0.66, Math.PI * 0.04, hero ? 3 : 1, cx));
    cg.metal.pipe(lower, SEC_BOX, CHAIN, { capStart: false, capEnd: false });
    const aC1 = angOf(cogC, chainCogTop) + Math.PI * 2;
    const wrap: PipeNode[] = [N(v3(cx, gC.y + Math.cos(Math.PI * 0.04) * pulR, gC.z + Math.sin(Math.PI * 0.04) * pulR), 0.0036, 0.004)];
    wrap.push(...arcNodes(cC, cogRR, Math.PI * 0.9, aC1, hero ? 7 : 4, cx));
    arm.metal.pipe(wrap, SEC_BOX, CHAIN, { capStart: false, capEnd: false });
    // How much the lower run shortens per radian the cage swings forward (see poseRear).
    {
      const run = rb.clone().sub(tb).setX(0).normalize();
      const rel = tb.clone().sub(guideC).setX(0);
      cageGain = hero ? -(run.y * -rel.z + run.z * rel.y) : 0;
    }

    // ---- Derailleur ---------------------------------------------------------------------------------
    const hangerPt = L(axle).add(v3(-(dropX + 0.012), -0.03, -0.006));
    const knuckle = v3(cx - 0.02, gC.y + 0.016, gC.z + 0.014);
    arm.metal.rod(v3(hangerPt.x - 0.012, hangerPt.y, hangerPt.z), v3(hangerPt.x + 0.008, hangerPt.y, hangerPt.z), 0.013, hero ? 8 : 6, DARK);
    arm.metal.pipe(hero ? [N(hangerPt, 0.008, 0.013), N(hangerPt.clone().lerp(knuckle, 0.55).add(v3(-0.004, 0, 0.004)), 0.009, 0.0125), N(knuckle, 0.0085, 0.012)] : [N(hangerPt, 0.009, 0.013), N(knuckle, 0.009, 0.012)], hero ? secOct(0.55) : SEC_BOX, '#2b2f35');
    capX(arm.metal, knuckle, cx - 0.012, cx - 0.034, 0.0145, hero ? 8 : 6, DARK);
    // Cage: plates either side of the pulleys, the pulleys themselves and their bolts.
    const plate = hullOutline(
      [
        [o.z, o.y, 0.0115],
        [tRel.z, tRel.y, 0.013],
      ],
      hero ? 7 : 4
    );
    sidePlate(cg.metal, plate, v3(), cx - 0.0065, cx - 0.009, DARK);
    if (hero) sidePlate(cg.metal, plate, v3(), cx + 0.0065, cx + 0.009, DARK);
    for (const c of [o, tRel]) {
      cg.metal.lathe(
        [
          [0.005, cx + 0.0028],
          [pulR - 0.003, cx + 0.0028],
          [pulR - 0.003, cx - 0.0028],
          [0.005, cx - 0.0028],
        ],
        hero ? 10 : 6,
        ctx.accent,
        c,
        'x',
        { closed: true, radius: hero ? (seg, r) => (r > 0.01 && seg % 2 === 0 ? r + 0.0022 : r) : undefined }
      );
      if (hero) capX(cg.metal, c, cx - 0.009, cx - 0.0125, 0.0045, 5, STEEL);
    }
    if (cage) {
      finish(ctx, cg, cage);
      swingarmGroup.add(cage);
    }
    if (hero) {
      // Shift cable: out of the chainstay end, a loop into the derailleur.
      const a = L(axle).add(v3(-(dropX - 0.004), 0.012, 0.09));
      arm.metal.box(a.x - 0.002, a.y, a.z + 0.006, 0.006, 0.008, 0.016, DARKER);
      hose(arm.metal, [a, L(axle).add(v3(-(dropX + 0.012), 0.006, 0.02)), L(axle).add(v3(-(dropX + 0.024), -0.028, -0.036)), hangerPt.clone().add(v3(-0.012, -0.022, -0.004)), knuckle.clone().add(v3(-0.018, 0.0, -0.01))], 0.0021, 3, DARKER, 10);
    }
  }

  // One spare link on each run, so the run always reaches both sprockets as it slides.
  const linksTop = hero ? Math.max(6, Math.round(chainRingTop.distanceTo(chainCogTop) / CHAIN_PITCH)) + 1 : 0;
  const linksBottom = hero ? Math.max(6, Math.round(chainRingBottom.distanceTo(chainPulley) / CHAIN_PITCH)) + 1 : 0;
  const chainTop = chainRun(ctx, linksTop);
  const chainBottom = chainRun(ctx, linksBottom);
  chassis.add(chainTop, chainBottom);

  // ---- Chain guide + bash guard (gravity bikes) -------------------------------------------------------
  if (d.chainGuide) {
    const top = g.bb.clone().add(v3(0, rr + 0.004, -0.004));
    // Backplate from the shell up to the guide.
    sidePlate(
      frame.metal,
      hullOutline(
        [
          [g.bb.z, g.bb.y, 0.03],
          [top.z - 0.006, top.y + 0.006, 0.012],
        ],
        hero ? 7 : 4
      ),
      v3(),
      cx + 0.011,
      cx + 0.014,
      DARKER
    );
    // Upper guide: a shoe over the chain.
    frame.metal.pipe([N(v3(cx, top.y + 0.007, top.z - 0.028), 0.0095, 0.011), N(v3(cx, top.y + 0.009, top.z + 0.012), 0.0095, 0.012)], secOct(0.55), DARKER);
    if (hero) frame.metal.box(cx - 0.01, top.y + 0.008, top.z - 0.008, 0.0015, 0.012, 0.03, ctx.accent);
    // Bash guard: a skid crescent bolted outboard of the ring's lower half.
    {
      const steps = hero ? 7 : 4;
      const r0 = 0.03;
      const r1 = ringR + 0.013;
      const outline: Array<[number, number]> = [];
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI * (0.6 + (0.8 * i) / steps);
        outline.push([Math.sin(a) * r1, Math.cos(a) * r1]);
      }
      for (let i = steps; i >= 0; i--) {
        const a = Math.PI * (0.6 + (0.8 * i) / steps);
        outline.push([Math.sin(a) * r0, Math.cos(a) * r0]);
      }
      sidePlate(frame.metal, outline, g.bb, cx - 0.0045, cx - 0.0105, DARKER);
    }
  }

  // ---- Rear brake caliper -----------------------------------------------------------------------------
  {
    const ang = g.fs ? 0.95 : 0.8; // from straight up, toward the front
    const outDir = v3(0, Math.cos(ang), Math.sin(ang));
    const tan = v3(0, Math.sin(ang), -Math.cos(ang));
    const c = L(axle).add(v3(g.rotorXR, 0, 0)).addScaledVector(outDir, g.rotorRR - 0.008);
    buildCaliper(ctx, arm.metal, c, tan, outDir);
    // Mount: an adaptor under the caliper, down to the chainstay.
    const foot = L(axle).add(v3(0, 0.006, 0.05));
    const under = c.clone().addScaledVector(outDir, -0.013);
    sidePlate(
      arm.paint,
      hullOutline(
        [
          [under.z - tan.z * 0.024, under.y - tan.y * 0.024, 0.006],
          [under.z + tan.z * 0.024, under.y + tan.y * 0.024, 0.006],
          [foot.z, foot.y, 0.008],
        ],
        5
      ),
      v3(),
      g.rotorXR + 0.006,
      g.rotorXR + 0.016,
      paint.at(axle)
    );
    if (hero) {
      // Hose: forward along the top of the left stay, past the pivot, into a port on the down tube.
      const dtDir = g.dtHead.clone().sub(g.dtBB).normalize();
      const dtW = d.downTube[0] + (d.tubes === 'hydro' ? 0.004 : 0);
      const port = g.dtBB.clone().addScaledVector(dtDir, 0.085).add(v3(dtW * 0.96, 0.006, 0));
      const dtAng = Math.atan2(dtDir.y, dtDir.z);
      frame.metal.box(port.x + 0.001, port.y, port.z, 0.006, 0.013, 0.024, DARKER, -dtAng, 0, 0);
      const pv = L(g.pivot);
      hose(
        arm.metal,
        [c.clone().add(v3(0.014, 0.012, 0.012)), L(axle).lerp(pv, 0.3).add(v3(0.074, 0.026, 0)), L(axle).lerp(pv, 0.7).add(v3(0.066, 0.026, 0)), pv.clone().add(v3(0.056, 0.022, -0.012)), L(port).add(v3(0.004, 0, 0))],
        0.0025,
        4,
        DARKER,
        12
      );
    }
  }
  return {
    crank,
    pedalL,
    pedalR,
    chainTop,
    chainBottom,
    chainRingTop,
    chainRingBottom,
    chainCogTop,
    chainPulley,
    chainLinksTop: linksTop,
    chainLinksBottom: linksBottom,
    chainRingR: rr,
    cage,
    cagePivot: guideC.clone().setX(0),
    cageGain,
    idler,
    idlerRatio: rr / idlerR,
  };
}
