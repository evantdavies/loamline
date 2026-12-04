import * as THREE from 'three';
import { LiveryPattern } from '../types';
import { GeoBuilder, v3 } from './geo';
import { RiderKit } from './riderKit';
import { FacetFrame, Ring, Sec, decal, domeRings, faces, facetAt, facetFrame, plate, ringY, ringZ, sample, secRings, skin } from './riderGeo';

/**
 * The rider's body and kit, one builder per rigid segment.
 *
 * Every segment is built in the frame Rider poses it in: origin on the joint nearest the body,
 * +Y running along the bone. Segments end in rounded caps centred on their joints and the caps on
 * both sides of a joint share a radius, so a joint is a ball in a socket at every bend angle:
 * no gap can open and the only thing that shows is a crease.
 *
 * `hero` adds the things worth seeing from half a metre (marks, plates, vents, tabs). The
 * standard build keeps every silhouette and colour block and drops those.
 */
export interface PartCtx {
  kit: RiderKit;
  hero: boolean;
  /** The bike's livery pattern: the jersey graphic echoes it. */
  pattern?: LiveryPattern;
}

/** Stable pseudo-random 0..1 for facet (i, k): the same jersey every time it is built. */
function facetHash(i: number, k: number): number {
  const s = Math.sin(i * 127.1 + k * 311.7 + 4.2) * 43758.5453;
  return s - Math.floor(s);
}

/** Skeleton lengths the meshes are built to (must match BODY in Rider.ts). */
export const LEN = {
  thigh: 0.44,
  shin: 0.43,
  upperArm: 0.3,
  forearm: 0.26,
  torso: 0.5,
  neck: 0.08,
  ankleHeight: 0.086,
};

const UP = new THREE.Vector3(0, 1, 0);
const PEAK_UP = new THREE.Vector3(0, 1, -0.1);
const PEAK_DOWN = new THREE.Vector3(0, -1, 0.1);
const PEAK_RIGHT = new THREE.Vector3(1, 0, 0);
const PEAK_LEFT = new THREE.Vector3(-1, 0, 0);

/** The team mark: five blocks, the middle one narrow (the same motif as the frame's down tube). */
function wordmark(b: GeoBuilder, f: FacetFrame, width: number, height: number, color: THREE.Color, alongFacet = false): void {
  const units = [1, 1, 0.5, 1, 1];
  const gap = alongFacet ? 0.5 : 0.32;
  const total = units.reduce((s, u) => s + u, 0) + gap * (units.length - 1);
  const unit = width / total;
  const dir = alongFacet ? f.along : f.across;
  const up = alongFacet ? f.across : f.along;
  let x = -width / 2;
  for (const u of units) {
    const w = u * unit;
    const c = f.p.clone().addScaledVector(dir, x + w / 2);
    plate(b, c.addScaledVector(f.n, 0.0004), f.n, up, alongFacet ? height : w, alongFacet ? w : height, 0.0034, color);
    x += w + gap * unit;
  }
}

// =====================================================================================
// Pelvis: the seat and waist of the trousers
// =====================================================================================
export function buildPelvis(c: PartCtx): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const n = hero ? 12 : 8;
  // [y, halfWidth, front, back]: the waist tucks in under the jersey, the seat fills out behind.
  const secs: Sec[] = [
    [0.09, 0.128, 0.086, 0.062],
    [0.04, 0.15, 0.1, 0.088],
    [-0.03, 0.166, 0.1, 0.116],
    [-0.085, 0.146, 0.078, 0.106],
    [-0.118, 0.082, 0.042, 0.066],
  ];
  skin(
    b,
    secRings(secs, n, 2.4),
    (i, k) => {
      // Seat panel across the back.
      if (i === 1 && faces(k, n, 270, 62)) return kit.trouserPanel;
      return kit.trouser;
    },
    { capStart: kit.trouser, capEnd: kit.trouser }
  );
  return b;
}

