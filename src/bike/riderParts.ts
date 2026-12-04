import * as THREE from 'three';
import { LiveryPattern } from '../types';
import { GeoBuilder, v3 } from './geo';
import { RiderKit } from './riderKit';
import {
  FacetFrame,
  Ring,
  RingMod,
  Sec,
  band,
  decal,
  degBetween,
  domeRings,
  faces,
  facetAt,
  facetDeg,
  facetFrame,
  facetMids,
  nearestFacet,
  plate,
  ringAt,
  ringY,
  ringZ,
  sample,
  secRings,
  skin,
} from './riderGeo';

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
  // [y, halfWidth, front, back]. The back is an arc about the hip joint, a few millimetres inside
  // the jersey's hem: however far the torso folds forward over the pelvis, the hem rides round
  // the seat of the shorts instead of lifting off it.
  const secs: Sec[] = [
    [0.092, 0.122, 0.082, 0.064],
    [0.045, 0.146, 0.098, 0.096],
    [0.0, 0.156, 0.1, 0.111],
    [-0.04, 0.16, 0.1, 0.118],
    [-0.085, 0.148, 0.08, 0.104],
    [-0.118, 0.084, 0.044, 0.066],
  ];
  skin(
    b,
    secRings(secs, n, 2.4),
    (i, k) => {
      if (i === 0) return kit.cuff; // waistband
      // Seat panel across the back.
      if ((i === 2 || i === 3) && faces(k, n, 270, 62)) return kit.trouserPanel;
      return kit.trouser;
    },
    { capStart: kit.cuff, capEnd: kit.trouser }
  );
  return b;
}

// =====================================================================================
// Torso: the jersey
// =====================================================================================
/** Corner directions of the torso loops. An edge runs down the sternum (90) and the spine (270). */
const TORSO_HERO = [10, 30, 50, 70, 90, 110, 130, 150, 170, 190, 212, 234, 254, 270, 286, 306, 328, 350];
const TORSO_STD = [14, 52, 90, 128, 166, 194, 236, 270, 304, 346];

