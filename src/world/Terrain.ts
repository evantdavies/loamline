import * as THREE from 'three';
import { SurfaceType } from '../types';
import { clamp, fbm, hash2, lerp, ridged, smoothstep, valueNoise } from './noise';
import { groundLook, soften } from './Look';
import { ZoneTheme } from './Themes';
import { brakeBump, Trail, TrailFeature, TrailLocation } from './Trail';

/** Width of the blend between the sculpted trail and the natural hillside. */
export const SHOULDER = 3.6;
/** How far the high-detail trail mesh reaches beyond the trail edge. */
export const RIBBON_EXT = 4.8;
/** Cut bank and fill slope beside a tight bench (rise per metre): steeper than the hill they are cut into. */
const BANK_CUT = 1.5;
const BANK_FILL = 0.9;
/** How far beside the tread a tight bench shapes the ground (then the ribbon's outer columns meet the hillside). */
const BENCH_REACH = RIBBON_EXT - 0.2;

/**
 * Ground beside a tread benched into a hillside that rises `c` per metre toward the rider's right,
 * relative to the tread: level for `verge` metres past the edge, then a cut bank up (uphill side) or
 * a fill slope down (downhill side) until it meets the hillside through the trail's centre.
 */
export function benchProfile(lat: number, c: number, hw: number, verge: number): number {
  const u = Math.abs(lat) - hw - verge;
  if (u <= 0) return 0;
  const ac = Math.abs(c);
  const hill = ac * Math.abs(lat);
  if (c * lat > 0) return Math.min(Math.max(BANK_CUT, ac + 0.7) * u, hill);
  return -Math.min(Math.max(BANK_FILL, ac + 0.45) * u, hill);
}

/** Metres beyond the tread edge where a bench's cut bank (`up`) or fill slope meets the hillside. */
export function benchMeet(c: number, up: boolean, hw: number, verge: number): number {
  const ac = Math.abs(c);
  const S = up ? Math.max(BANK_CUT, ac + 0.7) : Math.max(BANK_FILL, ac + 0.45);
  return Math.min(3, (S * verge + ac * hw) / (S - ac));
}

/** Tread half-widths (m) of singletrack: the corridor is full at or below TIGHT and absent at or above OPEN. */
export const CORRIDOR_TIGHT = 1.2;
export const CORRIDOR_OPEN = 1.6;
/** A narrow stretch also counts for the wider pieces within this many metres of it (a rock garden, a switchback). */
export const CORRIDOR_REACH = 12;

/**
 * How much each trail point lies in a singletrack corridor (0..1): where the tread is narrow, and for
 * CORRIDOR_REACH metres either side of it. Null when none of the trail is narrow, so a wide trail's
 * scenery and colours stay exactly as they were.
 */
export function corridorWeights(trail: Trail): Float32Array | null {
  const pts = trail.pts;
  const n = pts.length;
  const narrow = new Float32Array(n);
  let any = false;
  for (let i = 0; i < n; i++) {
    narrow[i] = 1 - smoothstep(CORRIDOR_TIGHT, CORRIDOR_OPEN, pts[i].halfW);
    if (narrow[i] > 0) any = true;
  }
  if (!any) return null;
  const reach = Math.round(CORRIDOR_REACH / trail.ds);
  const weight = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    for (let j = Math.max(0, i - reach); j <= Math.min(n - 1, i + reach); j++) weight[i] = Math.max(weight[i], narrow[j]);
  }
  return weight;
}

/** Options for hillside terrain (`ZoneDesign.hill`). All optional: `true` takes the defaults. */
export interface HillOpts {
  /** Height of the spurs and gullies that run down the hill beside the trail, metres (default 7). */
  relief?: number;
  /** Rock outcrops beside the trail: 0 none, 1 the default amount. */
  crags?: number;
  /** How far below the lowest point of the trail the valley floor lies, metres (default 26). */
  valley?: number;
}

export interface TerrainSample {
  height: number;
  surface: SurfaceType;
  onTrail: boolean;
  trailS: number;
  trailLat: number;
  trailDist: number;
  /** Metres beyond the trail edge and its first 0.6 m of verge (0 on the trail, 99 with no trail in reach). */
  trailOff: number;
}

export interface Terrain {
  mesh: THREE.Mesh;
  ribbon: THREE.Mesh;
  farMesh: THREE.Mesh;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  /** Analytic-exact ground height used by BOTH rendering and physics. */
  sample: (x: number, z: number) => TerrainSample;
  heightAt: (x: number, z: number) => number;
  /**
   * The ground without the trail's rocks and roots (the smooth tread and everything else): what the
   * rocks and roots sit on, and what the ground's normal is taken from. Equal to `heightAt` on a trail
   * without them.
   */
  smoothHeightAt: (x: number, z: number) => number;
  /**
   * Natural hillside only (ignores trail sculpting) — for scenery placement. Beside a tight bench it is
   * the bench's verge, cut bank and fall-away, as drawn.
   */
  naturalHeight: (x: number, z: number) => number;
  slopeAt: (x: number, z: number) => number;
  colorAt: (x: number, z: number, h: number, slope: number, out: THREE.Color) => void;
  /** 0..1: how much the ground here is shaded forest floor beside singletrack (0 on a trail without any). */
  floorAt: (x: number, z: number) => number;
  /**
   * Height of the snow line actually used (the theme's, or on a hillside at least 30 m above the top
   * of the trail, so a tall hill keeps its theme's look). Undefined when the theme has no snow.
   */
  snowLine?: number;
}

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();

function pick(colors: number[], t: number, out: THREE.Color): THREE.Color {
  const f = clamp(t, 0, 0.9999) * (colors.length - 1);
  const i = Math.floor(f);
  tmpA.setHex(colors[i]);
  tmpB.setHex(colors[Math.min(colors.length - 1, i + 1)]);
  return out.copy(tmpA).lerp(tmpB, f - i);
}

/**
 * `hill` (off by default, so trails built before it look exactly as they did) makes the ground a
 * hillside instead of a ribbon of land that follows the trail:
 *
 *  - one fall line for the whole trail (the plane that best fits it, as steep as the trail really
 *    is), so a traverse is benched into a side slope with a bank above and a fall-away below, and
 *    a pitch down the fall line has the hill dropping away in front of it;
 *  - the trail only pulls the ground to itself nearby; a trail that leaves the plane (a chute, a
 *    flat bench) reads as a gully or a shelf in the hillside;
 *  - spurs and gullies running down the hill, and rock outcrops, beside the trail but never on it;
 *  - a valley floor below the finish and the hill carrying on up above the start.
 */