// =====================================================================================
// Torso: the jersey
// =====================================================================================
export function buildTorso(c: PartCtx): GeoBuilder {
  const { kit, hero, pattern } = c;
  const b = new GeoBuilder();
  const n = hero ? 12 : 8;
  const p = 2.5;
  // [y, halfWidth, front, back, frontTilt, backTilt]
  const rows: number[][] = [
    [-0.046, 0.175, 0.116, 0.132, 0, -0.028],
    [0.02, 0.169, 0.112, 0.122, 0, -0.012],
    [0.12, 0.156, 0.104, 0.098, 0, 0],
    [0.235, 0.166, 0.11, 0.108, 0, 0],
    [0.325, 0.181, 0.121, 0.121, -0.03, -0.012],
    [0.372, 0.187, 0.121, 0.126, -0.03, -0.012],
    [0.432, 0.192, 0.113, 0.125, 0, 0],
    [0.497, 0.188, 0.09, 0.108, 0, 0],
    [0.534, 0.132, 0.078, 0.1, 0, 0],
    [0.562, 0.086, 0.072, 0.08, 0, 0.004],
    [0.582, 0.076, 0.068, 0.072, 0.004, 0.006],
    [0.593, 0.074, 0.067, 0.071, 0.004, 0.006],
  ];
  const rings = rows.map(([y, hw, zf, zb, tf, tb]) => ringY(y, hw, zf, zb, n, { p, tf, tb }));
  const side = (k: number): boolean => faces(k, n, 0, 20) || faces(k, n, 180, 20);
  skin(
    b,
    rings,
    (i, k) => {
      if (i === 10) return kit.mark; // collar trim
      if (i <= 5 && side(k)) return kit.panel;
      // The graphic follows the frame's paint scheme.
      if (pattern === 'racing') {
        // A stripe down the middle of chest and back instead of a band across them.
        if (i >= 1 && i <= 7 && (faces(k, n, 90, 8) || faces(k, n, 270, 8))) return kit.mark;
      } else {
        if (i === 4) return kit.mark; // chest band, dipping to a shallow V
        if (pattern === 'stripes' && i === 2 && !side(k)) return kit.panel; // a second, wider hoop
        if ((pattern === 'splatter' || pattern === 'camo') && i >= 1 && i <= 3) {
          const h = facetHash(i, k);
          if (pattern === 'splatter') {
            if (!hero && h < 0.16) return kit.mark; // (the hero build flicks real spots on instead)
          } else if (h < 0.3) return kit.panel;
          else if (h > 0.78) return kit.jerseyShade;
        }
      }
      if (i === 0) return kit.jerseyShade;
      return kit.jersey;
    },
    { capStart: kit.cuff, capEnd: kit.neck }
  );
  if (hero) {
    // Team mark across the back, and a small one on the left chest.
    const onStripe = pattern === 'racing';
    wordmark(b, facetFrame(rings[3], rings[4], facetAt(n, 270), 0.52), onStripe ? 0.07 : 0.092, 0.03, onStripe ? kit.jersey : kit.mark);
    wordmark(b, facetFrame(rings[3], rings[4], facetAt(n, 60), 0.6), 0.04, 0.013, kit.mark);
    if (pattern === 'splatter') {
      // Paint spots flicked across the lower jersey, as on the frame.
      for (let i = 1; i <= 3; i++) {
        for (let k = 0; k < n; k++) {
          if (side(k)) continue;
          for (let j = 0; j < 2; j++) {
            const h = facetHash(i * 3 + j, k);
            if (h > 0.55) continue;
            const size = 0.01 + 0.014 * facetHash(k + j, i + 7);
            const f = facetFrame(rings[i], rings[i + 1], k, 0.18 + 0.64 * facetHash(i + j * 5, k + 3), -0.6 + 1.2 * facetHash(k * 2 + j, i));
            decal(b, f, size, size * (0.7 + 0.6 * h), h < 0.12 ? kit.panel : kit.mark, 0.0012);
          }
        }
      }
    }
    // Hem tabs at the hips.
    for (const deg of [0, 180]) decal(b, facetFrame(rings[0], rings[1], facetAt(n, deg), 0.45), 0.03, 0.022, kit.accent);
    // Shoulder seams: piping from the collar out to the point of each shoulder.
    for (const deg of [0, 180]) {
      const k = facetAt(n, deg);
      decal(b, facetFrame(rings[7], rings[8], k, 0.5), 0.008, 0.062, kit.mark, 0.0014);
      decal(b, facetFrame(rings[8], rings[9], k, 0.5), 0.008, 0.04, kit.mark, 0.0014);
    }
  }
  return b;
}

// =====================================================================================
// Neck: dark base layer between collar and helmet
// =====================================================================================
export function buildNeck(c: PartCtx): GeoBuilder {
  const b = new GeoBuilder();
  const n = c.hero ? 8 : 6;
  skin(b, secRings([[-0.035, 0.061, 0.062, 0.058], [0.135, 0.054, 0.056, 0.055]], n), c.kit.neck, {
    capStart: c.kit.neck,
    capEnd: c.kit.neck,
  });
  return b;
}

// =====================================================================================
// Arms
// =====================================================================================
export function buildUpperArm(c: PartCtx): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const n = hero ? 8 : 6;
  const secs: Sec[] = [
    [0.012, 0.0555, 0.0545, 0.056],
    [0.098, 0.053, 0.052, 0.052],
    [0.132, 0.0508, 0.0495, 0.05],
    [0.21, 0.045, 0.045, 0.045],
    [LEN.upperArm, 0.042, 0.042, 0.042],
  ];
  const rings = [...domeRings(secs[0], n, -0.05, 2).reverse(), ...secRings(secs, n)];
  skin(b, rings, (i) => (i === 3 ? kit.mark : kit.jersey), { capStart: kit.jersey, capEnd: kit.jersey });
  return b;
}

