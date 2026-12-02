import * as THREE from 'three';
import { SurfaceType } from '../types';
import { clamp, fbm, hash2, lerp, ridged, smoothstep } from './noise';
import { ZoneTheme } from './Themes';
import { Trail, TrailLocation } from './Trail';

/** Width of the blend between the sculpted trail and the natural hillside. */
export const SHOULDER = 3.6;
/** How far the high-detail trail mesh reaches beyond the trail edge. */
export const RIBBON_EXT = 4.8;

export interface TerrainSample {
  height: number;
  surface: SurfaceType;
  onTrail: boolean;
  trailS: number;
  trailLat: number;
  trailDist: number;
}

export interface Terrain {
  mesh: THREE.Mesh;
  ribbon: THREE.Mesh;
  farMesh: THREE.Mesh;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  /** Analytic-exact ground height used by BOTH rendering and physics. */
  sample: (x: number, z: number) => TerrainSample;
  heightAt: (x: number, z: number) => number;
  /** Natural hillside only (ignores trail sculpting) — for scenery placement. */
  naturalHeight: (x: number, z: number) => number;
  slopeAt: (x: number, z: number) => number;
  colorAt: (x: number, z: number, h: number, slope: number, out: THREE.Color) => void;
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

export function buildTerrain(trail: Trail, theme: ZoneTheme, seed: number): Terrain {
  const pts = trail.pts;
  const tp = theme.terrain;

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
  const gx = clamp((sxy * szz - szy * sxz) / det, -0.22, 0.22);
  const gz = clamp((szy * sxx - sxy * sxz) / det, -0.22, 0.22);
  const planeH = (x: number, z: number): number => my + gx * (x - mx) + gz * (z - mz);

  // ---- natural hillside: follows the trail nearby, becomes mountains / drop-offs far away ---
  const natural = (x: number, z: number): number => {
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
      hSum += w * (p.y + tilt);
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
        gLow[k] = 0.95 * (1 - smoothstep(hw + 1.4, hw + RIBBON_EXT, loc.dist));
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

  const sampleLoc = (x: number, z: number, loc: TrailLocation | null): TerrainSample => {
    const nat = naturalHeight(x, z);
    if (!loc) {
      return { height: nat, surface: theme.offTrailSurface, onTrail: false, trailS: -1, trailLat: 0, trailDist: 99 };
    }
    const hw = trail.halfWidthAt(loc);
    if (loc.dist >= hw + SHOULDER) {
      return {
        height: nat,
        surface: theme.offTrailSurface,
        onTrail: false,
        trailS: loc.s,
        trailLat: loc.lat,
        trailDist: loc.dist,
      };
    }
    const th = trail.heightAt(loc, x, z);
    const w = smoothstep(hw, hw + SHOULDER, loc.dist);
    const on = loc.dist <= hw + 0.25;
    return {
      height: lerp(th, nat, w),
      surface: on ? trail.surfaceAt(loc) : theme.offTrailSurface,
      onTrail: on,
      trailS: loc.s,
      trailLat: loc.lat,
      trailDist: loc.dist,
    };
  };

  const sample = (x: number, z: number): TerrainSample => sampleLoc(x, z, trail.locate(x, z, 12));
  const heightAt = (x: number, z: number): number => sample(x, z).height;

  const slopeAt = (x: number, z: number): number => {
    const e = 1.6;
    const dx = (naturalHeight(x + e, z) - naturalHeight(x - e, z)) / (2 * e);
    const dz = (naturalHeight(x, z + e) - naturalHeight(x, z - e)) / (2 * e);
    return Math.hypot(dx, dz);
  };

  // ---- colours --------------------------------------------------------------------------------
  const pal = theme.palette;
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

    // Bare rock on steep faces.
    const rock = smoothstep(tp.rockSlope, tp.rockSlope + 0.28, slope + (fine - 0.5) * 0.12);
    if (rock > 0) {
      pick(pal.rock, clamp(fine * 0.7 + (fbm(x, z + 9, 18, 2) * 0.5 + 0.5) * 0.4, 0, 1), tmpB);
      out.lerp(tmpB, rock);
    }

    // Snow above the snow line, clinging to flatter ground.
    if (tp.snowLine !== undefined) {
      const s = smoothstep(tp.snowLine - 6, tp.snowLine + 10, h + fbm(x, z, 30, 2) * 7) * (1 - smoothstep(0.55, 0.95, slope));
      if (s > 0) {
        tmpB.setHex(pal.snow ?? 0xf3f6fa);
        out.lerp(tmpB, s);
      }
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
  geo.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, flatShading: true });
  const mesh = new THREE.Mesh(geo, terrainMat);
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;

  // ---- trail ribbon: fine mesh that carries the sculpted tread, berms and jumps ----------------
  const ribbon = buildRibbon(trail, theme, sample, colorAt, slopeAt);

  // ---- far terrain: coarse mountains out to the horizon ------------------------------------------
  const farMesh = buildFarTerrain(theme, seed, { minX, maxX, minZ, maxZ }, natural, colorAt);

  return { mesh, ribbon, farMesh, bounds: { minX, maxX, minZ, maxZ }, sample, heightAt, naturalHeight, slopeAt, colorAt };
}

function buildRibbon(
  trail: Trail,
  theme: ZoneTheme,
  sample: (x: number, z: number) => TerrainSample,
  colorAt: (x: number, z: number, h: number, slope: number, out: THREE.Color) => void,
  slopeAt: (x: number, z: number) => number
): THREE.Mesh {
  // Row positions: regular spacing plus every feature corner so lips and drops stay crisp.
  const rowS: number[] = [];
  for (let s = 0; s <= trail.length; s += 1.25) rowS.push(s);
  rowS.push(trail.length);
  for (const f of trail.feats) {
    for (const b of f.breaks) rowS.push(clamp(f.s0 + b, 0, trail.length));
    rowS.push(f.s0, f.s0 + f.len);
  }
  rowS.sort((a, b) => a - b);
  const rows: number[] = [];
  for (const s of rowS) {
    if (rows.length === 0 || s - rows[rows.length - 1] > 0.045) rows.push(s);
  }

  // Lateral stations as (multiple of half-width, extra metres). Last entry is a buried skirt.
  const stations: [number, number, number][] = [
    [0, 0, 0],
    [0.34, 0, 0],
    [0.68, 0, 0],
    [1, 0, 0],
    [1, 0.7, 0],
    [1, 1.7, 0],
    [1, 2.9, 0],
    [1, RIBBON_EXT, 0],
    [1, RIBBON_EXT + 1.6, -0.75],
  ];
  const lats: [number, number, number][] = [];
  for (let i = stations.length - 1; i >= 1; i--) lats.push([-stations[i][0], -stations[i][1], stations[i][2]]);
  for (const st of stations) lats.push(st);
  const cols = lats.length;

  const pos = new Float32Array(rows.length * cols * 3);
  const col = new Float32Array(rows.length * cols * 3);
  const pal = theme.palette;
  const dirt = new THREE.Color();
  const grass = new THREE.Color();
  const tmp = new THREE.Color();
  const surfCol = (surface: SurfaceType, n: number, edge: number, out: THREE.Color): void => {
    if (surface === 'mud') out.setHex(pal.mud);
    else if (surface === 'rock') out.setHex(pal.trailRock);
    else if (surface === 'wood') out.setHex(0x9a6b3c);
    else out.setHex(pal.dirt);
    tmp.setHex(pal.dirtDark);
    out.lerp(tmp, clamp(edge * 0.75 + (n - 0.5) * 0.5, 0, 1));
  };

  const lipAt = (sRow: number): number => {
    let f = 0;
    for (const ft of trail.feats) {
      if (ft.lipAt === undefined) continue;
      const lip = ft.s0 + ft.lipAt;
      if (sRow <= lip + 0.05) f = Math.max(f, smoothstep(lip - 2.4, lip - 0.3, sRow));
    }
    return f;
  };

  for (let r = 0; r < rows.length; r++) {
    const pose = trail.poseAt(rows[r]);
    const lipGlow = lipAt(rows[r]);
    for (let k = 0; k < cols; k++) {
      const [m, extra, drop] = lats[k];
      const lat = m * pose.halfW + extra;
      const x = pose.x + pose.rx * lat;
      const z = pose.z + pose.rz * lat;
      const g = sample(x, z);
      const idx = (r * cols + k) * 3;
      pos[idx] = x;
      pos[idx + 1] = g.height + drop;
      pos[idx + 2] = z;

      const n = hash2(Math.floor(x * 1.3), Math.floor(z * 1.3));
      const frac = Math.abs(lat) / pose.halfW;
      colorAt(x, z, g.height, slopeAt(x, z), grass);
      if (frac <= 1.001) {
        surfCol(g.surface === theme.offTrailSurface ? 'dirt' : g.surface, n, Math.pow(frac, 2.4) * 0.55, dirt);
        // Worn-in racing line: paler through the middle.
        tmp.setHex(pal.dirtLight);
        dirt.lerp(tmp, Math.max(0, 0.42 - frac * 0.75) * (0.6 + n * 0.5));
        // Take-off faces are packed pale so jumps read from a distance.
        if (lipGlow > 0) dirt.lerp(tmp, lipGlow * 0.7);
      } else {
        surfCol('dirt', n, 0.75, dirt);
        const t = smoothstep(0, 1.9, Math.abs(lat) - pose.halfW + (n - 0.5) * 0.7);
        dirt.lerp(grass, t);
      }
      col[idx] = dirt.r;
      col[idx + 1] = dirt.g;
      col[idx + 2] = dirt.b;
    }
  }

  const index: number[] = [];
  for (let r = 0; r < rows.length - 1; r++) {
    for (let k = 0; k < cols - 1; k++) {
      const a = r * cols + k;
      const b = a + 1;
      const c2 = a + cols;
      const d = c2 + 1;
      if ((r + k) & 1) index.push(a, d, c2, a, b, d);
      else index.push(a, b, c2, b, d, c2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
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
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true })
  );
  mesh.matrixAutoUpdate = false;
  return mesh;
}