export function buildTerrain(trail: Trail, theme: ZoneTheme, seed: number, hill: boolean | HillOpts = false): Terrain {
  const pts = trail.pts;
  const tp = theme.terrain;
  const hillOn = !!hill;
  const ho: HillOpts = typeof hill === 'object' ? hill : {};
  // A theme's snow line is an absolute height set for trails that start low. A hillside trail can
  // start well above it: keep the snow above the top of the trail, on the peaks behind.
  let topY = -Infinity;
  for (const p of pts) topY = Math.max(topY, p.y);
  const snowLine = tp.snowLine === undefined ? undefined : hillOn ? Math.max(tp.snowLine, topY + 30) : tp.snowLine;

  // ---- bounds ---------------------------------------------------------------------------
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  const margin = 120;
  minX -= margin;
  maxX += margin;
  minZ -= margin;
  maxZ += margin;

  // ---- least-squares plane through the trail: the far-field "mountainside" ----------------
  let sx = 0;
  let sz = 0;
  let sy = 0;
  for (const p of pts) {
    sx += p.x;
    sz += p.z;
    sy += p.y;
  }
  const n = pts.length;
  const mx = sx / n;
  const mz = sz / n;
  const my = sy / n;
  let sxx = 0;
  let szz = 0;
  let sxz = 0;
  let sxy = 0;
  let szy = 0;
  for (const p of pts) {
    const dx = p.x - mx;
    const dz = p.z - mz;
    const dy = p.y - my;
    sxx += dx * dx;
    szz += dz * dz;
    sxz += dx * dz;
    sxy += dx * dy;
    szy += dz * dy;
  }
  const det = sxx * szz - sxz * sxz || 1;
  // Clamp the fitted gradient so short / odd layouts never produce absurd far terrain.
  const gLim = hillOn ? 0.8 : 0.22;
  const gx = clamp((sxy * szz - szy * sxz) / det, -gLim, gLim);
  const gz = clamp((szy * sxx - sxy * sxz) / det, -gLim, gLim);
  const planeH = (x: number, z: number): number => my + gx * (x - mx) + gz * (z - mz);

  // ---- hillside ---------------------------------------------------------------------------
  let yLo = Infinity;
  let yHi = -Infinity;
  for (const p of pts) {
    if (p.y < yLo) yLo = p.y;
    if (p.y > yHi) yHi = p.y;
  }
  const slopeMag = Math.hypot(gx, gz) || 1e-6;
  // Unit vector down the fall line, and the coordinate across it.
  const fx = -gx / slopeMag;
  const fz = -gz / slopeMag;
  const floorY = yLo - (ho.valley ?? 26);
  const ceilY = yHi + 70;
  /** The hill: the fitted plane, easing into a valley floor below the trail and a shoulder above it. */
  const hillH = (x: number, z: number): number => {
    let h = planeH(x, z);
    if (h < floorY + 40) h = floorY + 10 * Math.log(1 + Math.exp((h - floorY) / 10));
    if (h > ceilY - 60) h = ceilY - 15 * Math.log(1 + Math.exp((ceilY - h) / 15));
    return h;
  };
  // How far each trail point sits above the hill, and the hill's slope across the trail there.
  const resid = hillOn ? pts.map((p) => p.y - hillH(p.x, p.z)) : [];
  const crossSlope = hillOn ? pts.map((p) => gx * p.rx + gz * p.rz) : [];
  const relief = ho.relief ?? 7;
  const crags = ho.crags ?? 1;
  const hillNatural = (x: number, z: number): number => {
    let wSum = 0;
    let vSum = 0;
    let dMin = Infinity;
    trail.forEachNear(x, z, 90, (i) => {
      if (i % 3 !== 0 && i !== pts.length - 1) return;
      const p = pts[i];
      const dx = x - p.x;
      const dz = z - p.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 8100) return;
      const d = Math.sqrt(d2);
      if (d < dMin) dMin = d;
      const w = 1 / ((d2 + 4) * (d2 + 4));
      const lat = dx * p.rx + dz * p.rz;
      // The tread and its verge are cut level: the hill's cross slope only starts beyond them.
      const band = p.halfW + 1.2;
      const tilt = p.sideSlope * Math.sign(lat) * Math.max(0, Math.min(55, Math.abs(lat)) - p.halfW - 1.5);
      let v = resid[i] - crossSlope[i] * clamp(lat, -band, band) + tilt;
      if (p.bench > 0) {
        // A tight bench: the hillside runs on through the trail's centre, cut and filled to a narrow shelf.
        const lc = clamp(lat, -55, 55);
        v += (resid[i] - crossSlope[i] * lc + benchProfile(lc, crossSlope[i] + p.sideSlope, p.halfW, p.verge) - v) * p.bench;
      }
      vSum += w * v;
      wSum += w;
    });
    const d = wSum > 0 ? dMin : 95;
    let h = hillH(x, z);
    if (wSum > 0) h += (vSum / wSum) * (1 - smoothstep(42, 90, d));

    // Rolling ground and broken detail, fading out next to the trail.
    h += fbm(x + seed, z - seed, tp.noiseScale, 4) * tp.noiseAmp * smoothstep(3, 32, d);
    h += fbm(x - seed * 2, z + seed, tp.noiseScale * 0.22, 3) * tp.detailAmp * smoothstep(1.5, 14, d);

    // Spurs and gullies: ridges that run down the fall line, wandering a little.
    const across = (x - mx) * -fz + (z - mz) * fx;
    const along = (x - mx) * fx + (z - mz) * fz;
    const wander = fbm(x * 0.6 + seed * 3, z * 0.6 - seed, 190, 2) * 46;
    const n = valueNoise((across + wander) / 88 + seed * 0.37, along / 520 + 3.3);
    const spur = 1 - Math.abs(n * 2 - 1); // 0 in a gully, 1 on a crest
    h += (spur - 0.5) * 2 * relief * smoothstep(9, 48, d);

    // Rock outcrops: short steep steps that break out of the slope.
    if (crags > 0) {
      const c = ridged(x * 1.1 + seed * 7, z * 1.1 - seed * 2, 64, 3);
      const size = 0.5 + hash2(Math.floor(x / 40) + seed, Math.floor(z / 40));
      h += smoothstep(0.6, 0.7, c) * 4.2 * size * crags * smoothstep(7, 24, d);
    }

    // The theme's valley walls / drop-offs, much reduced: the hill is the big shape now.
    if (tp.wallAmp !== 0) {
      const wall = smoothstep(tp.wallStart, tp.wallEnd, d);
      h += tp.wallAmp * 0.3 * wall * wall * (0.55 + 0.75 * ridged(x * 0.9 + seed, z * 0.9, 160, 4));
    }
    return h;
  };

  // ---- natural hillside: follows the trail nearby, becomes mountains / drop-offs far away ---
  const natural = (x: number, z: number): number => {
    if (hillOn) return hillNatural(x, z);
    let wSum = 0;
    let hSum = 0;
    let dMin = Infinity;
    trail.forEachNear(x, z, 80, (i) => {
      if (i % 3 !== 0 && i !== pts.length - 1) return;
      const p = pts[i];
      const dx = x - p.x;
      const dz = z - p.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 6400) return;
      const d = Math.sqrt(d2);
      if (d < dMin) dMin = d;
      const w = 1 / ((d2 + 4) * (d2 + 4));
      const lat = clamp(dx * p.rx + dz * p.rz, -55, 55);
      // Hillside tilt only kicks in beyond the trail edge so the tread itself stays level.
      const tilt = p.sideSlope * Math.sign(lat) * Math.max(0, Math.abs(lat) - p.halfW - 1.5);
      let v = p.y + tilt;
      if (p.bench > 0) v += (p.y + benchProfile(lat, p.sideSlope, p.halfW, p.verge) - v) * p.bench;
      hSum += w * v;
      wSum += w;
    });

    const far = planeH(x, z);
    let h: number;
    let d: number;
    if (wSum > 0) {
      d = dMin;
      const near = hSum / wSum;
      h = lerp(near, far, smoothstep(45, 80, d));
    } else {
      d = 90;
      h = far;
    }

    const awayRamp = smoothstep(3, 32, d);
    // Rolling ground + broken detail, fading out next to the trail.
    h += fbm(x + seed, z - seed, tp.noiseScale, 4) * tp.noiseAmp * awayRamp;
    h += fbm(x - seed * 2, z + seed, tp.noiseScale * 0.22, 3) * tp.detailAmp * smoothstep(1.5, 14, d);

    // Valley walls (positive) or ridge-line drop-offs (negative) further out.
    const wall = smoothstep(tp.wallStart, tp.wallEnd, d);
    if (tp.wallAmp !== 0) {
      const crag = 0.55 + 0.75 * ridged(x * 0.9 + seed, z * 0.9, 160, 4);
      h += tp.wallAmp * wall * wall * crag;
    }
    return h;
  };

  // Hillside slope across the trail at each point (rise per metre to the rider's right), for the bench.
  const cross = new Float32Array(pts.length);
  for (let i = 0; i < pts.length; i++) cross[i] = (hillOn ? crossSlope[i] : 0) + pts[i].sideSlope;
  const crossAt = (loc: TrailLocation): number => lerp(cross[loc.i], cross[loc.i + 1], loc.t);

  // ---- jittered triangle grid ---------------------------------------------------------------
  const cell = 3.2;
  const nx = Math.ceil((maxX - minX) / cell);
  const nz = Math.ceil((maxZ - minZ) / cell);
  const vx = nx + 1;
  const vz = nz + 1;
  const gX = new Float32Array(vx * vz);
  const gZ = new Float32Array(vx * vz);
  const gH = new Float32Array(vx * vz);
  const gLow = new Float32Array(vx * vz); // visual lowering under the trail ribbon

  for (let iz = 0; iz < vz; iz++) {
    for (let ix = 0; ix < vx; ix++) {
      const k = iz * vx + ix;
      const edge = ix === 0 || iz === 0 || ix === nx || iz === nz;
      const jx = edge ? 0 : (hash2(ix * 1.31 + seed, iz * 2.17) - 0.5) * 0.62 * cell;
      const jz = edge ? 0 : (hash2(ix * 3.7 - seed, iz * 0.91 + 4) - 0.5) * 0.62 * cell;
      const x = minX + ix * cell + jx;
      const z = minZ + iz * cell + jz;
      gX[k] = x;
      gZ[k] = z;
      gH[k] = natural(x, z);
      const loc = trail.locate(x, z, 16);
      if (loc) {
        const hw = trail.halfWidthAt(loc);
        // Beside a tight bench the coarse grid holds the uphill bank close to the tread: sink it further
        // under the ribbon so it never shows through.
        const sink = trail.hasBench ? 0.95 + 1.6 * Math.abs(crossAt(loc)) * trail.benchAt(loc).bench : 0.95;
        gLow[k] = sink * (1 - smoothstep(hw + 1.4, hw + RIBBON_EXT, loc.dist));
      }
    }
  }

  // Barycentric height inside one triangle; returns NaN when the point is outside.
  const triHeight = (x: number, z: number, a: number, b: number, c: number): number => {
    const x1 = gX[a];
    const z1 = gZ[a];
    const x2 = gX[b];
    const z2 = gZ[b];
    const x3 = gX[c];
    const z3 = gZ[c];
    const d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3);
    const w1 = ((z2 - z3) * (x - x3) + (x3 - x2) * (z - z3)) / d;
    const w2 = ((z3 - z1) * (x - x3) + (x1 - x3) * (z - z3)) / d;
    const w3 = 1 - w1 - w2;
    const e = -1e-4;
    if (w1 < e || w2 < e || w3 < e) return NaN;
    return w1 * gH[a] + w2 * gH[b] + w3 * gH[c];
  };

  const cellHeight = (x: number, z: number, ix: number, iz: number): number => {
    if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) return NaN;
    const v00 = iz * vx + ix;
    const v10 = v00 + 1;
    const v01 = v00 + vx;
    const v11 = v01 + 1;
    let h: number;
    if ((ix + iz) & 1) {
      h = triHeight(x, z, v00, v01, v11);
      if (h === h) return h;
      return triHeight(x, z, v00, v11, v10);
    }
    h = triHeight(x, z, v00, v01, v10);
    if (h === h) return h;
    return triHeight(x, z, v10, v01, v11);
  };

  const naturalHeight = (x: number, z: number): number => {
    const fx = (x - minX) / cell;
    const fz = (z - minZ) / cell;
    const ix = Math.floor(fx);
    const iz = Math.floor(fz);
    if (ix < 1 || iz < 1 || ix >= nx - 1 || iz >= nz - 1) return natural(x, z);
    let h = cellHeight(x, z, ix, iz);
    if (h === h) return h;
    // Jitter can push the point into a neighbouring cell's triangles.
    for (let oz = -1; oz <= 1; oz++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (ox === 0 && oz === 0) continue;
        h = cellHeight(x, z, ix + ox, iz + oz);
        if (h === h) return h;
      }
    }
    return natural(x, z);
  };

  /** The bench's ground beside the tread (dist > hw): verge, cut bank or fill, easing into the hillside. */
  const benchGround = (loc: TrailLocation, th: number, nat: number, hw: number, verge: number): number => {
    const c = crossAt(loc);
    const lat = loc.lat < 0 ? -loc.dist : loc.dist;
    const near = th + benchProfile(lat, c, hw, verge);
    const meet = benchMeet(c, c * lat > 0, hw, verge);
    return lerp(near, nat, smoothstep(meet + 0.3, Math.min(meet + 2.6, BENCH_REACH - 0.2), loc.dist - hw));
  };
  const detail = trail.detail;
  const sampleLoc = (x: number, z: number, loc: TrailLocation | null, withDetail = true): TerrainSample => {
    const nat = naturalHeight(x, z);
    if (!loc) {
      return { height: nat, surface: theme.offTrailSurface, onTrail: false, trailS: -1, trailLat: 0, trailDist: 99, trailOff: 99 };
    }
    const hw = trail.halfWidthAt(loc);
    const bv = trail.hasBench ? trail.benchAt(loc) : null;
    const bench = bv ? bv.bench : 0;
    // Riding off the tread costs from the end of a classic cut's 0.6 m verge; beside a tight bench the
    // verge is not the line: it costs from the edge of the tread.
    const vergeFree = bv && bench > 0 ? 0.6 * (1 - bench) : 0.6;
    // Rocks and roots stand on whatever ground is under them.
    const det = withDetail && detail ? detail.heightAt(x, z) : 0;
    if (loc.dist >= hw + (bench > 0 ? Math.max(SHOULDER, BENCH_REACH) : SHOULDER)) {
      return {
        height: det > 0 ? nat + det : nat,
        surface: theme.offTrailSurface,
        onTrail: false,
        trailS: loc.s,
        trailLat: loc.lat,
        trailDist: loc.dist,
        trailOff: loc.dist - hw - vergeFree,
      };
    }
    const th = trail.heightAt(loc, x, z);
    const w = smoothstep(hw, hw + SHOULDER, loc.dist);
    let height = lerp(th, nat, w);
    if (bv && bench > 0 && loc.dist > hw) height = lerp(height, benchGround(loc, th, nat, hw, bv.verge), bench);
    const on = loc.dist <= hw + 0.25;
    return {
      height: det > 0 ? height + det : height,
      surface: on ? (withDetail ? trail.surfaceAt(loc, x, z) : trail.surfaceAt(loc)) : theme.offTrailSurface,
      onTrail: on,
      trailS: loc.s,
      trailLat: loc.lat,
      trailDist: loc.dist,
      trailOff: Math.max(0, loc.dist - hw - vergeFree),
    };
  };

  const sample = (x: number, z: number): TerrainSample => sampleLoc(x, z, trail.locate(x, z, 12));
  const heightAt = (x: number, z: number): number => sample(x, z).height;
  const sampleSmooth = detail ? (x: number, z: number): TerrainSample => sampleLoc(x, z, trail.locate(x, z, 12), false) : sample;
  const smoothHeightAt = detail ? (x: number, z: number): number => sampleSmooth(x, z).height : heightAt;
  // Scenery stands on the ground as drawn: beside a tight bench that is the bench, not the coarse grid.
  const naturalOut = trail.hasBench
    ? (x: number, z: number): number => {
        const g = naturalHeight(x, z);
        const loc = trail.locate(x, z, 12);
        if (!loc) return g;
        const bv = trail.benchAt(loc);
        const hw = trail.halfWidthAt(loc);
        if (bv.bench <= 0 || loc.dist >= hw + BENCH_REACH) return g;
        const th = trail.heightAt(loc, x, z);
        return lerp(g, loc.dist > hw ? benchGround(loc, th, g, hw, bv.verge) : th, bv.bench);
      }
    : naturalHeight;

  const slopeAt = (x: number, z: number): number => {
    const e = 1.6;
    const dx = (naturalHeight(x + e, z) - naturalHeight(x - e, z)) / (2 * e);
    const dz = (naturalHeight(x, z + e) - naturalHeight(x, z - e)) / (2 * e);
    return Math.hypot(dx, dz);
  };

  // ---- colours --------------------------------------------------------------------------------
  const pal = theme.palette;
  // Palettes are not ordered by brightness, so find the tonal extremes explicitly.
  const lumOf = (k: THREE.Color): number => 0.2126 * k.r + 0.7152 * k.g + 0.0722 * k.b;
  const extreme = (hexes: number[], brightest: boolean, fallback: number): THREE.Color => {
    const best = new THREE.Color(hexes.length ? hexes[0] : fallback);
    const k = new THREE.Color();
    for (const hx of hexes) {
      k.setHex(hx);
      if (brightest ? lumOf(k) > lumOf(best) : lumOf(k) < lumOf(best)) best.copy(k);
    }
    return best;
  };
  const groundDeep = extreme(pal.ground, false, 0x557733).multiplyScalar(0.92);
  const groundHigh = extreme(pal.ground, true, 0x88aa55).multiplyScalar(1.06);
  const rockLight = extreme(pal.rock, true, 0x999999);
  const rockAvg = new THREE.Color(0, 0, 0);
  for (const hx of pal.rock) rockAvg.add(tmpA.setHex(hx));
  if (pal.rock.length) rockAvg.multiplyScalar(1 / pal.rock.length);
  else rockAvg.setHex(0x888888);
  const gravel = new THREE.Color(pal.dirtLight).lerp(rockLight, 0.5);
  const ochre = new THREE.Color(pal.dry.length ? pal.dry[0] : pal.dirtLight);
  const snowCol = new THREE.Color(pal.snow ?? 0xf3f6fa);
  // Bare patches are meant as variety, not as dark blotches: fade them where they would read much
  // darker than the theme's ground (snowfields, pale sand).
  const bareGain = clamp((lumOf(gravel) / Math.max(0.02, lumOf(groundHigh))) * 1.15, 0.25, 1);

  // Forest floor: where singletrack runs through close forest (a theme with a canopy and no snow on
  // the ground), the ground either side of it is shaded litter (needles and leaves in the theme's dry
  // tones), moss and dark loam, not open turf. It reaches into the trees about as far as a rider can
  // see under them; a trail with no narrow tread keeps its colours exactly.
  const corridor = theme.treeDensity >= 0.5 && lumOf(groundHigh) < 0.35 ? corridorWeights(trail) : null;
  const FLOOR_CELL = 2;
  const FLOOR_NEAR = 7;
  const FLOOR_FAR = 19;
  let floor: Float32Array | null = null;
  const fnx = Math.ceil((maxX - minX) / FLOOR_CELL) + 1;
  const fnz = Math.ceil((maxZ - minZ) / FLOOR_CELL) + 1;
  if (corridor) {
    floor = new Float32Array(fnx * fnz);
    const reach = Math.ceil((FLOOR_FAR + 2) / FLOOR_CELL);
    for (let i = 0; i < pts.length; i++) {
      const w = corridor[i];
      if (w <= 0) continue;
      const p = pts[i];
      const cx = Math.round((p.x - minX) / FLOOR_CELL);
      const cz = Math.round((p.z - minZ) / FLOOR_CELL);
      for (let oz = -reach; oz <= reach; oz++) {
        const iz = cz + oz;
        if (iz < 0 || iz >= fnz) continue;
        for (let ox = -reach; ox <= reach; ox++) {
          const ix = cx + ox;
          if (ix < 0 || ix >= fnx) continue;
          const d = Math.hypot(minX + ix * FLOOR_CELL - p.x, minZ + iz * FLOOR_CELL - p.z) - p.halfW;
          const v = w * (1 - smoothstep(FLOOR_NEAR, FLOOR_FAR, d));
          const k = iz * fnx + ix;
          if (v > floor[k]) floor[k] = v;
        }
      }
    }
  }
  const floorAt = (x: number, z: number): number => {
    if (!floor) return 0;
    // A ragged edge where the litter gives way to turf, not a line drawn round the trail.
    const fx = (x - minX) / FLOOR_CELL + fbm(x + 41, z - 17, 14, 2) * 2.2;
    const fz = (z - minZ) / FLOOR_CELL + fbm(x - 23, z + 61, 14, 2) * 2.2;
    const ix = Math.floor(fx);
    const iz = Math.floor(fz);
    if (ix < 0 || iz < 0 || ix >= fnx - 1 || iz >= fnz - 1) return 0;
    const tx = fx - ix;
    const tz = fz - iz;
    const k = iz * fnx + ix;
    return lerp(lerp(floor[k], floor[k + 1], tx), lerp(floor[k + fnx], floor[k + fnx + 1], tx), tz);
  };
  const litterC = new THREE.Color();
  const litterB = new THREE.Color();
  const mossC = new THREE.Color(pal.ground[Math.min(1, pal.ground.length - 1)] ?? 0x3b6a32).multiplyScalar(0.82);
  const loamC = new THREE.Color(pal.dirtDark);
  const dryCols = (pal.dry.length ? pal.dry : [pal.dirt]).map((c) => new THREE.Color(c));

  const colorAt = (x: number, z: number, h: number, slope: number, out: THREE.Color): void => {
    const patch = fbm(x + seed * 3, z, 46, 3) * 0.5 + 0.5;
    const fine = hash2(Math.floor(x * 0.7), Math.floor(z * 0.7));
    pick(pal.ground, clamp(patch * 0.85 + fine * 0.22 - 0.03, 0, 1), out);

    // Dry / secondary patches.
    const dry = smoothstep(0.52, 0.74, fbm(x - 40, z + seed * 2, 70, 3) * 0.5 + 0.5);
    if (dry > 0 && pal.dry.length) {
      pick(pal.dry, fine, tmpB);
      out.lerp(tmpB, dry * pal.dryAmount);
    }

    // The same rolling relief the hillside is built from: hollows hold damp, deeper colour and
    // crests weather paler, so the colour follows the shape of the land.
    const roll = fbm(x + seed, z - seed, tp.noiseScale, 4);
    const gentle = 1 - smoothstep(tp.rockSlope * 0.45, tp.rockSlope * 0.9, slope);
    const hollow = smoothstep(0.1, 0.48, -roll) * gentle;
    if (hollow > 0) out.lerp(groundDeep, hollow * 0.36);
    const crest = smoothstep(0.06, 0.44, roll) * gentle;
    if (crest > 0) out.lerp(groundHigh, crest * 0.62);

    // Scattered bare, gravelly patches break up big empty slopes.
    const bare = smoothstep(0.62, 0.78, fbm(x + 311, z - 207 + seed, 30, 3) * 0.5 + 0.5) * gentle;
    if (bare > 0) out.lerp(gravel, bare * bareGain * (0.3 + fine * 0.3));

    // Scree fans: where steep ground eases off, rock litter speckles the turf.
    const sl = slope + (fine - 0.5) * 0.12;
    const scree =
      smoothstep(tp.rockSlope * 0.6, tp.rockSlope * 0.9, sl) *
      (1 - smoothstep(tp.rockSlope, tp.rockSlope + 0.2, sl)) *
      smoothstep(0.38, 0.62, fbm(x * 0.6 - 90, z * 1.7 + seed, 34, 2) * 0.5 + 0.5);
    if (scree > 0) {
      tmpB.copy(rockAvg).lerp(rockLight, fine);
      out.lerp(tmpB, scree * (fine > 0.5 ? 0.66 : 0.2));
    }

    // Bare rock on steep faces, laid down in strata that follow height with a gentle warp.
    const rock = smoothstep(tp.rockSlope, tp.rockSlope + 0.28, sl);
    if (rock > 0) {
      const warp = fbm(x + 17, z + 9, 90, 2) * 5;
      const bed = (h + warp) / 3.4;
      const bedId = Math.floor(bed);
      const bandTone = hash2(bedId * 1.7 + seed, 3.1);
      const t = clamp(0.06 + bandTone * 0.72 + fine * 0.2 + (fbm(x, z + 9, 18, 2) * 0.5 + 0.5) * 0.16, 0, 1);
      pick(pal.rock, t, tmpB);
      // Now and then a stained seam, or a thin dark parting between beds.
      const seam = hash2(bedId * 0.37 - 5, seed * 0.11);
      if (seam > 0.78) tmpB.lerp(ochre, 0.26);
      if (bed - bedId < 0.14) tmpB.multiplyScalar(0.88);
      else if (bandTone > 0.5) tmpB.multiplyScalar(1.08);
      out.lerp(tmpB, rock);
    }

    // Under the canopy beside singletrack: litter, moss and loam instead of turf (rock faces stay rock).
    const under = floor ? floorAt(x, z) * (1 - rock * 0.8) : 0;
    if (under > 0) {
      const litter = fbm(x * 1.7 + 5, z * 1.7 - seed, 5, 2) * 0.5 + 0.5;
      const t = clamp(litter * 0.75 + fine * 0.35, 0, 0.9999) * (dryCols.length - 1);
      const j = Math.floor(t);
      litterC.copy(dryCols[j]).lerp(dryCols[Math.min(dryCols.length - 1, j + 1)], t - j).multiplyScalar(0.84 + fine * 0.16);
      // Moss on the humps and over old wood, black damp loam in the hollows.
      const moss = smoothstep(0.36, 0.6, fbm(x - 13, z + 29, 9, 3) * 0.5 + 0.5) * (0.6 + 0.4 * crest);
      litterB.copy(litterC).lerp(mossC, moss * 0.85).lerp(loamC, hollow * 0.4 + (fine < 0.1 ? 0.25 : 0));
      out.lerp(litterB, under * 0.82);
    }

    // Snow above the snow line, clinging to flatter ground; lingering patches in hollows below it.
    if (snowLine !== undefined) {
      const sn = fbm(x, z, 30, 2);
      let s = smoothstep(snowLine - 6, snowLine + 10, h + sn * 7) * (1 - smoothstep(0.55, 0.95, slope));
      const drift =
        smoothstep(snowLine - 30, snowLine - 4, h + sn * 6) *
        smoothstep(0.56, 0.7, fbm(x + 71, z - 33, 19, 2) * 0.5 + 0.5 + hollow * 0.2) *
        (1 - smoothstep(0.4, 0.75, slope));
      s = Math.max(s, drift * 0.9);
      if (s > 0) out.lerp(snowCol, s);
    }
  };

  // ---- main terrain mesh: non-indexed so every facet gets its own flat colour ------------------
  const triCount = nx * nz * 2;
  const pos = new Float32Array(triCount * 9);
  const col = new Float32Array(triCount * 9);
  const c = new THREE.Color();
  let o = 0;
  const pushTri = (a: number, b: number, d: number): void => {
    const ax = gX[a];
    const az = gZ[a];
    const ay = gH[a] - gLow[a];
    const bx = gX[b];
    const bz = gZ[b];
    const by = gH[b] - gLow[b];
    const dx = gX[d];
    const dz = gZ[d];
    const dy = gH[d] - gLow[d];
    pos[o] = ax;
    pos[o + 1] = ay;
    pos[o + 2] = az;
    pos[o + 3] = bx;
    pos[o + 4] = by;
    pos[o + 5] = bz;
    pos[o + 6] = dx;
    pos[o + 7] = dy;
    pos[o + 8] = dz;
    // Face slope from the true (un-lowered) heights.
    const e1x = bx - ax;
    const e1y = gH[b] - gH[a];
    const e1z = bz - az;
    const e2x = dx - ax;
    const e2y = gH[d] - gH[a];
    const e2z = dz - az;
    const nxn = e1y * e2z - e1z * e2y;
    const nyn = e1z * e2x - e1x * e2z;
    const nzn = e1x * e2y - e1y * e2x;
    const slope = Math.hypot(nxn, nzn) / Math.max(1e-5, Math.abs(nyn));
    const cx = (ax + bx + dx) / 3;
    const cz = (az + bz + dz) / 3;
    colorAt(cx, cz, (gH[a] + gH[b] + gH[d]) / 3, slope, c);
    const j = 0.94 + hash2(cx * 0.37, cz * 0.53) * 0.12;
    for (let k = 0; k < 3; k++) {
      col[o + k * 3] = c.r * j;
      col[o + k * 3 + 1] = c.g * j;
      col[o + k * 3 + 2] = c.b * j;
    }
    o += 9;
  };
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const v00 = iz * vx + ix;
      const v10 = v00 + 1;
      const v01 = v00 + vx;
      const v11 = v01 + 1;
      if ((ix + iz) & 1) {
        pushTri(v00, v01, v11);
        pushTri(v00, v11, v10);
      } else {
        pushTri(v00, v01, v10);
        pushTri(v10, v01, v11);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // Rolling ground is smooth-shaded with soft colour; the shader keeps steep rock faceted.
  soften(geo, 0.8);
  const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
  groundLook(terrainMat, { rock: theme.look?.rock });
  const mesh = new THREE.Mesh(geo, terrainMat);
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;

  // ---- trail ribbon: fine mesh that carries the sculpted tread, berms and jumps ----------------
  const ribbon = buildRibbon(trail, theme, sampleSmooth, colorAt, slopeAt, crossAt, floorAt);

  // ---- far terrain: coarse mountains out to the horizon ------------------------------------------
  const farMesh = buildFarTerrain(theme, seed, { minX, maxX, minZ, maxZ }, natural, colorAt);

  return { mesh, ribbon, farMesh, bounds: { minX, maxX, minZ, maxZ }, sample, heightAt, smoothHeightAt, naturalHeight: naturalOut, slopeAt, colorAt, floorAt, snowLine };
}