/** Forearm, sleeve cuff and glove cuff. Local +Z is the back-of-hand side, +X the rider's right. */
export function buildForearm(c: PartCtx, side: number): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const n = hero ? 8 : 6;
  // An edge, not a facet, runs along the top of the arm: from the rider's eyes the sleeve then
  // shows two planes meeting on a ridge instead of one flat slab.
  const ph = hero ? 0.5 : 0;
  const p = 2.2;
  const ring = (s: Sec, tf = 0, tb = 0): Ring => ringY(s[0], s[1], s[2], s[3], n, { p, phase: ph, tf, tb });
  const elbow: Sec = [0.0, 0.0425, 0.0425, 0.0425];
  const wrist: Sec = [LEN.forearm + 0.002, 0.034, 0.0256, 0.0266];
  const rings: Ring[] = [
    ...domeRings(elbow, n, -0.042, 2, 2, ph).reverse(),
    ring(elbow),
    ring([0.05, 0.044, 0.0415, 0.0435]),
    // The sleeve's colour break slants across the arm: nearer the elbow on top.
    ring([0.136, 0.0402, 0.0345, 0.0365], -0.026, 0.02),
    ring([0.184, 0.0365, 0.03, 0.032]),
    // sleeve cuff
    ring([0.186, 0.0382, 0.0316, 0.0336]),
    ring([0.206, 0.0372, 0.0305, 0.0325]),
    // glove cuff
    ring([0.208, 0.036, 0.0294, 0.0308]),
    ring(wrist),
    ...domeRings(wrist, n, 0.02, 1, p, ph),
  ];
  skin(
    b,
    rings,
    (i, k) => {
      if (i >= 8) return kit.glove;
      if (i === 7) return kit.cuff;
      if (i === 6) return kit.mark;
      if (i === 5) return kit.cuff;
      if (i === 4) return kit.panel;
      // Under-sleeve panel on the palm side.
      if (i >= 2 && faces(k, n, 270, hero ? 50 : 35, ph)) return kit.panel;
      return kit.jersey;
    },
    { capStart: kit.jersey, capEnd: kit.glove }
  );
  if (hero) {
    // Sleeve print on the outer top plane of the forearm, where the rider sees it.
    const outerTop = facetAt(n, side > 0 ? 112 : 68, ph);
    wordmark(b, facetFrame(rings[3], rings[4], outerTop, 0.5), 0.05, 0.015, kit.mark, true);
    // Piping along the ridge of the sleeve.
    const ridge = facetFrame(rings[4], rings[5], outerTop, 0.5, side > 0 ? -0.84 : 0.84);
    decal(b, ridge, 0.005, 0.034, kit.markOnDark, 0.0012);
    // Glove closure: tab across the inside of the wrist, pull loop on top.
    decal(b, facetFrame(rings[8], rings[9], facetAt(n, 270, ph), 0.45), 0.026, 0.026, kit.knuckle, 0.003);
    decal(b, facetFrame(rings[8], rings[9], outerTop, 0.42), 0.016, 0.018, kit.gloveBack, 0.0026);
  }
  return b;
}

// =====================================================================================
// Legs. Local +Z is the front (knee side); the outside of the leg is local X = -side.
// =====================================================================================
export function buildThigh(c: PartCtx, side: number): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const n = hero ? 10 : 8;
  const secs: Sec[] = [
    [0.0, 0.088, 0.092, 0.09],
    [0.09, 0.087, 0.096, 0.086, 0.004],
    [0.21, 0.078, 0.088, 0.074, 0.004],
    [0.32, 0.067, 0.072, 0.064, 0.002],
    [0.4, 0.0605, 0.0625, 0.0585],
    [LEN.thigh, 0.058, 0.0585, 0.057],
  ];
  const rings = [
    ...domeRings(secs[0], n, -0.086, 2).reverse(),
    ...secRings(secs, n),
    ...domeRings(secs[secs.length - 1], n, 0.04, 1),
  ];
  const outer = side > 0 ? 180 : 0;
  skin(
    b,
    rings,
    (i, k) => {
      // Stretch panel over the front of the knee.
      if (i >= 5 && faces(k, n, 90, 60)) return kit.knee;
      if (i >= 7) return kit.knee;
      // Side panel from hip to knee.
      if (i >= 2 && i <= 5 && faces(k, n, outer, 20)) return kit.trouserPanel;
      return kit.trouser;
    },
    { capStart: kit.trouser, capEnd: kit.knee }
  );
  if (hero) {
    // Thigh vent: a zip with an accent pull, high on the front of the leg.
    const front = facetFrame(rings[3], rings[4], facetAt(n, side > 0 ? 126 : 54), 0.4);
    decal(b, front, 0.006, 0.07, kit.knee, 0.0012);
    decal(b, { ...front, p: front.p.clone().addScaledVector(front.along, 0.04) }, 0.011, 0.014, kit.markOnDark, 0.002);
    // Piping down the side panel.
    const k = facetAt(n, outer);
    decal(b, facetFrame(rings[3], rings[4], k, 0.5), 0.011, 0.094, kit.markOnDark);
    decal(b, facetFrame(rings[4], rings[5], k, 0.3), 0.011, 0.04, kit.markOnDark);
  }
  return b;
}