export function buildTorso(c: PartCtx): GeoBuilder {
  const { kit, hero, pattern } = c;
  const b = new GeoBuilder();
  const angles = hero ? TORSO_HERO : TORSO_STD;
  const mids = facetMids(angles);
  const n = angles.length;
  const p = 2.5;

  // The body under the jersey, as offsets on single corners (metres, + = outward).
  const form = (deg: number, y: number): RingMod => {
    const back = degBetween(deg, 270);
    const front = degBetween(deg, 90);
    const side = Math.min(degBetween(deg, 0), degBetween(deg, 180));
    let r = 0;
    let dy = 0;
    // Spine: a groove from the small of the back to between the shoulders.
    if (back < 1) r -= 0.008 * band(y, 0.06, 0.2, 0.4, 0.5);
    // Shoulder blades: two raised planes either side of it, highest at their inner edge.
    if (back > 8 && back < 50) r += (back < 30 ? 0.008 : 0.004) * band(y, 0.27, 0.35, 0.42, 0.5);
    // Lower back: the hollow above the hips.
    if (back < 50) r -= 0.006 * band(y, 0.02, 0.1, 0.16, 0.26);
    // Chest: the sternum sits between two fuller planes, then the front falls flat to the waist.
    if (front < 1) r -= 0.004 * band(y, 0.26, 0.33, 0.4, 0.47);
    if (front > 10 && front < 50) r += 0.006 * band(y, 0.27, 0.34, 0.39, 0.47);
    // Under the arm the jersey is pulled in toward the ribs.
    if (side < 14) r -= 0.007 * band(y, 0.14, 0.24, 0.36, 0.44);
    // Jersey hanging at the waist: the cloth gathers into a few broad folds below the ribs,
    // their creases running down and back from the side seams.
    if (hero) {
      const fold = side > 14 && side < 36 ? 1 : side >= 36 && side < 58 ? -1 : 0;
      r += fold * 0.006 * band(y, -0.06, 0.0, 0.05, 0.13);
      if (side > 14 && side < 58) dy -= 0.012 * band(y, 0.06, 0.11, 0.13, 0.2) * (front < 90 ? 1 : 1.4);
    }
    return { r, y: dy };
  };

  // [y, halfWidth, front, back, frontDip, backDip, tag]. The tag names the band ABOVE the row.
  type Row = [number, number, number, number, number, number, string];
  const all: Row[] = [
    [-0.046, 0.174, 0.115, 0.128, 0, -0.03, 'hem'],
    [0.02, 0.168, 0.112, 0.122, 0, -0.014, 'waist'],
    [0.12, 0.154, 0.103, 0.1, 0, 0, 'ribs'],
    [0.205, 0.161, 0.106, 0.104, 0, 0, 'low'],
    [0.268, 0.171, 0.113, 0.11, -0.012, -0.004, 'under'],
    [0.31, 0.179, 0.119, 0.117, -0.028, -0.01, 'band'],
    [0.345, 0.184, 0.122, 0.121, -0.028, -0.01, 'chest'],
    [0.39, 0.188, 0.121, 0.125, -0.008, -0.004, 'upper'],
    [0.44, 0.192, 0.112, 0.124, 0, 0, 'yoke'],
    [0.497, 0.188, 0.09, 0.108, 0, 0, 'shoulder'],
    [0.534, 0.132, 0.078, 0.1, 0, 0, 'trap'],
    [0.562, 0.086, 0.072, 0.08, 0, 0.004, 'collar'],
    [0.582, 0.076, 0.068, 0.072, 0.004, 0.006, 'trim'],
    [0.593, 0.074, 0.067, 0.071, 0.004, 0.006, 'top'],
  ];
  // The standard build drops the two rows that only carry folds and chest modelling.
  const rows = hero ? all : all.filter((r) => r[6] !== 'low' && r[6] !== 'upper');
  const rings = rows.map(([y, hw, zf, zb, tf, tb]) =>
    ringAt(angles, y, hw, zf, zb, p, (deg) => {
      const m = form(deg, y);
      const s = Math.sin((deg * Math.PI) / 180);
      return { r: m.r, y: (m.y ?? 0) + (s > 0 ? tf * s : tb * -s) };
    })
  );
  const row = (tag: string): number => rows.findIndex((r) => r[6] === tag);
  const yOf = (i: number): number => (rows[i][0] + rows[i + 1][0]) / 2;
  const isSide = (k: number): boolean => degBetween(mids[k], 0) < 12 || degBetween(mids[k], 180) < 12;
  const iBand = row('band');
  const iYoke = row('yoke');
  // Back panel: a shield between the shoulder blades, its sides running in to a point at the
  // small of the back. 2 = whole facet, 1 = only the triangle that carries the shield's edge.
  const iTip = row('ribs');
  const iLow = row('low'); // (-1 on the standard build: the shield goes straight to its point)
  const shield = (i: number, k: number): number => {
    if (i >= iYoke || i < iTip) return 0;
    const d = degBetween(mids[k], 270);
    const inner = d < 18;
    const outer = d < 38;
    if (i === iTip) return inner ? 1 : 0;
    if (i === iLow) return inner ? 2 : outer ? 1 : 0;
    return outer ? 2 : 0;
  };
  skin(
    b,
    rings,
    (i, k, _n, t) => {
      const tag = rows[i][6];
      if (tag === 'trim') return kit.mark; // collar trim
      if (tag === 'collar' || tag === 'trap' || tag === 'shoulder') return kit.jersey;
      if (i < iYoke && isSide(k)) return kit.panel;
      // The graphic follows the frame's paint scheme.
      if (pattern === 'racing') {
        // A stripe down the middle of chest and back instead of a band across them.
        if (i >= 1 && (degBetween(mids[k], 90) < 12 || degBetween(mids[k], 270) < 12)) return kit.mark;
      } else {
        if (i === iBand) return kit.mark; // chest band, dipping to a shallow V
        const sh = shield(i, k);
        if (sh === 2 || (sh === 1 && t === 1)) return kit.panel;
        if (pattern === 'stripes' && tag === 'ribs') return kit.panel; // a second, wider hoop
        if ((pattern === 'splatter' || pattern === 'camo') && i >= 1 && i < iBand) {
          const h = facetHash(i, k);
          if (pattern === 'splatter') {
            if (!hero && h < 0.16) return kit.mark; // (the hero build flicks real spots on instead)
          } else if (h < 0.3) return kit.panel;
          else if (h > 0.78) return kit.jerseyShade;
        }
      }
      if (tag === 'hem') return kit.jerseyShade;
      return kit.jersey;
    },
    {
      capStart: kit.cuff,
      capEnd: kit.neck,
      // The shield's tapering edges run along facet diagonals: turn those toward the spine.
      flip: (i, k) => pattern !== 'racing' && shield(i, k) === 1,
    }
  );
  if (hero) {
    const iUpper = row('upper');
    const racing = pattern === 'racing';
    const kSpineL = nearestFacet(mids, 262);
    const kSpineR = nearestFacet(mids, 278);
    // Team mark high on the back, two blocks either side of the spine; a small one on the left chest.
    for (const [k, dir] of [[kSpineL, 1], [kSpineR, -1]] as const) {
      for (const u of [0.3, -0.42]) {
        const f = facetFrame(rings[iUpper], rings[iUpper + 1], k, 0.5, dir * u);
        plate(b, f.p.clone().addScaledVector(f.n, 0.0004), f.n, f.along, 0.014, 0.03, 0.0034, racing ? kit.jersey : kit.markOnDark);
      }
    }
    wordmark(b, facetFrame(rings[iUpper], rings[iUpper + 1], nearestFacet(mids, 60), 0.3), 0.04, 0.013, kit.mark);
    if (!racing) {
      // Piping down both edges of the back panel.
      for (const deg of [232, 308]) {
        for (let i = iBand + 1; i < iYoke; i++) {
          const k = nearestFacet(mids, deg < 270 ? 244 : 296);
          const f = facetFrame(rings[i], rings[i + 1], k, 0.5, deg < 270 ? -0.9 : 0.9);
          decal(b, f, 0.006, rings[i + 1][0].y - rings[i][0].y + 0.004, kit.mark, 0.0012);
        }
      }
    }
    if (pattern === 'splatter') {
      // Paint spots flicked across the lower jersey, as on the frame.
      for (let i = 1; i < iBand; i++) {
        for (let k = 0; k < n; k++) {
          if (isSide(k) || shield(i, k) > 0) continue;
          const h = facetHash(i * 3, k);
          if (h > 0.6) continue;
          const size = 0.01 + 0.014 * facetHash(k, i + 7);
          const f = facetFrame(rings[i], rings[i + 1], k, 0.2 + 0.6 * facetHash(i, k + 3), -0.5 + facetHash(k * 2, i));
          decal(b, f, size, size * (0.7 + 0.6 * h), h < 0.12 ? kit.panel : kit.mark, 0.0012);
        }
      }
    }
    // Hem tabs at the hips.
    for (const deg of [0, 180]) decal(b, facetFrame(rings[0], rings[1], nearestFacet(mids, deg), 0.45), 0.03, 0.022, kit.accent);
    // Shoulder seams: piping from the collar out to the point of each shoulder.
    const iSh = row('shoulder');
    for (const deg of [0, 180]) {
      const k = nearestFacet(mids, deg);
      decal(b, facetFrame(rings[iSh], rings[iSh + 1], k, 0.5), 0.008, 0.062, kit.mark, 0.0014);
      decal(b, facetFrame(rings[iSh + 1], rings[iSh + 2], k, 0.5), 0.008, 0.04, kit.mark, 0.0014);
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
  // Shoulder cap and a taper to the elbow, fuller behind (triceps) than in front. The outline is
  // held to what it was: this arm passes close to the helmet camera, where every millimetre of
  // sleeve is a visible slice of the picture.
  const secs: Sec[] = hero
    ? [
        [0.012, 0.0555, 0.0545, 0.056],
        [0.056, 0.0542, 0.0532, 0.054],
        [0.098, 0.053, 0.052, 0.052],
        [0.132, 0.0508, 0.0495, 0.05],
        [0.19, 0.0462, 0.0455, 0.0468],
        [0.25, 0.0435, 0.043, 0.044],
        [LEN.upperArm, 0.042, 0.042, 0.042],
      ]
    : [
        [0.012, 0.0555, 0.0545, 0.056],
        [0.098, 0.053, 0.052, 0.052],
        [0.132, 0.0508, 0.0495, 0.05],
        [0.21, 0.045, 0.045, 0.045],
        [LEN.upperArm, 0.042, 0.042, 0.042],
      ];
  const rings = [...domeRings(secs[0], n, -0.05, 2).reverse(), ...secRings(secs, n)];
  const mid = (i: number): number => (rings[i][0].y + rings[i + 1][0].y) / 2;
  skin(b, rings, (i) => (mid(i) > 0.098 && mid(i) < 0.132 ? kit.mark : kit.jersey), { capStart: kit.jersey, capEnd: kit.jersey });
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
  // Shorts to a hem just above the knee, standing a little proud of the leg; below it the top of
  // the knee-pad sleeve and its upper strap, down to the ball of the knee.
  const HEM = 0.338;
  const secs: Sec[] = [
    [0.0, 0.088, 0.092, 0.09],
    [0.09, 0.087, 0.096, 0.086, 0.004],
    [0.2, 0.079, 0.089, 0.075, 0.004],
    [0.29, 0.0703, 0.077, 0.0672, 0.003],
    [HEM, 0.067, 0.0718, 0.0647, 0.002],
    [HEM + 0.014, 0.0674, 0.0722, 0.0651, 0.002],
    [HEM + 0.015, 0.0612, 0.0645, 0.0595],
    [0.386, 0.0598, 0.0625, 0.058],
    [0.387, 0.063, 0.0657, 0.0612],
    [0.409, 0.0626, 0.065, 0.0608],
    [0.41, 0.0592, 0.061, 0.0576],
    [LEN.thigh, 0.058, 0.0585, 0.057],
  ];
  // (The standard build keeps the hem's step but draws the strap flat.)
  const used = hero ? secs : secs.filter((r) => r[0] !== 0.387 && r[0] !== 0.409);
  const rings = [
    ...domeRings(used[0], n, -0.086, 2).reverse(),
    ...secRings(used, n),
    ...domeRings(used[used.length - 1], n, 0.04, 1),
  ];
  const outer = side > 0 ? 180 : 0;
  const mid = (i: number): number => (rings[i][0].y + rings[i + 1][0].y) / 2;
  skin(
    b,
    rings,
    (i, k) => {
      const y = mid(i);
      if (y > 0.4095) return kit.knee;
      if (y > 0.3865) return kit.cuff; // strap
      if (y > HEM + 0.014) return kit.knee;
      if (y > HEM) return kit.cuff; // hem band
      // Side panel from hip to hem.
      if (y > 0.05 && faces(k, n, outer, 20)) return kit.trouserPanel;
      return kit.trouser;
    },
    { capStart: kit.trouser, capEnd: kit.knee }
  );
  const ringAtY = (y: number): number => {
    let best = 0;
    for (let i = 1; i < rings.length; i++) if (Math.abs(rings[i][0].y - y) < Math.abs(rings[best][0].y - y)) best = i;
    return best;
  };
  const kOut = facetAt(n, outer);
  // Strap tab on the outside of the knee.
  {
    const i = ringAtY(0.387);
    decal(b, facetFrame(rings[i], rings[i + 1], kOut, 0.5), 0.026, 0.018, kit.markOnDark, 0.002);
  }
  if (hero) {
    // Thigh vent: a zip with an accent pull, high on the front of the leg.
    const i2 = ringAtY(0.2);
    const front = facetFrame(rings[i2], rings[i2 + 1], facetAt(n, side > 0 ? 126 : 54), 0.3);
    decal(b, front, 0.006, 0.06, kit.knee, 0.0012);
    decal(b, { ...front, p: front.p.clone().addScaledVector(front.along, 0.034) }, 0.011, 0.014, kit.markOnDark, 0.002);
    // Piping down the side panel, and a tab on the hem.
    const i1 = ringAtY(0.09);
    decal(b, facetFrame(rings[i1], rings[i1 + 1], kOut, 0.55), 0.011, 0.08, kit.markOnDark);
    decal(b, facetFrame(rings[i2], rings[i2 + 1], kOut, 0.3), 0.011, 0.036, kit.markOnDark);
    const ih = ringAtY(HEM);
    decal(b, facetFrame(rings[ih], rings[ih + 1], facetAt(n, 90), 0.5, side > 0 ? 0.5 : -0.5), 0.02, 0.012, kit.markOnDark, 0.002);
  }
  return b;
}

export function buildShin(c: PartCtx, side: number): GeoBuilder {
  const { kit, hero } = c;
  const b = new GeoBuilder();
  const n = hero ? 10 : 8;
  // Knee-pad sleeve over the knee and the top of the calf, with a strap under the knee; below
  // it a long sock over a real calf (fullest a third of the way down, hollow toward the Achilles).
  const SLEEVE = 0.192;
  const secs: Sec[] = [
    [0.0, 0.058, 0.06, 0.057],
    [0.06, 0.0565, 0.055, 0.063],
    [0.092, 0.0562, 0.0525, 0.0665],
    [0.093, 0.0592, 0.0555, 0.0695],
    [0.115, 0.0588, 0.054, 0.0712],
    [0.116, 0.0558, 0.051, 0.0682],
    [0.16, 0.055, 0.0475, 0.0712],
    [SLEEVE, 0.0537, 0.0458, 0.0698],
    // sock
    [SLEEVE + 0.001, 0.0517, 0.044, 0.068],
    [SLEEVE + 0.02, 0.0503, 0.043, 0.0655],
    [0.28, 0.045, 0.041, 0.054],
    [0.355, 0.0385, 0.037, 0.0425],
    [0.402, 0.0335, 0.0335, 0.0372],
    [LEN.shin + 0.006, 0.0315, 0.031, 0.034],
  ];
  // (The standard build draws the strap flat and has no step where sleeve meets sock.)
  const used = hero ? secs : secs.filter((r) => r[0] !== 0.093 && r[0] !== 0.115 && r[0] !== 0.16 && r[0] !== SLEEVE + 0.001);
  const rings = [...domeRings(used[0], n, -0.056, 2).reverse(), ...secRings(used, n)];
  const outer = side > 0 ? 180 : 0;
  const mid = (i: number): number => (rings[i][0].y + rings[i + 1][0].y) / 2;
  skin(
    b,
    rings,
    (i) => {
      const y = mid(i);
      if (y > SLEEVE + 0.02) return kit.sock;
      if (y > SLEEVE + 0.001) return kit.sockBand;
      if (y > 0.0925 && y < 0.1155 && rings[i + 1][0].y - rings[i][0].y < 0.03) return kit.cuff; // strap
      return kit.knee;
    },
    { capStart: kit.knee, capEnd: kit.sock }
  );
  const ringAtY = (y: number): number => {
    let best = 0;
    for (let i = 1; i < rings.length; i++) if (Math.abs(rings[i][0].y - y) < Math.abs(rings[best][0].y - y)) best = i;
    return best;
  };
  // Hard cap: a shaped cup over the front of the joint, reaching a little way up the thigh so it
  // stays over the point of the knee at every bend, and a segmented plate down the shin.
  {
    const m = hero ? 8 : 6;
    const cup: Ring[] = [
      ringZ(0.03, 0.055, 0.086, 0.066, m, { y: -0.004, p: 2.6 }),
      ringZ(0.064, 0.05, 0.076, 0.058, m, { y: -0.004, p: 2.6 }),
      ringZ(0.08, 0.037, 0.054, 0.04, m, { y: -0.006, p: 2.4 }),
      ringZ(0.087, 0.017, 0.025, 0.018, m, { y: -0.008 }),
    ];
    skin(b, cup, kit.padCap, { capEnd: kit.padCap });
    plate(b, v3(0, 0.094, 0.0545), v3(0, -0.1, 1).normalize(), UP, 0.058, 0.05, 0.012, kit.padCap, 0.8);
    if (hero) {
      plate(b, v3(0, 0.15, 0.0495), v3(0, -0.1, 1).normalize(), UP, 0.05, 0.05, 0.01, kit.padCap, 0.78);
      // Vent slots across the cap and an accent chevron on the shin plate.
      plate(b, v3(0, -0.008, 0.0872), v3(0, 0, 1), UP, 0.034, 0.006, 0.003, kit.knee);
      plate(b, v3(0, 0.028, 0.0838), v3(0, 0.25, 1).normalize(), UP, 0.03, 0.006, 0.003, kit.knee);
      plate(b, v3(0, 0.094, 0.0612), v3(0, -0.1, 1).normalize(), UP, 0.03, 0.01, 0.003, kit.markOnDark);
    }
  }
  // Strap tab on the outside, under the knee.
  {
    const i = ringAtY(0.093);
    decal(b, facetFrame(rings[i], rings[i + 1], facetAt(n, outer), 0.5), 0.024, 0.016, kit.markOnDark, 0.002);
  }
  if (hero) {
    // A second, thinner hoop round the sock and a mark on its outside.
    const i = ringAtY(SLEEVE + 0.02);
    for (let k = 0; k < n; k++) decal(b, facetFrame(rings[i], rings[i + 1], k, 0.2), rings[i][k].distanceTo(rings[i][(k + 1) % n]) + 0.001, 0.008, kit.sockBand, 0.0008);
    wordmark(b, facetFrame(rings[i], rings[i + 1], facetAt(n, outer), 0.62), 0.05, 0.014, kit.sockBand, true);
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
  const sole = 0.012;
  // Outline of the shoe from heel to toe: [z, halfWidth, lateral offset]. The big-toe edge runs
  // straighter than the outside edge, so the two shoes are a pair, not copies.
  const out: number[][] = [
    [-0.086, 0.024, 0],
    [-0.072, 0.0355, 0],
    [-0.03, 0.0395, 0],
    [0.04, 0.0435, 0.001],
    [0.108, 0.0515, 0.002],
    [0.16, 0.0485, 0.0045],
    [0.19, 0.038, 0.008],
    [0.204, 0.021, 0.01],
  ];
  const xo = (row: number[]): number => -side * row[2];
  // The standard build keeps the outline's corners and drops the rows between.
  const thin = <T>(rows: T[], keep: number[]): T[] => (hero ? rows : rows.filter((_r, i) => keep.includes(i)));
  const outS = thin(out, [0, 1, 4, 6, 7]);
  // Underside: flat under the pedal, rolled up at the toe and bevelled at the back of the heel.
  const rise = (z: number): number => (z > 0.135 ? (z - 0.135) * (z - 0.135) * 2.6 : z < -0.07 ? (-0.07 - z) * 0.4 : 0);
  // Midsole: a wedge, deep under the heel and thin at the toe.
  const midH = (z: number): number => 0.016 - 0.009 * Math.min(1, Math.max(0, (z + 0.06) / 0.22));
  // Outsole: a rubber cupsole, a touch wider than the upper all round.
  skin(
    b,
    outS.map((r) => shoeRing(r[0], r[1] + 0.002, r[1] + 0.0025, s0 + rise(r[0]), s0 + sole + rise(r[0]), xo(r))),
    kit.sole,
    { capStart: kit.sole, capEnd: kit.sole }
  );
  skin(
    b,
    outS.map((r) => {
      const y = s0 + sole + rise(r[0]);
      return shoeRing(r[0], r[1] + 0.0005, r[1] - 0.001, y, y + midH(r[0]), xo(r));
    }),
    kit.midsole,
    { capStart: kit.midsole, capEnd: kit.midsole }
  );
  // Upper: [z, halfWidth bottom, halfWidth top, top height above the sole plane, lateral offset]
  const up: number[][] = [
    [-0.083, 0.0235, 0.018, 0.062, 0],
    [-0.068, 0.0335, 0.0265, 0.08, 0],
    [-0.034, 0.037, 0.0305, 0.078, 0],
    [0.0, 0.039, 0.032, 0.07, 0.0003],
    [0.034, 0.0415, 0.031, 0.074, 0.0006],
    [0.07, 0.045, 0.0295, 0.058, 0.001],
    [0.112, 0.049, 0.035, 0.043, 0.002],
    [0.15, 0.047, 0.037, 0.037, 0.004],
    [0.178, 0.041, 0.032, 0.035, 0.0065],
    [0.196, 0.03, 0.022, 0.029, 0.009],
    [0.203, 0.018, 0.012, 0.02, 0.01],
  ];
  const upS = thin(up, [0, 1, 3, 5, 7, 9, 10]);
  const TOE = hero ? 7 : 4; // rows from here forward are the rubber toe cap
  skin(
    b,
    upS.map((r) => {
      const base = s0 + sole + rise(r[0]);
      return shoeRing(r[0], r[1], r[2], base + midH(r[0]) - 0.001, base + r[3], -side * r[4]);
    }),
    (i, k) => {
      if (i >= TOE) return kit.shoeToe; // toe cap
      if (i === 0) return kit.shoeToe; // heel counter
      if (i <= (hero ? 3 : 2) && (k === 3 || k === 4 || k === 5)) return kit.cuff; // padded collar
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
  const top = (z: number): number => s0 + sole + rise(z);
  // Lace flap and heel loop.
  plate(b, v3(-side * 0.001, top(0.064) + 0.064, 0.064), v3(0, 1, 0.4).normalize(), v3(0, -0.4, 1), 0.046, 0.066, 0.007, kit.shoeTrim, 0.9);
  if (hero) {
    plate(b, v3(0, top(-0.084) + 0.07, -0.085), v3(0, 0.1, -1).normalize(), UP, 0.016, 0.032, 0.005, kit.shoeTrim);
    // Laces: three bars across the flap.
    for (const t of [-0.02, 0, 0.02]) {
      plate(b, v3(-side * 0.001, top(0.064) + 0.0685 - t * 0.4, 0.064 + t), v3(0, 1, 0.4).normalize(), v3(1, 0, 0), 0.006, 0.05, 0.003, kit.shoeToe);
    }
    // A slanted flash on each quarter.
    for (const s of [-1, 1]) {
      plate(b, v3(s * 0.0425 - side * 0.0006, top(0.02) + 0.044, 0.018), v3(s, 0.25, 0).normalize(), v3(0, 0.45, 1), 0.058, 0.008, 0.003, kit.shoeTrim);
    }
    // Tread: blocks under heel and toe (the pedal sits between them).
    for (const z of [-0.05, -0.012, 0.186]) {
      plate(b, v3(-side * (z > 0.1 ? 0.006 : 0), s0 + rise(z) - 0.001, z), v3(0, -1, 0), v3(0, 0, 1), 0.05, 0.026, 0.004, kit.shoeToe);
    }
  }
  return b;
}

// =====================================================================================
// Head: full-face helmet, peak, goggles and strap. Origin at the centre of the head,
// +Z out of the face, eyes at about (0, 0.012, 0.1).
// =====================================================================================
/**
 * Shell sections, chin to crown: [y, halfWidth, front, back, rearRaise, eyeport (1 = recessed)].
 * Read from the side: the chin bar runs forward to a blunt wedge well ahead of the face, a flat
 * shelf runs back from its top into the eyeport, the brow overhangs the goggles, and the lower
 * rear edge sweeps up over the neck.
 */
const SHELL: number[][] = [
  [-0.134, 0.08, 0.124, 0.084, 0.064, 0],
  [-0.12, 0.097, 0.166, 0.106, 0.054, 0],
  [-0.094, 0.106, 0.186, 0.124, 0.042, 0],
  [-0.064, 0.111, 0.181, 0.136, 0.03, 0],
  [-0.048, 0.113, 0.168, 0.14, 0.024, 0],
  [-0.043, 0.114, 0.166, 0.141, 0.02, 1],
  [-0.02, 0.1148, 0.158, 0.1423, 0.015, 1],
  [0.002, 0.1155, 0.15, 0.1436, 0.01, 1],
  [0.024, 0.1163, 0.142, 0.1448, 0.005, 1],
  [0.045, 0.117, 0.134, 0.146, 0, 1],
  [0.053, 0.118, 0.148, 0.146, 0, 0],
  [0.076, 0.117, 0.144, 0.145, 0, 0],
  [0.104, 0.109, 0.127, 0.134, 0, 0],
  [0.13, 0.088, 0.1, 0.106, 0, 0],
  [0.147, 0.05, 0.056, 0.062, 0, 0],
];
/** Names for the band above each section. */
const SHELL_TAG = ['edge', 'jaw', 'chin', 'bevel', 'shelf', 'eye', 'eye', 'eye', 'eye', 'browUnder', 'brow', 'fore', 'dome', 'crown'];
/**
 * Half-angle (degrees either side of the nape) covered by the second colour at each section: it
 * wraps the jaw, then sweeps up and back in one line to meet the tail of the fin, leaving the
 * crown and most of the back of the head in the main colour.
 */
const SWOOSH = [118, 118, 103, 88, 80, 76, 62, 47, 32, 17, 2, -30, -30, -30, -30];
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

interface ShellPoint {
  p: THREE.Vector3;
  n: THREE.Vector3;
}

/** A point on the shell and its outward normal: `deg` 90 = front, 270 = back; y in head space. */
function shellAt(y: number, deg: number, lift = 0): ShellPoint {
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

/** The shell point at height y that lies `x` to the side of the centre line, front or rear half. */
function shellAtX(y: number, x: number, rear: boolean, lift = 0): ShellPoint {
  const hw = sample(SHELL, y, 1);
  const cs = Math.min(0.985, Math.abs(x) / hw);
  const a = Math.acos(Math.pow(cs, SHELL_P / 2));
  let deg = (a * 180) / Math.PI;
  if (x < 0) deg = 180 - deg;
  if (rear) deg = 360 - deg;
  return shellAt(y, deg, lift);
}

export interface HeadParts {
  shell: GeoBuilder;
  soft: GeoBuilder;
  lens: GeoBuilder;
}

const FWD = new THREE.Vector3(0, 0, 1);
const BACK = new THREE.Vector3(0, 0, -1);

export function buildHead(c: PartCtx): HeadParts {
  const { kit, hero } = c;
  const shell = new GeoBuilder();
  const soft = new GeoBuilder();
  const lens = new GeoBuilder();
  const n = hero ? 24 : 12;
  const facet = 360 / n;
  const d0 = (k: number): number => ((k + 0.5) / n) * 360;
  const d1 = (k: number): number => (((k + 1.5) / n) * 360) % 360;
  // Facets whose two corners are both inside the eyeport, and the bevels at its edges.
  const facetIn = (k: number): boolean => inEyeport(d0(k)) && inEyeport(d1(k));
  const facetEdge = (k: number): boolean => inEyeport(d0(k)) !== inEyeport(d1(k));
  // Second colour: how many facets out from the nape it reaches at each section, and so for each
  // band 2 = the whole facet, 1 = the lower triangle (the edge runs up the facet's diagonal).
  const reach = SWOOSH.map((deg) => Math.round((deg - facet / 2) / facet));
  const swoosh = (i: number, k: number): number => {
    const j = Math.round(degBetween(facetDeg(k, n), 270) / facet);
    const lo = reach[i];
    const hi = reach[i + 1];
    if (j <= Math.min(lo, hi)) return 2;
    return j <= lo && j === hi + 1 ? 1 : 0;
  };

  // ---- Shell ---------------------------------------------------------------------------
  const rings = SHELL.map((row) => shellRing(row, n));
  skin(
    shell,
    rings,
    (i, k, _n, t) => {
      const tag = SHELL_TAG[i];
      if (tag === 'edge') return kit.helmetTrim; // rubber edge
      const inside = facetIn(k);
      const edge = facetEdge(k);
      if (tag === 'shelf' && (inside || edge)) return kit.helmetTrim; // top of the chin bar
      if (tag === 'eye' && inside) return kit.liner;
      if (tag === 'eye' && edge) return kit.helmetTrim;
      if (tag === 'browUnder' && (inside || edge)) return kit.helmetTrim; // underside of the brow
      const sw = swoosh(i, k);
      if (sw === 2 || (sw === 1 && t === 0)) return kit.helmetSecond;
      return kit.helmet;
    },
    { capStart: kit.liner, capEnd: kit.helmet }
  );

  // ---- Crown: a raised fin from brow to nape, flanked on the hero build by two lower ribs ----
  const rib = (x: number, path: Array<[number, boolean]>, wMid: number, hMid: number, color: THREE.Color): void => {
    const last = path.length - 1;
    const loops: Ring[] = path.map(([y, rear], i) => {
      const at = shellAtX(y, x, rear);
      const end = i === 0 || i === last;
      const w = end ? wMid * 0.55 : wMid;
      const h = end ? 0.001 : hMid;
      return [
        at.p.clone().add(v3(-w, 0, 0)).addScaledVector(at.n, -0.006),
        at.p.clone().add(v3(-w * 0.5, 0, 0)).addScaledVector(at.n, h),
        at.p.clone().add(v3(w * 0.5, 0, 0)).addScaledVector(at.n, h),
        at.p.clone().add(v3(w, 0, 0)).addScaledVector(at.n, -0.006),
      ];
    });
    skin(shell, loops, color, { capStart: color, capEnd: color });
  };
  rib(
    0,
    hero
      ? [[0.066, false], [0.094, false], [0.122, false], [0.144, false], [0.144, true], [0.122, true], [0.094, true], [0.062, true], [0.034, true]]
      : [[0.066, false], [0.11, false], [0.144, false], [0.144, true], [0.11, true], [0.034, true]],
    0.0165,
    0.0095,
    kit.helmetStripe
  );
  if (hero) {
    for (const s of [-1, 1]) {
      rib(s * 0.052, [[0.078, false], [0.1, false], [0.122, false], [0.132, false], [0.132, true], [0.12, true], [0.104, true]], 0.011, 0.0065, kit.helmet);
    }
  }

  // ---- Peak ----------------------------------------------------------------------------
  {
    const ts = hero ? [0, 0.28, 0.6, 0.86, 1] : [0, 0.5, 1];
    const us = [-1, -0.5, 0.5, 1];
    const profile = (t: number, u: number): THREE.Vector3 => {
      const hw = 0.107 + (0.07 - 0.107) * t - (t > 0.86 ? (t - 0.86) * 0.16 : 0);
      const x = u * hw;
      // Root follows the forehead (sunk into the shell), tip is a shallow arc; the sides droop.
      const xr = Math.min(0.999, Math.abs(x) / 0.115);
      const zRoot = 0.138 * Math.pow(1 - Math.pow(xr, SHELL_P), 1 / SHELL_P) - 0.026;
      const zTip = 0.276 - 0.046 * u * u;
      return new THREE.Vector3(x, 0.094 + 0.03 * t - (0.024 - 0.012 * t) * u * u, zRoot + (zTip - zRoot) * t);
    };
    const peak: Ring[] = ts.map((t) => {
      const thick = 0.022 - 0.015 * t;
      const top = us.map((u) => profile(t, u));
      const bottom = top
        .slice()
        .reverse()
        .map((q) => new THREE.Vector3(q.x * 0.96, q.y - thick, q.z - 0.004));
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
    // Centre rib: the fin carried out along the peak.
    {
      const loops: Ring[] = (hero ? [0.04, 0.3, 0.62, 0.9] : [0.04, 0.9]).map((t, i, arr) => {
        const c0 = profile(t, 0);
        const w = 0.013 - 0.006 * t;
        const h = i === arr.length - 1 ? 0.001 : 0.007 - 0.003 * t;
        return [v3(-w, c0.y - 0.004, c0.z), v3(-w * 0.45, c0.y + h, c0.z), v3(w * 0.45, c0.y + h, c0.z), v3(w, c0.y - 0.004, c0.z)];
      });
      skin(shell, loops, kit.helmetStripe, { capEnd: kit.helmetStripe, outward: () => PEAK_UP });
    }
    if (hero) {
      // Two slots through the peak.
      for (const s of [-1, 1]) decal(shell, facetFrame(peak[1], peak[2], s > 0 ? 2 : 0, 0.45), 0.02, 0.032, kit.vent, 0.0012);
    }
    // Pivots on the temples.
    for (const s of [-1, 1]) {
      const at = shellAt(0.08, s > 0 ? 12 : 168, 0.001);
      plate(shell, at.p, at.n, UP, 0.036, 0.028, 0.008, kit.helmet, 0.72);
      if (hero) plate(shell, at.p.clone().addScaledVector(at.n, 0.0045), at.n, UP, 0.012, 0.012, 0.004, kit.helmetStripe);
    }
  }

  // ---- Vents: openings, not marks. A dark slot sunk into the shell with a raised hood over
  // its leading edge, so each one catches light as a scoop. ---------------------------------
  {
    const slot = (at: ShellPoint, w: number, h: number, up: THREE.Vector3 = UP): void => {
      plate(shell, at.p.clone().addScaledVector(at.n, -0.0015), at.n, up, w, h, 0.005, kit.vent);
    };
    /** `toward` = where the opening faces, along the surface, from the hood. */
    const scoop = (at: ShellPoint, w: number, h: number, toward: THREE.Vector3, color: THREE.Color = kit.helmet): void => {
      const dir = toward.clone().addScaledVector(at.n, -toward.dot(at.n)).normalize();
      slot(at, w, h, dir);
      if (!hero) return;
      const c0 = at.p.clone().addScaledVector(dir, -h * 0.52).addScaledVector(at.n, 0.004);
      plate(shell, c0, at.n.clone().addScaledVector(dir, -0.5).normalize(), dir, w + 0.006, h * 0.62, 0.007, color);
    };
    // Mouthpiece: a recessed grille in a raised bezel.
    const m = shellAt(-0.092, 90, 0);
    slot(m, 0.058, 0.03);
    if (hero) {
      for (const dy of [-0.0065, 0.0065]) plate(shell, m.p.clone().add(v3(0, dy, 0.001)), m.n, UP, 0.05, 0.0042, 0.006, kit.helmet);
      for (const dy of [-0.019, 0.019]) plate(shell, m.p.clone().add(v3(0, dy, 0.002)), m.n, UP, 0.07, 0.007, 0.008, kit.helmetTrim);
      for (const dx of [-0.033, 0.033]) plate(shell, m.p.clone().add(v3(dx, 0, 0.002)), m.n, UP, 0.007, 0.045, 0.008, kit.helmetTrim);
    }
    for (const s of [-1, 1]) {
      scoop(shellAt(-0.09, 90 - s * 44), 0.03, 0.016, v3(s, 0, 0.6)); // chin bar intakes
      scoop(shellAt(0.064, 270 - s * 20), 0.026, 0.014, v3(0, 1, 0), kit.helmetSecond); // rear exhausts
      if (hero) {
        scoop(shellAtX(0.088, s * 0.027, false), 0.018, 0.013, v3(0, -1, 0.2)); // brow intakes, between fin and ribs
        scoop(shellAtX(0.133, s * 0.027, false), 0.016, 0.03, FWD); // crown channels
        scoop(shellAtX(0.126, s * 0.027, true), 0.016, 0.03, BACK);
        scoop(shellAt(-0.088, 90 - s * 74), 0.026, 0.013, v3(s, 0, 0.2)); // cheek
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