interface RibbonRow {
  s: number;
  surface: SurfaceType;
  lip: number;
  land: number;
  damp: number;
  brake: number;
  roots: TrailFeature | null;
  /** Tight bench (0..1) and the hill's slope across the trail there (rise per metre to the right). */
  bench: number;
  cross: number;
  /** Inside a rough piece (0..1): rock dust and broken stone over a rock garden, dark loam under roots. */
  rocky: number;
  rooty: number;
  /** Braking bumps here (crest height, m). */
  bumps: number;
}

function buildRibbon(
  trail: Trail,
  theme: ZoneTheme,
  sample: (x: number, z: number) => TerrainSample,
  colorAt: (x: number, z: number, h: number, slope: number, out: THREE.Color) => void,
  slopeAt: (x: number, z: number) => number,
  crossAt: (loc: TrailLocation) => number,
  floorAt: (x: number, z: number) => number
): THREE.Mesh {
  // Row positions: fine along-trail spacing plus dense subdivision over sculpted jumps/features.
  const rowS: number[] = [];
  for (let s = 0; s <= trail.length; s += 0.78) rowS.push(s);
  rowS.push(trail.length);
  // Braking bumps are real ground: rows close enough to draw each ripple.
  for (let s = 0; s <= trail.length; s += 0.16) if (trail.pts[Math.min(trail.pts.length - 1, Math.round(s / trail.ds))].bumps > 0.002) rowS.push(s);
  for (const f of trail.feats) {
    for (const b of f.breaks) rowS.push(clamp(f.s0 + b, 0, trail.length));
    rowS.push(f.s0, f.s0 + f.len);
    if (f.kind === 'table' || f.kind === 'double' || f.kind === 'mound' || f.kind === 'rollers' || f.kind === 'ledge') {
      for (let d = 0.35; d < f.len; d += 0.38) rowS.push(clamp(f.s0 + d, 0, trail.length));
    }
  }
  rowS.sort((a, b) => a - b);
  const rows: number[] = [];
  for (const s of rowS) {
    if (rows.length === 0 || s - rows[rows.length - 1] > 0.045) rows.push(s);
  }

  // Lateral columns, left to right. The tread columns are laid out around the racing line (which
  // wanders inside the tread), the edge and margin columns are jittered so the dirt / verge
  // boundary is ragged. Every vertex still sits exactly on the physics height at its own (x, z).
  // kind: 0 = tread (v = fraction of half-width from the racing line), 1 = tread edge,
  //       2 = verge margin, 3 = fixed metres beyond the edge, 4 = buried skirt.
  // A trail with tight benches gets one more column per side (5 = the top of the cut bank or fill).
  const benchTrail = trail.hasBench;
  const halfCols: [number, number][] = benchTrail
    ? [[0, 0.14], [0, 0.34], [0, 0.6], [0, 0.82], [1, 0], [2, 0], [5, 0], [3, 1.7], [3, 2.9], [3, RIBBON_EXT], [4, RIBBON_EXT + 1.6]]
    : [
        [0, 0.14],
        [0, 0.34],
        [0, 0.6],
        [0, 0.82],
        [1, 0],
        [2, 0],
        [3, 1.7],
        [3, 2.9],
        [3, RIBBON_EXT],
        [4, RIBBON_EXT + 1.6],
      ];
  const colDefs: [number, number, number][] = []; // side, kind, v
  for (let i = halfCols.length - 1; i >= 0; i--) colDefs.push([-1, halfCols[i][0], halfCols[i][1]]);
  colDefs.push([0, 0, 0]);
  for (const hc of halfCols) colDefs.push([1, hc[0], hc[1]]);
  const cols = colDefs.length;
  const mid = (cols - 1) / 2;

  const pts = trail.pts;
  const pal = theme.palette;
  const nRows = rows.length;
  const px = new Float32Array(nRows * cols);
  const py = new Float32Array(nRows * cols);
  const pz = new Float32Array(nRows * cols);
  const plat = new Float32Array(nRows * cols);
  const rowData: RibbonRow[] = [];
  const rowLat = new Float64Array(cols);
  const rowDrop = new Float64Array(cols);

  const lipAt = (sRow: number): number => {
    let f = 0;
    for (const ft of trail.feats) {
      if (ft.lipAt === undefined || ft.lane !== undefined) continue;
      const lip = ft.s0 + ft.lipAt;
      if (sRow <= lip + 0.05) f = Math.max(f, smoothstep(lip - 2.4, lip - 0.3, sRow));
    }
    return f;
  };
  const curvAt = (s: number): number => Math.abs(pts[clamp(Math.round(s / trail.ds), 0, pts.length - 1)].curv);
  const kSpan = Math.max(1, Math.round(5 / trail.ds));

  // Ragged tread edge (tighter beside a bench). Split corridors use the same formula so their tread
  // mesh meets this one.
  const edgeLat = (s: number, side: number, hw: number, bench = 0): number => {
    const cellS = Math.floor(s / 1.25);
    const j = valueNoise(s * 0.42 + side * 31.7, 5.5 + side) * 0.65 + hash2(cellS * 1.9, side * 3.3) * 0.35;
    return bench > 0 ? side * lerp(hw - 0.04 + 0.34 * j, hw - 0.03 + 0.1 * j, bench) : side * (hw - 0.04 + 0.34 * j);
  };
  // Rows inside a split corridor: their tread is drawn by the split mesh instead.
  const rowSplit = new Int16Array(nRows).fill(-1);
  for (const sp of trail.splits) {
    for (let r = 0; r < nRows; r++) if (rows[r] >= sp.s0 && rows[r] <= sp.end) rowSplit[r] = sp.index;
  }

  for (let r = 0; r < nRows; r++) {
    const s = rows[r];
    const pose = trail.poseAt(s);
    const p = pts[pose.i];
    const hw = pose.halfW;
    const lip = lipAt(s);
    const rowLoc: TrailLocation = { i: Math.min(pose.i, pts.length - 2), t: clamp(s / trail.ds - pose.i, 0, 1), s, lat: 0, dist: 0 };
    const bv = benchTrail ? trail.benchAt(rowLoc) : { bench: 0, verge: 1.2 };
    const rb = bv.bench;
    const cross = benchTrail ? crossAt(rowLoc) : 0;

    // Racing line: wanders gently, rides high on berms, straightens up for take-offs.
    let line = clamp(fbm(s, 7.7, 38, 2) * 0.3 + clamp(p.berm * 0.22, -0.2, 0.2), -0.36, 0.36) * (1 - lip);
    // A rut is the line: centre the tread columns on it so its trough and lips are drawn.
    if (p.rut > 0.002) line = lerp(line, (0.08 * Math.sin(s * 0.23)) / Math.max(0.3, hw), Math.min(1, p.rut / 0.015));

    // Dips in the base profile collect water; a few more damp patches come and go with noise.
    const a = pts[Math.max(0, pose.i - kSpan)];
    const b = pts[Math.min(pts.length - 1, pose.i + kSpan)];
    const span = (b.s - a.s) * 0.5 || 1;
    const conc = (a.y + b.y - 2 * pose.y) / (span * span);
    const damp = clamp(
      smoothstep(0.003, 0.012, conc) * 0.8 + smoothstep(0.6, 0.82, fbm(s, 91.3, 24, 2) * 0.5 + 0.5) * 0.45,
      0,
      1
    );

    // Braking bumps where the trail is about to tighten.
    const cAhead = Math.max(curvAt(s + 7), curvAt(s + 12), curvAt(s + 17));
    const brake = smoothstep(0.012, 0.04, cAhead - curvAt(s) * 1.2);

    // Landings (down-slopes of sculpted features past the lip) are compressed dark.
    let land = 0;
    let roots: TrailFeature | null = null;
    for (let k = 0; k < p.feats.length; k++) {
      const f = trail.feats[p.feats[k]];
      const d = s - f.s0;
      if (d < 0 || d > f.len) continue;
      if (f.kind === 'roots') {
        // (Real roots on a rough piece are their own mesh.)
        if (f.rough === undefined) roots = f;
        continue;
      }
      if (f.kind === 'rocks' || f.kind === 'mud' || f.kind === 'log' || f.lane !== undefined) continue;
      if (f.lipAt !== undefined && d <= f.lipAt + 0.05) continue;
      const d0 = Math.max(0, d - 0.4);
      const d1 = Math.min(f.len, d + 0.4);
      if (d1 - d0 < 0.1) continue;
      const fall = (f.height(d0, 0, pose.x, pose.z) - f.height(d1, 0, pose.x, pose.z)) / (d1 - d0);
      land = Math.max(land, smoothstep(0.05, 0.28, fall) * (f.kind === 'rollers' ? 0.5 : 1));
    }

    const cs = sample(pose.x + pose.rx * hw * line, pose.z + pose.rz * hw * line).surface;
    let rocky = 0;
    let rooty = 0;
    for (const rp of trail.roughs) {
      if (rp.lane !== undefined) continue;
      const w = smoothstep(rp.s0 - 2, rp.s0 + 1, s) * (1 - smoothstep(rp.s0 + rp.len - 1, rp.s0 + rp.len + 2, s));
      if (rp.kind === 'rocks') rocky = Math.max(rocky, w);
      else rooty = Math.max(rooty, w);
    }
    rowData.push({ s, surface: cs === theme.offTrailSurface ? 'dirt' : cs, lip, land, damp, brake, roots, bench: rb, cross, rocky, rooty, bumps: p.bumps });

    const cellS = Math.floor(s / 1.25);
    // Beside a bench the margin column is the foot of the bank and column 5 its top.
    for (let k = 0; k < cols; k++) {
      const side = colDefs[k][0];
      const kind = colDefs[k][1];
      const v = colDefs[k][2];
      let lat: number;
      let drop = 0;
      if (kind === 0) {
        const u = side * v;
        lat = hw * (u + line * (1 - u * u));
      } else if (kind === 1) {
        lat = edgeLat(s, side, hw, rb);
      } else if (kind === 2) {
        const j = valueNoise(s * 0.3 + 11, side * 9.1) * 0.6 + hash2(cellS * 0.77, side * 7.9 + 2) * 0.4;
        lat = side * (rb > 0 ? lerp(hw + 0.5 + 0.55 * j, hw + bv.verge, rb) : hw + 0.5 + 0.55 * j);
      } else if (kind === 5) {
        lat = side * lerp(hw + 1.35, hw + Math.max(bv.verge + 0.15, benchMeet(cross, cross * side > 0, hw, bv.verge)), rb);
      } else {
        lat = side * (hw + v);
        if (kind === 4) drop = -0.75;
      }
      rowLat[k] = lat;
      rowDrop[k] = drop;
    }
    if (benchTrail) {
      // A tall bank pushes its top past the next columns out: keep every column beyond the one inside it.
      for (let k = mid + 1; k < cols; k++) if (colDefs[k][1] !== 0 && rowLat[k] < rowLat[k - 1] + 0.12) rowLat[k] = rowLat[k - 1] + 0.12;
      for (let k = mid - 1; k >= 0; k--) if (colDefs[k][1] !== 0 && rowLat[k] > rowLat[k + 1] - 0.12) rowLat[k] = rowLat[k + 1] - 0.12;
    }
    for (let k = 0; k < cols; k++) {
      const lat = rowLat[k];
      const x = pose.x + pose.rx * lat;
      const z = pose.z + pose.rz * lat;
      const idx = r * cols + k;
      px[idx] = x;
      py[idx] = sample(x, z).height + rowDrop[k];
      pz[idx] = z;
      plat[idx] = lat;
    }
  }

  // ---- per-face colours ---------------------------------------------------------------------
  const dirtC = new THREE.Color(pal.dirt);
  const darkC = new THREE.Color(pal.dirtDark);
  const lightC = new THREE.Color(pal.dirtLight);
  const mudC = new THREE.Color(pal.mud);
  const rockC = new THREE.Color(pal.trailRock);
  const woodC = new THREE.Color(0x9a6b3c);
  const soilC = dirtC.clone().lerp(darkC, 0.6);
  const dampC = mudC.clone().lerp(darkC, 0.5);
  const rootC = lightC.clone().lerp(new THREE.Color(0xb9a078), 0.5);
  const gravelC = lightC.clone().lerp(rockC, 0.45);
  const sheenC = new THREE.Color(theme.skyHorizon);
  // Wet black loam between forest roots, so their worn crests stand out against it.
  const loamC = darkC.clone().multiplyScalar(0.55);
  const tmp = new THREE.Color();

  // zone: 0 racing-line core .. 4 loose tread edge, 5 soil margin, 6 worn verge, 7+ natural ground.
  const faceColor = (R: RibbonRow, zone: number, x: number, y: number, z: number, lat: number, s: number, out: THREE.Color): void => {
    const n = hash2(x * 3.17 + 1.3, z * 2.71);
    const n2 = hash2(x * 1.13 - 7, z * 4.9 + 2);
    if (zone >= 5) {
      colorAt(x, z, y, slopeAt(x, z), out);
      out.multiplyScalar(0.94 + hash2(x * 0.37, z * 0.53) * 0.12);
      if (zone === 5) {
        // Loose soil thrown off the tread, with the odd tuft holding on.
        tmp.copy(soilC);
        if (R.surface === 'mud') tmp.lerp(mudC, 0.5);
        else if (R.surface === 'rock') tmp.lerp(rockC, 0.35);
        out.lerpColors(tmp, out, n2 > 0.85 ? 0.85 : 0.1 + 0.3 * n);
      } else if (zone === 6) {
        if (R.bench >= 0.5) {
          if (R.cross * lat > 0) {
            // The cut bank: raw soil where the hill was dug away, broken rock showing through it.
            tmp.copy(soilC).lerp(rockC, 0.15 + 0.4 * n2 * n2).multiplyScalar(0.86 + 0.18 * n);
            out.lerp(tmp, 0.62 + 0.25 * n);
          } else {
            // The fill below: loose spoil, already greening over.
            out.lerp(soilC, 0.22 + 0.25 * n * n).lerp(lightC, 0.05);
          }
        } else {
          // Worn, trampled verge.
          out.lerp(soilC, 0.06 + 0.2 * n * n).lerp(lightC, 0.07);
        }
      }
      return;
    }

    if (R.surface === 'wood') {
      out.copy(woodC).multiplyScalar(0.9 + 0.2 * hash2(Math.floor(s / 0.6), 4.2));
      return;
    }
    if (R.surface === 'rock') {
      // Slabs: strongly varied facets, dirt packed into the joints, dust on top.
      out.copy(rockC).multiplyScalar(0.8 + n * 0.42);
      if (n2 < 0.2) out.lerp(darkC, 0.5);
      else if (n2 > 0.86) out.lerp(lightC, 0.3);
      if (zone === 4) out.lerp(dirtC, 0.4);
    } else if (R.surface === 'mud') {
      // Churned mud: dark wheel trench, wet facets catching the sky, drier crust at the edges.
      out.copy(mudC).multiplyScalar(0.9 + n * 0.2);
      if (zone === 0) out.multiplyScalar(0.8);
      else if (zone === 1 && n2 > 0.5) out.multiplyScalar(0.86);
      if (zone <= 3 && n > 0.74) out.lerp(sheenC, 0.05);
      if (zone === 4) out.lerp(dirtC, 0.45);
      else if (zone === 3) out.lerp(dirtC, 0.15);
    } else {
      out.copy(dirtC);
      if (zone === 0) out.lerp(darkC, 0.26 + 0.2 * valueNoise(s * 0.21, 3.3));
      else if (zone === 1) {
        // Packed shoulder of the line, with a faint second rut that comes and goes.
        const rut = valueNoise(s * 0.11 + (lat > 0 ? 40 : 0), 8.8) > 0.56 ? 0.2 : 0;
        out.lerp(darkC, 0.08 + rut);
      } else if (zone === 2) out.lerp(lightC, 0.14 + n * 0.08);
      else if (zone === 3) out.lerp(lightC, 0.34 + n * 0.14);
      else {
        out.lerp(lightC, 0.5 + n * 0.22);
        // Ragged edge: clods of dark soil, and tongues of the verge creeping in.
        if (n2 < 0.14) out.lerp(soilC, 0.6);
        else if (n2 > 0.9) {
          colorAt(x, z, y, slopeAt(x, z), tmp);
          out.lerp(tmp, 0.7);
        }
      }
      if (R.roots) {
        const f = R.roots;
        const hgt = f.height(clamp(s - f.s0, 0, f.len), lat, x, z);
        if (hgt > f.peak * 0.22) out.lerp(rootC, 0.8).multiplyScalar(0.95 + n * 0.16);
        else out.lerp(darkC, 0.34);
      }
      if (R.rocky > 0) {
        // A rock garden: the tread is rock dust and broken stone between the blocks.
        out.lerp(gravelC, R.rocky * (0.35 + 0.2 * n));
        if (n2 > 0.72) out.lerp(rockC, R.rocky * 0.45);
      }
      if (R.rooty > 0) {
        const under = floorAt(x, z);
        if (under > 0) out.lerp(loamC, R.rooty * under * (zone <= 2 ? 0.62 : 0.45));
        else out.lerp(darkC, R.rooty * (zone <= 2 ? 0.3 : 0.18));
      }
      if (R.damp > 0) out.lerp(dampC, R.damp * (zone <= 2 ? 0.5 : 0.26));
      if (R.bumps > 0.002 && zone <= 3) {
        // Braking bumps: scuffed pale crests, dark troughs where the tyres skid.
        const w = brakeBump(s, lat, pts[clamp(Math.round(s / trail.ds), 0, pts.length - 1)].halfW);
        const k = Math.min(1, R.bumps / 0.04);
        if (w < 0.35) out.lerp(darkC, 0.45 * k);
        else if (w > 0.7) out.lerp(lightC, 0.4 * k);
      }
      if (R.brake > 0 && zone <= 2) {
        // Braking bumps: dark troughs on the line, pale crests spilling a little wider.
        if (Math.sin(s * 2.513) > 0) {
          if (zone <= 1) out.lerp(darkC, R.brake * 0.24);
        } else out.lerp(lightC, R.brake * (zone === 2 ? 0.1 : 0.2));
      }
      out.multiplyScalar(0.96 + n * 0.09);
    }
    if (R.land > 0) out.lerp(darkC, R.land * (zone <= 1 ? 0.5 : zone <= 3 ? 0.34 : 0.14));
    // Take-off faces are scuffed pale across the full width so jumps read from a distance.
    if (R.lip > 0) out.lerp(lightC, R.lip * 0.74).multiplyScalar(1 + R.lip * 0.06);
  };

  const quads = (nRows - 1) * (cols - 1);
  let pos = new Float32Array(quads * 18);
  let col = new Float32Array(quads * 18);
  // Per corner: metres from the centre line and distance along the trail (tyre lines in the shader).
  const tuv = new Float32Array(quads * 12);
  const fc = new THREE.Color();
  let o = 0;
  const face = (a: number, b: number, c: number, r: number, zone: number): void => {
    const R = rowData[r];
    const cx = (px[a] + px[b] + px[c]) / 3;
    const cy = (py[a] + py[b] + py[c]) / 3;
    const cz = (pz[a] + pz[b] + pz[c]) / 3;
    const lat = (plat[a] + plat[b] + plat[c]) / 3;
    const s = (rows[Math.floor(a / cols)] + rows[Math.floor(b / cols)] + rows[Math.floor(c / cols)]) / 3;
    // A bench trail has one more column per side: away from the bench, the band it adds is still verge.
    faceColor(R, benchTrail && zone >= 7 && R.bench < 0.5 ? zone - 1 : zone, cx, cy, cz, lat, s, fc);
    const vs = [a, b, c];
    for (let i = 0; i < 3; i++) {
      const v = vs[i];
      pos[o] = px[v];
      pos[o + 1] = py[v];
      pos[o + 2] = pz[v];
      col[o] = fc.r;
      col[o + 1] = fc.g;
      col[o + 2] = fc.b;
      tuv[(o / 3) * 2] = R.surface === 'wood' ? 99 : plat[v];
      tuv[(o / 3) * 2 + 1] = rows[Math.floor(v / cols)];
      o += 3;
    }
  };
  for (let r = 0; r < nRows - 1; r++) {
    for (let k = 0; k < cols - 1; k++) {
      const a = r * cols + k;
      const b = a + 1;
      const c2 = a + cols;
      const d = c2 + 1;
      const zone = k >= mid ? k - mid : mid - 1 - k;
      if (zone <= 4 && rowSplit[r] >= 0 && rowSplit[r] === rowSplit[r + 1]) continue;
      // Each triangle takes its along-trail character from the row that owns two of its corners.
      if ((r + k) & 1) {
        face(a, d, c2, r + 1, zone);
        face(a, b, d, r, zone);
      } else {
        face(a, b, c2, r, zone);
        face(b, d, c2, r + 1, zone);
      }
    }
  }
  if (trail.splits.length) {
    const extra = buildSplitTread(trail, theme, rows, rowData, rowSplit, sample, edgeLat, faceColor);
    const p2 = new Float32Array(o + extra.pos.length);
    p2.set(pos.subarray(0, o));
    p2.set(extra.pos, o);
    const c2 = new Float32Array(o + extra.col.length);
    c2.set(col.subarray(0, o));
    c2.set(extra.col, o);
    pos = p2;
    col = c2;
  } else if (o < pos.length) {
    pos = pos.slice(0, o);
    col = col.slice(0, o);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // Split lanes (appended after the main tread) carry no tyre lines: 99 is outside any tread.
  const trailUv = new Float32Array((pos.length / 3) * 2).fill(99);
  trailUv.set(tuv.subarray(0, (o / 3) * 2));
  geo.setAttribute('trailUv', new THREE.BufferAttribute(trailUv, 2));
  soften(geo, 0.6);
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
  });
  groundLook(mat, { tracks: true, facet: [0.3, 1], rock: (theme.look?.rock ?? 0.5) * 0.6 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

/**
 * Tread for a split corridor: two lanes and the planted island between them, each lane with its own
 * surface, lip scuffs and landing marks. The outermost columns use the main ribbon's ragged-edge
 * formula, so the verge faces of the main ribbon meet this mesh exactly.
 */
function buildSplitTread(
  trail: Trail,
  theme: ZoneTheme,
  rows: number[],
  rowData: RibbonRow[],
  rowSplit: Int16Array,
  sample: (x: number, z: number) => TerrainSample,
  edgeLat: (s: number, side: number, hw: number, bench?: number) => number,
  faceColor: (R: RibbonRow, zone: number, x: number, y: number, z: number, lat: number, s: number, out: THREE.Color) => void
): { pos: number[]; col: number[] } {
  const pos: number[] = [];
  const col: number[] = [];
  const pal = theme.palette;
  const lightC = new THREE.Color(pal.dirtLight);
  const darkC = new THREE.Color(pal.dirtDark);
  const accentC = new THREE.Color(theme.accent);
  // The hard lane is fresh-cut, pale and a touch warm; the safe lane is darker, worn-in loam.
  const hardTint = lightC.clone().lerp(accentC, 0.22);
  const islandTint = new THREE.Color(0x4f7a32);
  const laneU = [0.9, 0.75, 0.58, 0.42, 0.27, 0.13, 0];
  const out = new THREE.Color();
  const turf = new THREE.Color();

  for (const sp of trail.splits) {
    const rs: number[] = [];
    for (let r = 0; r < rows.length; r++) if (rowSplit[r] === sp.index) rs.push(r);
    if (rs.length < 2) continue;
    const laneFeats = trail.feats.filter((f) => f.split === sp.index);
    const nC = laneU.length * 2 + 7;
    const vx: number[] = [];
    const vy: number[] = [];
    const vz: number[] = [];
    const vl: number[] = [];
    const geo: { ih: number; hw: number; c: number; r: number }[] = [];
    const laneRows: [RibbonRow, RibbonRow][] = [];

    for (const r of rs) {
      const s = rows[r];
      const g = trail.splitGeom(sp, s);
      geo.push(g);
      const lats: number[] = [edgeLat(s, -1, g.hw, rowData[r].bench)];
      for (const u of laneU) lats.push(-(g.ih + (g.hw - g.ih) * u));
      lats.push(-g.ih * 0.72, -g.ih * 0.36, 0, g.ih * 0.36, g.ih * 0.72);
      for (let k = laneU.length - 1; k >= 0; k--) lats.push(g.ih + (g.hw - g.ih) * laneU[k]);
      lats.push(edgeLat(s, 1, g.hw, rowData[r].bench));
      const pose = trail.poseAt(s);
      for (const lat of lats) {
        const x = pose.x + pose.rx * lat;
        const z = pose.z + pose.rz * lat;
        vx.push(x);
        vy.push(sample(x, z).height);
        vz.push(z);
        vl.push(lat);
      }

      // Per-lane row character: surface, take-off scuff, landing darkening, roots.
      const base = rowData[r];
      const pair: RibbonRow[] = [];
      for (const side of [-1, 1]) {
        const lp = trail.poseAt(s, side * g.c);
        const loc = trail.locate(lp.x, lp.z, 12);
        const surf = loc ? trail.surfaceAt(loc) : base.surface;
        let lip = 0;
        let land = 0;
        let roots: TrailFeature | null = null;
        for (const f of laneFeats) {
          if (f.lane !== side) continue;
          const d = s - f.s0;
          if (f.lipAt !== undefined) {
            const lipS = f.s0 + f.lipAt;
            if (s <= lipS + 0.05) lip = Math.max(lip, smoothstep(lipS - 2.4, lipS - 0.3, s));
          }
          if (d < 0 || d > f.len) continue;
          if (f.kind === 'roots') {
            if (f.rough === undefined) roots = f;
            continue;
          }
          if (f.kind === 'rocks' || f.kind === 'mud' || f.kind === 'log') continue;
          if (f.lipAt !== undefined && d <= f.lipAt + 0.05) continue;
          const d0 = Math.max(0, d - 0.4);
          const d1 = Math.min(f.len, d + 0.4);
          if (d1 - d0 < 0.1) continue;
          const fall = (f.height(d0, side * g.c, lp.x, lp.z) - f.height(d1, side * g.c, lp.x, lp.z)) / (d1 - d0);
          land = Math.max(land, smoothstep(0.05, 0.28, fall) * (f.kind === 'rollers' ? 0.5 : 1));
        }
        // A rough piece in this lane tints this lane's tread.
        let rocky = 0;
        let rooty = 0;
        for (const rp of trail.roughs) {
          if (rp.lane !== side || rp.split !== sp.index) continue;
          const w = smoothstep(rp.s0 - 2, rp.s0 + 1, s) * (1 - smoothstep(rp.s0 + rp.len - 1, rp.s0 + rp.len + 2, s));
          if (rp.kind === 'rocks') rocky = Math.max(rocky, w);
          else rooty = Math.max(rooty, w);
        }
        pair.push({ s, surface: surf === 'grass' && g.r < 0.3 ? base.surface : surf, lip, land, damp: base.damp * 0.6, brake: 0, roots, bench: base.bench, cross: base.cross, rocky, rooty, bumps: 0 });
      }
      laneRows.push([pair[0], pair[1]]);
    }

    const hardSide = sp.hard === 'left' ? -1 : 1;
    const face = (a: number, b: number, c: number, ri: number): void => {
      const cx = (vx[a] + vx[b] + vx[c]) / 3;
      const cy = (vy[a] + vy[b] + vy[c]) / 3;
      const cz = (vz[a] + vz[b] + vz[c]) / 3;
      const lat = (vl[a] + vl[b] + vl[c]) / 3;
      const s = rows[rs[ri]];
      const g = geo[ri];
      if (g.ih > 0.3 && Math.abs(lat) < g.ih - 0.12) {
        // Planted island: natural ground, a little lusher than the hillside around it.
        faceColor(rowData[rs[ri]], 7, cx, cy, cz, lat, s, out);
        out.lerp(islandTint, 0.18).multiplyScalar(0.92);
      } else {
        const side = lat < 0 ? -1 : 1;
        const half = Math.max(0.3, (g.hw - g.ih) / 2);
        const rel = Math.abs(lat - side * g.c) / half;
        const zone = rel < 0.22 ? 0 : rel < 0.45 ? 1 : rel < 0.68 ? 2 : rel < 0.88 ? 3 : 4;
        const R = laneRows[ri][side < 0 ? 0 : 1];
        faceColor(R, zone, cx, cy, cz, lat, s, out);
        if (R.surface === 'grass') {
          // Worn grass roll-around: flattened turf with a dirt rut down the middle.
          faceColor(R, 7, cx, cy, cz, lat, s, turf);
          out.lerp(turf, zone <= 1 ? 0.35 : 0.7);
        }
        const w = smoothstep(0.15, 0.6, g.r);
        if (side === hardSide) out.lerp(hardTint, 0.3 * w);
        else out.lerp(darkC, 0.16 * w);
      }
      for (const v of [a, b, c]) {
        pos.push(vx[v], vy[v], vz[v]);
        col.push(out.r, out.g, out.b);
      }
    };
    for (let ri = 0; ri < rs.length - 1; ri++) {
      for (let k = 0; k < nC - 1; k++) {
        const a = ri * nC + k;
        const b = a + 1;
        const c2 = a + nC;
        const d = c2 + 1;
        if ((ri + k) & 1) {
          face(a, d, c2, ri + 1);
          face(a, b, d, ri);
        } else {
          face(a, b, c2, ri);
          face(b, d, c2, ri + 1);
        }
      }
    }
  }
  return { pos, col };
}

function buildFarTerrain(
  theme: ZoneTheme,
  seed: number,
  b: { minX: number; maxX: number; minZ: number; maxZ: number },
  natural: (x: number, z: number) => number,
  colorAt: (x: number, z: number, h: number, slope: number, out: THREE.Color) => void
): THREE.Mesh {
  const cell = 26;
  const reach = 760;
  const x0 = b.minX - reach;
  const z0 = b.minZ - reach;
  const nx = Math.ceil((b.maxX - b.minX + reach * 2) / cell);
  const nz = Math.ceil((b.maxZ - b.minZ + reach * 2) / cell);
  const vx = nx + 1;
  const hts = new Float32Array(vx * (nz + 1));
  const xs = new Float32Array(vx * (nz + 1));
  const zs = new Float32Array(vx * (nz + 1));
  const inside = new Uint8Array(vx * (nz + 1));
  const tp = theme.terrain;
  for (let iz = 0; iz <= nz; iz++) {
    for (let ix = 0; ix <= nx; ix++) {
      const k = iz * vx + ix;
      const x = x0 + ix * cell + (hash2(ix + seed, iz) - 0.5) * cell * 0.55;
      const z = z0 + iz * cell + (hash2(ix, iz - seed) - 0.5) * cell * 0.55;
      xs[k] = x;
      zs[k] = z;
      const out = Math.max(b.minX - x, x - b.maxX, b.minZ - z, z - b.maxZ);
      let h = natural(clamp(x, b.minX - 400, b.maxX + 400), clamp(z, b.minZ - 400, b.maxZ + 400));
      // Big-mountain relief grows with distance from the playable area.
      const grow = smoothstep(0, 520, out);
      h += tp.farRelief * grow * (ridged(x + seed * 5, z, 420, 5) - 0.32) * 2.2;
      h += tp.farRise * grow * grow;
      if (out < -cell) {
        inside[k] = 1;
        h -= 14;
      } else {
        h -= 2.2;
      }
      hts[k] = h;
    }
  }

  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  const haze = new THREE.Color(theme.fogColor);
  const tri = (a: number, b2: number, d: number): void => {
    if (inside[a] && inside[b2] && inside[d]) return;
    const cx = (xs[a] + xs[b2] + xs[d]) / 3;
    const cz = (zs[a] + zs[b2] + zs[d]) / 3;
    const e1y = hts[b2] - hts[a];
    const e2y = hts[d] - hts[a];
    const e1x = xs[b2] - xs[a];
    const e1z = zs[b2] - zs[a];
    const e2x = xs[d] - xs[a];
    const e2z = zs[d] - zs[a];
    const nxn = e1y * e2z - e1z * e2y;
    const nyn = e1z * e2x - e1x * e2z;
    const nzn = e1x * e2y - e1y * e2x;
    const slope = Math.hypot(nxn, nzn) / Math.max(1e-5, Math.abs(nyn));
    colorAt(cx, cz, (hts[a] + hts[b2] + hts[d]) / 3, slope * 0.8, c);
    // Bake a little aerial perspective in so far ridges separate from near ones.
    const out = Math.max(b.minX - cx, cx - b.maxX, b.minZ - cz, cz - b.maxZ);
    c.lerp(haze, smoothstep(120, 760, out) * 0.35);
    const j = 0.93 + hash2(cx * 0.11, cz * 0.13) * 0.14;
    for (const v of [a, b2, d]) {
      pos.push(xs[v], hts[v], zs[v]);
      col.push(c.r * j, c.g * j, c.b * j);
    }
  };
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const v00 = iz * vx + ix;
      const v10 = v00 + 1;
      const v01 = v00 + vx;
      const v11 = v01 + 1;
      if ((ix + iz) & 1) {
        tri(v00, v01, v11);
        tri(v00, v11, v10);
      } else {
        tri(v00, v01, v10);
        tri(v10, v01, v11);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  soften(geo, 0.5);
  const farMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  groundLook(farMat, { far: true, facet: [0.55, 1], bump: 0, rock: theme.look?.rock });
  const mesh = new THREE.Mesh(geo, farMat);
  mesh.matrixAutoUpdate = false;
  return mesh;
}