export function buildShin(c: PartCtx, side: number): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const n = hero ? 10 : 8;
  const secs: Sec[] = [
    [0.0, 0.058, 0.06, 0.057],
    [0.08, 0.056, 0.053, 0.066],
    [0.17, 0.055, 0.047, 0.071],
    [0.28, 0.046, 0.042, 0.055],
    [0.364, 0.04, 0.038, 0.044],
    [0.398, 0.0375, 0.036, 0.0405],
    // sock
    [0.399, 0.0315, 0.031, 0.034],
    [LEN.shin + 0.006, 0.03, 0.03, 0.033],
  ];
  const rings = [...domeRings(secs[0], n, -0.056, 2).reverse(), ...secRings(secs, n)];
  const outer = side > 0 ? 180 : 0;
  skin(
    b,
    rings,
    (i, k) => {
      if (i <= 1) return kit.knee;
      if (i >= 7) return kit.sock;
      if (i === 6) return kit.cuff;
      if (i === 2 && faces(k, n, 90, 60)) return kit.knee;
      if (i <= 4 && faces(k, n, outer, 20)) return kit.trouserPanel;
      return kit.trouser;
    },
    { capStart: kit.knee, capEnd: kit.sock }
  );
  // Knee pad under the stretch panel: a shaped cup over the front of the joint, reaching a little
  // way up the thigh so it stays over the point of the knee at every bend.
  {
    const m = hero ? 8 : 6;
    const cup: Ring[] = [
      ringZ(0.024, 0.057, 0.088, 0.07, m, { y: -0.004, p: 2.6 }),
      ringZ(0.06, 0.052, 0.078, 0.062, m, { y: -0.004, p: 2.6 }),
      ringZ(0.076, 0.039, 0.056, 0.044, m, { y: -0.006, p: 2.4 }),
      ringZ(0.083, 0.018, 0.026, 0.02, m, { y: -0.008 }),
    ];
    skin(b, cup, kit.knee, { capEnd: kit.knee });
    if (hero) {
      // Pad ribs across the cup.
      plate(b, v3(0, -0.006, 0.0832), v3(0, 0, 1), UP, 0.05, 0.0065, 0.0036, kit.trouserPanel);
      plate(b, v3(0, 0.03, 0.0792), v3(0, 0.25, 1).normalize(), UP, 0.044, 0.0065, 0.0036, kit.trouserPanel);
    }
  }
  if (hero) {
    // Accent tab on the outside of the trouser cuff.
    decal(b, facetFrame(rings[6], rings[7], facetAt(n, outer), 0.5), 0.022, 0.022, kit.markOnDark);
  }
  return b;
}

// =====================================================================================
// Flat-pedal shoe. Origin on the ankle, +Z toes, +Y up, sole on y = -ankleHeight.
// =====================================================================================
function shoeRing(z: number, hwBottom: number, hwTop: number, y0: number, y1: number, x = 0): Ring {
  const h = y1 - y0;
  return [
    new THREE.Vector3(x - hwBottom * 0.82, y0, z),
    new THREE.Vector3(x + hwBottom * 0.82, y0, z),
    new THREE.Vector3(x + hwBottom, y0 + h * 0.28, z),
    new THREE.Vector3(x + hwTop, y0 + h * 0.8, z),
    new THREE.Vector3(x + hwTop * 0.55, y1, z),
    new THREE.Vector3(x - hwTop * 0.55, y1, z),
    new THREE.Vector3(x - hwTop, y0 + h * 0.8, z),
    new THREE.Vector3(x - hwBottom, y0 + h * 0.28, z),
  ];
}

export function buildFoot(c: PartCtx, side: number): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const s0 = -LEN.ankleHeight;
  const sole = 0.013;
  const mid = 0.012;
  // Outline of the shoe from heel to toe: [z, halfWidth, lateral offset]. The big-toe edge runs
  // straighter than the outside edge, so the two shoes are a pair, not copies.
  const out: number[][] = [
    [-0.084, 0.026, 0],
    [-0.066, 0.036, 0],
    [-0.02, 0.039, 0],
    [0.05, 0.044, 0.001],
    [0.112, 0.051, 0.002],
    [0.165, 0.047, 0.0045],
    [0.192, 0.036, 0.008],
    [0.203, 0.02, 0.01],
  ];
  const xo = (row: number[]): number => -side * row[2];
  // Outsole: flat under the pedal, rising slightly at the toe.
  const rise = (z: number): number => (z > 0.15 ? (z - 0.15) * 0.22 : 0);
  skin(
    b,
    out.map((r) => shoeRing(r[0], r[1], r[1] * 1.0, s0 + rise(r[0]), s0 + sole + rise(r[0]), xo(r))),
    kit.sole,
    { capStart: kit.sole, capEnd: kit.sole }
  );
  // Midsole stripe.
  skin(
    b,
    out.map((r) => shoeRing(r[0], r[1] * 0.985, r[1] * 0.97, s0 + sole + rise(r[0]), s0 + sole + mid + rise(r[0]), xo(r))),
    kit.midsole,
    { capStart: kit.midsole, capEnd: kit.midsole }
  );
  // Upper: [z, halfWidth bottom, halfWidth top, top height above the sole plane]
  const u0 = s0 + sole + mid;
  const up: number[][] = [
    [-0.08, 0.025, 0.02, 0.062, 0],
    [-0.062, 0.034, 0.029, 0.074, 0],
    [-0.02, 0.037, 0.031, 0.08, 0],
    [0.03, 0.041, 0.032, 0.082, 0.0005],
    [0.066, 0.045, 0.031, 0.062, 0.001],
    [0.112, 0.0485, 0.035, 0.041, 0.002],
    [0.162, 0.0445, 0.034, 0.03, 0.0045],
    [0.19, 0.034, 0.025, 0.024, 0.008],
    [0.2, 0.019, 0.013, 0.018, 0.01],
  ];
  skin(
    b,
    up.map((r) => shoeRing(r[0], r[1], r[2], u0 + rise(r[0]) - 0.001, s0 + sole + r[3] + rise(r[0]), -side * r[4])),
    (i, k) => {
      if (i >= 6) return kit.shoeToe; // toe bumper
      if (i === 0) return kit.shoeToe; // heel counter
      if (i <= 2 && (k === 3 || k === 4 || k === 5)) return kit.cuff; // padded collar
      return kit.shoe;
    },
    { capStart: kit.shoeToe, capEnd: kit.shoeToe }
  );
  // Ankle: sock-covered ball inside the collar, so the joint stays closed as the foot pitches.
  {
    const n = hero ? 8 : 6;
    const sec: Sec = [0, 0.0335, 0.034, 0.036, -0.002];
    skin(b, [...domeRings(sec, n, 0.034, 2).reverse(), ...secRings([sec, [-0.03, 0.03, 0.03, 0.032, -0.002]], n)], kit.sock, {
      capStart: kit.sock,
    });
  }
  if (hero) {
    // Lace flap, heel loop, and tread blocks under the sole.
    plate(b, v3(-side * 0.001, s0 + sole + 0.066, 0.064), v3(0, 1, 0.42).normalize(), v3(0, -0.42, 1), 0.05, 0.062, 0.006, kit.shoeTrim, 0.92);
    plate(b, v3(0, s0 + sole + 0.066, -0.084), v3(0, 0.1, -1).normalize(), UP, 0.016, 0.03, 0.005, kit.shoeTrim);
    for (const s of [-1, 1]) {
      plate(b, v3(s * 0.042 - side * 0.001, s0 + sole + 0.04, 0.02), v3(s, 0.25, 0).normalize(), v3(0, 0.2, 1), 0.07, 0.007, 0.003, kit.shoeTrim);
    }
    for (const z of [-0.05, 0.0, 0.19]) {
      plate(b, v3(-side * (z > 0.1 ? 0.006 : 0), s0 + rise(z) - 0.001, z), v3(0, -1, 0), v3(0, 0, 1), 0.05, 0.03, 0.004, kit.shoeToe);
    }
  }
  return b;
}

// =====================================================================================
// Head: full-face helmet, peak, goggles and strap. Origin at the centre of the head,
// +Z out of the face, eyes at about (0, 0.012, 0.1).
// =====================================================================================
/** Shell sections, chin to crown: [y, halfWidth, front, back, rearRaise, eyeport (1 = recessed)] */
const SHELL: number[][] = [
  [-0.129, 0.085, 0.126, 0.09, 0.05, 0],
  [-0.113, 0.1, 0.158, 0.11, 0.042, 0],
  [-0.08, 0.108, 0.169, 0.13, 0.03, 0],
  [-0.051, 0.113, 0.161, 0.14, 0.022, 0],
  [-0.043, 0.114, 0.161, 0.141, 0.02, 1],
  [0.047, 0.117, 0.131, 0.145, 0, 1],
  [0.057, 0.117, 0.132, 0.144, 0, 0],
  [0.098, 0.109, 0.123, 0.13, 0, 0],
  [0.13, 0.083, 0.094, 0.098, 0, 0],
  [0.148, 0.04, 0.046, 0.05, 0, 0],
];
const EYE_Z = 0.108;
const SHELL_P = 2.45;
const GOGGLE_HW = 0.1;
const GOGGLE_Z = 0.119;

function inEyeport(deg: number): boolean {
  return deg > 30 && deg < 150;
}

function shellRing(row: number[], n: number, grow = 0): Ring {
  const [y, hw, zf, zb, tb, eye] = row;
  const pts: Ring = [];
  const e = 2 / SHELL_P;
  for (let k = 0; k < n; k++) {
    const deg = ((k + 0.5) / n) * 360;
    const a = (deg * Math.PI) / 180;
    const cs = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), e);
    const sn = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e);
    const rec = eye > 0 && inEyeport(deg);
    const w = (rec ? hw - 0.007 : hw) + grow;
    const d = (sn > 0 ? (rec ? EYE_Z : zf) : zb) + grow;
    pts.push(new THREE.Vector3(cs * w, y + (sn < 0 ? tb * -sn : 0), sn * d));
  }
  return pts;
}

/** A point on the shell and its outward normal: `deg` 90 = front, 270 = back; y in head space. */
function shellAt(y: number, deg: number, lift = 0): { p: THREE.Vector3; n: THREE.Vector3 } {
  const e = 2 / SHELL_P;
  const at = (yy: number, dd: number): THREE.Vector3 => {
    const a = (dd * Math.PI) / 180;
    const cs = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), e);
    const sn = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e);
    const d = sn > 0 ? sample(SHELL, yy, 2) : sample(SHELL, yy, 3);
    const tb = sample(SHELL, yy, 4);
    return new THREE.Vector3(cs * sample(SHELL, yy, 1), yy + (sn < 0 ? tb * -sn : 0), sn * d);
  };
  const p = at(y, deg);
  const t1 = at(y, deg + 2).sub(at(y, deg - 2));
  const t2 = at(y + 0.004, deg).sub(at(y - 0.004, deg));
  const n = new THREE.Vector3().crossVectors(t2, t1).normalize();
  if (n.dot(v3(p.x, p.y * 0.4, p.z)) < 0) n.multiplyScalar(-1);
  p.addScaledVector(n, lift);
  return { p, n };
}

export interface HeadParts {
  shell: GeoBuilder;
  soft: GeoBuilder;
  lens: GeoBuilder;
}

export function buildHead(c: PartCtx): HeadParts {
  const { kit, hero } = c;
  const shell = new GeoBuilder();
  const soft = new GeoBuilder();
  const lens = new GeoBuilder();
  const n = hero ? 16 : 12;
  const d0 = (k: number): number => ((k + 0.5) / n) * 360;
  const d1 = (k: number): number => (((k + 1.5) / n) * 360) % 360;
  // Facets whose two corners are both inside the eyeport, and the bevels at its edges.
  const facetIn = (k: number): boolean => inEyeport(d0(k)) && inEyeport(d1(k));
  const facetEdge = (k: number): boolean => inEyeport(d0(k)) !== inEyeport(d1(k));
  // The second colour sweeps round the back of the shell, below a pinstripe that rises to the rear.
  const rearBand = (k: number): boolean => faces(k, n, 270, 80);

  // ---- Shell ---------------------------------------------------------------------------
  const rings = SHELL.map((row) => shellRing(row, n));
  skin(
    shell,
    rings,
    (i, k) => {
      if (i === 0) return kit.helmetTrim; // rubber edge
      if (i <= 2) return rearBand(k) ? kit.helmetSecond : kit.helmet;
      if (i === 3) return rearBand(k) ? kit.helmetStripe : kit.helmet; // pinstripe / chin-bar top
      if (i === 4) return facetIn(k) ? kit.liner : facetEdge(k) ? kit.helmetTrim : kit.helmet;
      if (i === 5) return facetIn(k) || facetEdge(k) ? kit.helmetTrim : kit.helmet; // brow edge
      return kit.helmet;
    },
    { capStart: kit.liner, capEnd: kit.helmet }
  );

  // ---- Spine: a raised fin from the brow over the crown to the nape, in the stripe colour ----
  {
    const path: Array<[number, number]> = hero
      ? [[0.066, 90], [0.094, 90], [0.122, 90], [0.143, 90], [0.143, 270], [0.122, 270], [0.094, 270], [0.06, 270], [0.03, 270], [0.004, 270]]
      : [[0.066, 90], [0.11, 90], [0.143, 90], [0.143, 270], [0.11, 270], [0.06, 270], [0.004, 270]];
    const last = path.length - 1;
    const fin: Ring[] = path.map(([y, deg], i) => {
      const at = shellAt(y, deg);
      const end = i === 0 || i === last;
      const w = end ? 0.009 : 0.0165;
      const h = end ? 0.0015 : 0.0085;
      return [
        at.p.clone().add(v3(-w, 0, 0)).addScaledVector(at.n, -0.006),
        at.p.clone().add(v3(-w * 0.5, 0, 0)).addScaledVector(at.n, h),
        at.p.clone().add(v3(w * 0.5, 0, 0)).addScaledVector(at.n, h),
        at.p.clone().add(v3(w, 0, 0)).addScaledVector(at.n, -0.006),
      ];
    });
    skin(shell, fin, kit.helmetStripe, { capStart: kit.helmetStripe, capEnd: kit.helmetStripe });
  }

  // ---- Peak ----------------------------------------------------------------------------
  {
    const ts = hero ? [0, 0.3, 0.62, 0.88, 1] : [0, 0.5, 1];
    const us = [-1, -0.5, 0.5, 1];
    const peak: Ring[] = ts.map((t) => {
      const hw = 0.104 + (0.066 - 0.104) * t - (t > 0.88 ? (t - 0.88) * 0.14 : 0);
      const yMid = 0.09 + 0.026 * t;
      const camber = 0.02 - 0.011 * t;
      const thick = 0.018 - 0.01 * t;
      const top: THREE.Vector3[] = [];
      for (const u of us) {
        const x = u * hw;
        // Root follows the forehead (sunk into the shell), tip is a shallow arc.
        const xr = Math.min(0.999, Math.abs(x) / 0.113);
        const zRoot = 0.126 * Math.pow(1 - Math.pow(xr, SHELL_P), 1 / SHELL_P) - 0.02;
        const zTip = 0.262 - 0.042 * u * u;
        top.push(new THREE.Vector3(x, yMid - camber * u * u, zRoot + (zTip - zRoot) * t));
      }
      const bottom = top
        .slice()
        .reverse()
        .map((q) => new THREE.Vector3(q.x * 0.97, q.y - thick, q.z - 0.003));
      return [...top, ...bottom];
    });
    skin(
      shell,
      peak,
      (_i, k) => {
        if (k <= 2) return kit.helmet;
        if (k === 3 || k === 7) return kit.helmetTrim;
        return kit.peakUnder;
      },
      {
        capEnd: kit.helmetTrim,
        outward: (k) => (k <= 2 ? PEAK_UP : k === 3 ? PEAK_RIGHT : k === 7 ? PEAK_LEFT : PEAK_DOWN),
      }
    );
    if (hero) {
      // Two slots in the peak and the pivot screws on the temples.
      for (const s of [-1, 1]) {
        decal(shell, facetFrame(peak[1], peak[2], s > 0 ? 2 : 0, 0.45), 0.022, 0.03, kit.vent, 0.0012);
      }
    }
    for (const s of [-1, 1]) {
      const at = shellAt(0.078, s > 0 ? 12 : 168, 0.001);
      plate(shell, at.p, at.n, UP, 0.034, 0.026, 0.007, kit.helmet, 0.72);
      if (hero) plate(shell, at.p.clone().addScaledVector(at.n, 0.004), at.n, UP, 0.011, 0.011, 0.004, kit.helmetStripe);
    }
  }

  // ---- Vents ---------------------------------------------------------------------------
  {
    const vent = (y: number, deg: number, w: number, h: number): void => {
      const at = shellAt(y, deg, -0.0022);
      plate(shell, at.p, at.n, UP, w, h, 0.005, kit.vent);
    };
    // Mouthpiece: a dark grille with two bars.
    const m = shellAt(-0.082, 90, -0.002);
    plate(shell, m.p, m.n, UP, 0.056, 0.03, 0.006, kit.vent);
    if (hero) {
      for (const dy of [-0.0065, 0.0065]) {
        plate(shell, m.p.clone().add(v3(0, dy, 0.002)), m.n, UP, 0.048, 0.0045, 0.006, kit.helmet);
      }
    }
    for (const s of [-1, 1]) {
      vent(-0.082, 90 - s * 45, 0.032, 0.014); // chin bar sides
      vent(0.076, 270 - s * 34, 0.03, 0.013); // rear exhausts
      if (hero) {
        vent(0.084, 90 - s * 22.5, 0.026, 0.01); // brow intakes
        vent(0.122, 270 - s * 34, 0.014, 0.034); // crown channels
        vent(0.112, 90 - s * 45, 0.014, 0.03);
      }
    }
  }

  // ---- Goggles -------------------------------------------------------------------------
  {
    const degs = hero ? [26, 40, 56, 72, 84, 96, 108, 124, 140, 154] : [28, 52, 76, 104, 128, 152];
    const arc = (y: number, grow: number, nose = 0): Ring =>
      degs.map((d) => {
        const a = (d * Math.PI) / 180;
        const mid = 1 - Math.min(1, Math.abs(d - 90) / 26);
        return new THREE.Vector3(Math.cos(a) * (GOGGLE_HW + grow), y + nose * mid, Math.sin(a) * (GOGGLE_Z + grow));
      });
    const last = degs.length - 2;
    // Frame: a channel hugging the eyeport, with a nose notch in the lower edge.
    skin(soft, [arc(-0.045, -0.012, 0.01), arc(-0.041, 0, 0.012), arc(0.043, 0, 0), arc(0.047, -0.012, 0)], kit.goggleFrame, {
      kFrom: 0,
      kTo: last,
    });
    // Lens: two rows so the tint can run from a hot top edge to a deep lower edge.
    const mixA = kit.lensTop.clone().lerp(kit.lensBottom, 0.45);
    skin(
      lens,
      [arc(-0.031, 0.0035, 0.012), arc(0.006, 0.0045, 0.004), arc(0.034, 0.0035, 0)],
      (i, k) => {
        const edge = Math.abs(k - last / 2) / (last / 2);
        if (i === 1) return kit.lensTop.clone().lerp(mixA, edge * 0.7);
        return mixA.clone().lerp(kit.lensBottom, 0.35 + edge * 0.5);
      },
      { kFrom: 1, kTo: last - 1 }
    );
    // Strap: from the frame's outriggers round the back of the shell.
    const strapRing = (y: number, grow: number): Ring => {
      const base = shellRing([y, sample(SHELL, y, 1), sample(SHELL, y, 2), sample(SHELL, y, 3), 0, 0], n, grow);
      return base.map((q, k) => {
        const deg = d0(k);
        if (!inEyeport(deg)) return q;
        const a = (deg * Math.PI) / 180;
        return new THREE.Vector3(Math.cos(a) * GOGGLE_HW, q.y, Math.sin(a) * GOGGLE_Z);
      });
    };
    let kFrom = 0;
    let kTo = 0;
    for (let k = 0; k < n; k++) {
      if (inEyeport(d0(k)) && !inEyeport(d1(k))) kFrom = k;
      if (!inEyeport(d0(k)) && inEyeport(d1(k))) kTo = k;
    }
    const y0 = -0.018;
    const y1 = 0.024;
    const strap = [strapRing(y0 + 0.002, -0.004), strapRing(y0, 0.0045), strapRing(y1, 0.0045), strapRing(y1 - 0.002, -0.004)];
    skin(soft, strap, kit.strap, { kFrom, kTo });
    // Buckle at the back.
    const buckle = facetFrame(strap[1], strap[2], facetAt(n, 270));
    decal(soft, buckle, 0.03, 0.05, kit.goggleFrame, 0.004);
    if (hero) {
      decal(soft, buckle, 0.01, 0.03, kit.strapMark, 0.0055);
      // Team mark on each side of the strap, and outrigger tabs where strap meets frame.
      for (const deg of [0, 180]) wordmark(soft, facetFrame(strap[1], strap[2], facetAt(n, deg)), 0.036, 0.018, kit.strapMark);
      for (const s of [-1, 1]) {
        const a = ((s > 0 ? 30 : 150) * Math.PI) / 180;
        const p = v3(Math.cos(a) * (GOGGLE_HW + 0.004), 0.003, Math.sin(a) * (GOGGLE_Z + 0.002));
        plate(soft, p, v3(Math.cos(a), 0, Math.sin(a) * 0.7).normalize(), UP, 0.02, 0.05, 0.006, kit.goggleFrame);
      }
    } else {
      for (const deg of [0, 180]) decal(soft, facetFrame(strap[1], strap[2], facetAt(n, deg)), 0.03, 0.02, kit.strapMark);
    }
    // Neck roll: the padded edge under the shell, so the neck never shows a gap below the rim.
    const m = 8;
    skin(
      soft,
      [ringY(-0.118, 0.088, 0.116, 0.09, m, { tb: 0.046, p: 2.3 }), ringY(-0.152, 0.07, 0.088, 0.072, m, { tb: 0.04, p: 2.3 })],
      kit.liner,
      { capEnd: kit.liner }
    );
  }
  return { shell, soft, lens };
}
