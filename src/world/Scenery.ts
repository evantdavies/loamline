import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, fbm, hash2, makeRng } from './noise';
import { Terrain } from './Terrain';
import { PropKind, ZoneTheme } from './Themes';
import { Trail } from './Trail';
import type { SolidObstacle } from './ZoneStructures';

// ---------------------------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------------------------

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();

function xf(px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 {
  E.set(rx, ry, rz);
  Q.setFromEuler(E);
  return new THREE.Matrix4().compose(V.set(px, py, pz), Q, S.set(sx, sy, sz));
}

/** Bake a transform + flat colour into a geometry (non-indexed so facets stay crisp). */
export function part(geo: THREE.BufferGeometry, color: number | THREE.Color, m?: THREE.Matrix4): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (m) g.applyMatrix4(m);
  const c = color instanceof THREE.Color ? color : new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  return g;
}

export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false)!;
  g.computeVertexNormals();
  for (const p of parts) p.dispose();
  return g;
}

/** Knock a low-poly solid out of true so no two rocks / canopies look machined. */
function jitter(geo: THREE.BufferGeometry, amount: number, seed: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // Hash on the position so shared corners move together and the solid stays closed.
    const k = Math.round(x * 53.1) * 7.13 + Math.round(y * 53.1) * 3.71 + Math.round(z * 53.1) * 1.93 + seed;
    p.setXYZ(
      i,
      x + (hash2(k, 1.7) - 0.5) * amount,
      y + (hash2(k, 5.3) - 0.5) * amount,
      z + (hash2(k, 9.1) - 0.5) * amount
    );
  }
  return g;
}

const grey = (v: number): THREE.Color => new THREE.Color(v, v, v);

interface PropGeo {
  /** Tinted per instance (foliage). */
  foliage: THREE.BufferGeometry | null;
  /** Untinted (trunks, stems). */
  trunk: THREE.BufferGeometry | null;
  /** Collision radius at scale 1 (0 = none). */
  radius: number;
  height: number;
}

function conifer(tiers: number, baseR: number, height: number, trunkH: number, droop: number, seed: number): PropGeo {
  const foliage: THREE.BufferGeometry[] = [];
  const canopyH = height - trunkH;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1 || 1);
    const r = baseR * (1 - t * 0.72);
    const h = (canopyH / tiers) * (1.75 - t * 0.35);
    const y = trunkH + (canopyH * i) / tiers + h * 0.5 - droop;
    // Upper tiers sit inside the tier below, so their base caps are never seen.
    const cone = jitter(new THREE.ConeGeometry(r, h, 7, 1, i > 0), r * 0.16, seed + i * 3);
    foliage.push(
      part(cone, grey(0.66 + t * 0.34), xf((hash2(seed, i) - 0.5) * 0.18, y, (hash2(i, seed) - 0.5) * 0.18, 0, i * 0.9))
    );
  }
  const trunk = part(
    new THREE.CylinderGeometry(baseR * 0.07, baseR * 0.13, trunkH + canopyH * 0.35, 5, 1),
    0x4f3520,
    xf(0, (trunkH + canopyH * 0.35) * 0.5 - 0.2, 0)
  );
  return { foliage: merge(foliage), trunk: merge([trunk]), radius: baseR * 0.14 + 0.1, height };
}

function blobTree(trunkH: number, trunkR: number, trunkColor: number, blobs: [number, number, number, number][], seed: number): PropGeo {
  const foliage = blobs.map(([x, y, z, r], i) =>
    part(
      jitter(new THREE.IcosahedronGeometry(r, 0), r * 0.3, seed + i * 5),
      grey(0.72 + (y / (trunkH + 2)) * 0.28),
      xf(x, y, z, 0, i * 1.3, 0, 1, 0.82, 1)
    )
  );
  const trunk = part(new THREE.CylinderGeometry(trunkR * 0.6, trunkR, trunkH, 5, 1), trunkColor, xf(0, trunkH * 0.5 - 0.15, 0, 0, 0, 0.04));
  return { foliage: merge(foliage), trunk: merge([trunk]), radius: trunkR + 0.08, height: trunkH + 2 };
}

function buildProp(kind: PropKind): PropGeo {
  switch (kind) {
    case 'pine':
      return conifer(4, 2.0, 8.6, 1.5, 0.2, 11);
    case 'fir':
      return conifer(5, 1.8, 12.5, 1.9, 0.5, 23);
    case 'larch':
      return conifer(3, 1.5, 7.4, 1.8, 0.1, 37);
    case 'birch':
      return blobTree(
        4.4,
        0.13,
        0xe9e4d8,
        [
          [0.1, 4.6, 0, 1.25],
          [-0.7, 3.8, 0.4, 0.95],
          [0.75, 3.7, -0.35, 0.9],
          [0, 5.5, 0.1, 0.85],
        ],
        41
      );
    case 'juniper':
      return blobTree(
        1.5,
        0.2,
        0x6b5440,
        [
          [0, 2.0, 0, 1.2],
          [0.75, 1.6, 0.3, 0.85],
          [-0.65, 1.7, -0.4, 0.8],
        ],
        53
      );
    case 'snag': {
      const wood = 0x8a7a68;
      const parts = [
        part(new THREE.CylinderGeometry(0.07, 0.24, 6.2, 5, 1), wood, xf(0, 3.0, 0, 0, 0, 0.05)),
        part(new THREE.CylinderGeometry(0.03, 0.08, 1.8, 4, 1), wood, xf(0.55, 4.0, 0, 0, 0, -0.95)),
        part(new THREE.CylinderGeometry(0.03, 0.07, 1.4, 4, 1), wood, xf(-0.4, 4.9, 0.2, 0.3, 0, 0.85)),
        part(new THREE.CylinderGeometry(0.02, 0.06, 1.1, 4, 1), wood, xf(0.1, 3.1, -0.4, -0.9, 0, 0.1)),
      ];
      return { foliage: null, trunk: merge(parts), radius: 0.3, height: 6 };
    }
    case 'bush':
      return {
        foliage: merge([
          part(jitter(new THREE.IcosahedronGeometry(0.62, 0), 0.2, 61), grey(0.8), xf(0, 0.38, 0, 0, 0, 0, 1, 0.75, 1)),
          part(jitter(new THREE.IcosahedronGeometry(0.44, 0), 0.16, 67), grey(1), xf(0.48, 0.3, 0.2, 0, 1, 0, 1, 0.75, 1)),
          part(jitter(new THREE.IcosahedronGeometry(0.38, 0), 0.14, 71), grey(0.9), xf(-0.4, 0.26, -0.25, 0, 2, 0, 1, 0.75, 1)),
        ]),
        trunk: null,
        radius: 0,
        height: 0.9,
      };
    case 'sage':
      return {
        foliage: merge([
          part(jitter(new THREE.IcosahedronGeometry(0.42, 0), 0.18, 73), grey(0.85), xf(0, 0.22, 0, 0, 0, 0, 1.2, 0.7, 1)),
          part(jitter(new THREE.IcosahedronGeometry(0.3, 0), 0.14, 79), grey(1), xf(0.3, 0.2, 0.18, 0, 1, 0, 1.1, 0.7, 1)),
        ]),
        trunk: null,
        radius: 0,
        height: 0.5,
      };
    case 'yucca': {
      const spikes: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const tilt = 0.5 + hash2(i, 3) * 0.6;
        spikes.push(
          part(
            new THREE.ConeGeometry(0.07, 0.85, 3, 1),
            grey(0.75 + hash2(i, 7) * 0.25),
            xf(Math.sin(a) * 0.2, 0.36, Math.cos(a) * 0.2, tilt * Math.cos(a), 0, -tilt * Math.sin(a))
          )
        );
      }
      spikes.push(part(new THREE.ConeGeometry(0.06, 0.9, 3, 1), grey(1), xf(0, 0.48, 0)));
      return { foliage: merge(spikes), trunk: null, radius: 0, height: 0.9 };
    }
    case 'fern': {
      const fronds: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + hash2(i, 1) * 0.5;
        const len = 0.6 + hash2(i, 2) * 0.35;
        const g = new THREE.BufferGeometry();
        // Arched frond: two triangles, tip drooping.
        g.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(
            [0, 0.02, -0.05, 0, 0.02, 0.05, len * 0.6, 0.34, 0.13, 0, 0.02, -0.05, len * 0.6, 0.34, 0.13, len * 0.6, 0.34, -0.13, len * 0.6, 0.34, -0.13, len * 0.6, 0.34, 0.13, len, 0.16, 0],
            3
          )
        );
        fronds.push(part(g, grey(0.78 + hash2(i, 5) * 0.22), xf(0, 0, 0, 0, a, 0)));
      }
      return { foliage: merge(fronds), trunk: null, radius: 0, height: 0.4 };
    }
  }
}

/** Cheap stand-ins for trees the rider never gets close to. */
function buildPropFar(kind: PropKind): PropGeo {
  const full = buildProp(kind);
  const h = full.height;
  full.foliage?.dispose();
  full.trunk?.dispose();
  if (kind === 'pine' || kind === 'fir' || kind === 'larch') {
    const r = kind === 'fir' ? 1.75 : kind === 'larch' ? 1.5 : 2.0;
    const trunkH = kind === 'fir' ? 1.9 : 1.5;
    const canopy = h - trunkH;
    return {
      foliage: merge([
        part(new THREE.ConeGeometry(r, canopy * 0.66, 5, 1), grey(0.72), xf(0, trunkH + canopy * 0.33, 0)),
        part(new THREE.ConeGeometry(r * 0.62, canopy * 0.6, 5, 1), grey(0.95), xf(0, trunkH + canopy * 0.7, 0, 0, 0.6)),
      ]),
      trunk: merge([part(new THREE.CylinderGeometry(r * 0.08, r * 0.12, trunkH + 0.6, 4, 1), 0x4f3520, xf(0, trunkH * 0.5, 0))]),
      radius: full.radius,
      height: h,
    };
  }
  if (kind === 'birch' || kind === 'juniper') {
    const top = kind === 'birch' ? 4.6 : 1.9;
    const r = kind === 'birch' ? 1.5 : 1.3;
    return {
      foliage: merge([part(jitter(new THREE.IcosahedronGeometry(r, 0), r * 0.3, 97), grey(0.86), xf(0, top, 0, 0, 0, 0, 1, 0.85, 1))]),
      trunk: merge([part(new THREE.CylinderGeometry(0.09, 0.14, top, 4, 1), kind === 'birch' ? 0xe9e4d8 : 0x6b5440, xf(0, top * 0.5, 0))]),
      radius: full.radius,
      height: h,
    };
  }
  return buildProp(kind);
}

function rockGeo(seed: number): THREE.BufferGeometry {
  const base = seed % 2 === 0 ? new THREE.DodecahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0);
  const g = part(jitter(base, 0.42, seed * 13.7), 0xffffff, xf(0, 0.22, 0, 0, 0, 0, 1.15, 0.7, 0.95));
  g.computeVertexNormals();
  return g;
}

function grassGeo(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + hash2(i, 11) * 0.8;
    const lean = 0.06 + hash2(i, 13) * 0.12;
    const h = 0.16 + hash2(i, 17) * 0.16;
    const w = 0.035;
    const cx = Math.sin(a) * 0.05;
    const cz = Math.cos(a) * 0.05;
    const px = Math.cos(a) * w;
    const pz = -Math.sin(a) * w;
    const A = [cx - px, 0, cz - pz];
    const B = [cx + px, 0, cz + pz];
    const C = [cx + Math.sin(a) * lean, h, cz + Math.cos(a) * lean];
    // Both windings, so blades are visible from either side without back-face lighting artefacts.
    pos.push(...A, ...B, ...C, ...B, ...A, ...C);
    for (let k = 0; k < 2; k++) col.push(0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 1, 1, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Up-facing normals so tufts take the ground's lighting instead of flickering as they turn.
  const nrm = new Float32Array(pos.length);
  for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  return g;
}

function flowerGeo(): THREE.BufferGeometry {
  const head = part(new THREE.OctahedronGeometry(0.05, 0), 0xffffff, xf(0, 0.25, 0, 0, 0.4, 0, 1, 0.75, 1));
  const stem = part(new THREE.CylinderGeometry(0.006, 0.009, 0.24, 3, 1), new THREE.Color(0.22, 0.42, 0.16), xf(0, 0.12, 0));
  return merge([head, stem]);
}

// ---------------------------------------------------------------------------------------------
// Instanced batches
// ---------------------------------------------------------------------------------------------

class Batch {
  private mats: number[] = [];
  private cols: number[] = [];
  public count = 0;

  public add(x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color?: THREE.Color, tiltX = 0, tiltZ = 0): void {
    E.set(tiltX, yaw, tiltZ);
    Q.setFromEuler(E);
    M.compose(V.set(x, y, z), Q, S.set(sx, sy, sz));
    for (let i = 0; i < 16; i++) this.mats.push(M.elements[i]);
    if (color) this.cols.push(color.r, color.g, color.b);
    else this.cols.push(1, 1, 1);
    this.count++;
  }

  public build(geo: THREE.BufferGeometry, mat: THREE.Material, cast: boolean, receive: boolean): THREE.InstancedMesh | null {
    if (this.count === 0) return null;
    const mesh = new THREE.InstancedMesh(geo, mat, this.count);
    mesh.instanceMatrix.array.set(this.mats);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.cols), 3);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.matrixAutoUpdate = false;
    mesh.computeBoundingSphere();
    return mesh;
  }
}

const tint = new THREE.Color();
function pickTint(tints: number[], r: number, vary = 0.1): THREE.Color {
  tint.setHex(tints[Math.floor(r * tints.length) % tints.length]);
  const v = 1 - vary + hash2(r * 91.7, 3.3) * vary * 2;
  tint.multiplyScalar(v);
  return tint;
}

function weighted<T extends { weight: number }>(list: T[], r: number): T {
  let total = 0;
  for (const e of list) total += e.weight;
  let acc = 0;
  for (const e of list) {
    acc += e.weight / total;
    if (r <= acc) return e;
  }
  return list[list.length - 1];
}

// ---------------------------------------------------------------------------------------------
// Scatter
// ---------------------------------------------------------------------------------------------

export interface KeepOut {
  x: number;
  z: number;
  r: number;
}

export function buildScenery(
  group: THREE.Group,
  trail: Trail,
  terrain: Terrain,
  theme: ZoneTheme,
  seed: number,
  obstacles: SolidObstacle[],
  keepOut: KeepOut[],
  waterY: number | undefined
): { windMaterials: THREE.Material[] } {
  const rng = makeRng(seed * 7919 + 13);
  const b = terrain.bounds;
  const windMaterials: THREE.Material[] = [];

  const blocked = (x: number, z: number, pad: number): boolean => {
    for (const k of keepOut) {
      const dx = x - k.x;
      const dz = z - k.z;
      const r = k.r + pad;
      if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  };

  const foliageMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, flatShading: true });
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, flatShading: true });
  addWind(foliageMat, 0.02, windMaterials);

  const propCache = new Map<string, PropGeo>();
  const propBatches = new Map<string, { foliage: Batch; trunk: Batch }>();
  const getProp = (kind: PropKind, far: boolean): { geo: PropGeo; batch: { foliage: Batch; trunk: Batch } } => {
    const key = far ? `${kind}:far` : kind;
    let geo = propCache.get(key);
    if (!geo) {
      geo = far ? buildPropFar(kind) : buildProp(kind);
      propCache.set(key, geo);
      propBatches.set(key, { foliage: new Batch(), trunk: new Batch() });
    }
    return { geo, batch: propBatches.get(key)! };
  };

  const place = (kind: PropKind, x: number, y: number, z: number, scale: number, tints: number[], r: number, solid: boolean, far = false): void => {
    const { geo, batch } = getProp(kind, far);
    const yaw = r * 37.7;
    const sy = scale * (0.9 + hash2(x, z) * 0.25);
    const lean = geo.radius > 0 ? 0.05 : 0.12;
    const tx = (hash2(z, x) - 0.5) * lean;
    const tz = (hash2(x * 2, z * 3) - 0.5) * lean;
    if (geo.foliage) batch.foliage.add(x, y, z, yaw, scale, sy, scale, pickTint(tints, r, 0.12), tx, tz);
    if (geo.trunk) batch.trunk.add(x, y, z, yaw, scale, sy, scale, undefined, tx, tz);
    if (solid && geo.radius > 0) {
      obstacles.push({ x, z, radius: geo.radius * scale, minY: y - 0.5, maxY: y + geo.height * sy, label: kind === 'snag' ? 'a dead tree' : 'a tree' });
    }
  };

  // ---- trees: grove noise makes clumps and clearings instead of an even carpet --------------------
  const treeStep = 5.4;
  for (let x = b.minX + 4; x < b.maxX - 4; x += treeStep) {
    for (let z = b.minZ + 4; z < b.maxZ - 4; z += treeStep) {
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      const px = x + (r1 - 0.5) * treeStep * 0.95;
      const pz = z + (r2 - 0.5) * treeStep * 0.95;
      const grove = fbm(px + seed * 11, pz - seed * 5, theme.groveScale, 3) - theme.groveBias;
      if (grove < 0) continue;
      if (r3 > theme.treeDensity * clamp(0.35 + grove * 2.6, 0, 1)) continue;

      const loc = trail.locate(px, pz, 50);
      let nearTrail = false;
      // Beyond ~45 m nobody can tell a detailed tree from a simple one — or see its shadow.
      const far = !loc || loc.dist > 45;
      if (far && r3 > theme.treeDensity * 0.7) continue;
      if (loc) {
        const hw = trail.halfWidthAt(loc);
        if (loc.dist < hw + 3.1) continue;
        nearTrail = loc.dist < hw + 22;
      }
      if (blocked(px, pz, 3)) continue;
      const slope = terrain.slopeAt(px, pz);
      if (slope > 0.95) continue;
      const y = terrain.naturalHeight(px, pz);
      if (waterY !== undefined && y < waterY + 0.5) continue;
      if (theme.terrain.snowLine !== undefined && y > theme.terrain.snowLine + 26) continue;

      const def = weighted(theme.trees, rng());
      const scale = 0.72 + rng() * 0.68;
      place(def.kind, px, y - 0.12, pz, scale, def.tint, rng(), nearTrail, far);
    }
  }

  // ---- understory & small rocks: only near the trail where the player can see them --------------
  const rockVariants = [rockGeo(1), rockGeo(2), rockGeo(3)];
  const rockBatches = [new Batch(), new Batch(), new Batch()];
  const underStep = 4.2;
  for (let x = b.minX + 20; x < b.maxX - 20; x += underStep) {
    for (let z = b.minZ + 20; z < b.maxZ - 20; z += underStep) {
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      const px = x + (r1 - 0.5) * underStep;
      const pz = z + (r2 - 0.5) * underStep;
      const loc = trail.locate(px, pz, 50);
      if (!loc) continue;
      const hw = trail.halfWidthAt(loc);
      if (loc.dist < hw + 1.0 || loc.dist > 52) continue;
      if (blocked(px, pz, 1.5)) continue;
      const y = terrain.naturalHeight(px, pz);
      if (waterY !== undefined && y < waterY + 0.3) continue;
      const slope = terrain.slopeAt(px, pz);

      if (r3 < theme.understoryDensity * 0.22 && slope < 0.8 && theme.understory.length) {
        const def = weighted(theme.understory, rng());
        place(def.kind, px, y - 0.04, pz, 0.7 + rng() * 0.7, def.tint, rng(), false);
      } else if (r3 > 1 - theme.rockDensity * 0.16) {
        const v = Math.floor(rng() * 3);
        const sc = 0.22 + rng() * rng() * 0.75;
        rockBatches[v].add(px, y - sc * 0.12, pz, rng() * 6.28, sc * (0.8 + rng() * 0.6), sc * (0.7 + rng() * 0.5), sc, pickTint(theme.rockTint, rng(), 0.1));
      }
    }
  }

  // ---- boulders: big, solid, and worth steering around --------------------------------------------
  const boulderStep = 15;
  for (let x = b.minX + 10; x < b.maxX - 10; x += boulderStep) {
    for (let z = b.minZ + 10; z < b.maxZ - 10; z += boulderStep) {
      const r1 = rng();
      const r2 = rng();
      const r3 = rng();
      if (r3 > theme.boulderDensity * 0.5) continue;
      const px = x + (r1 - 0.5) * boulderStep;
      const pz = z + (r2 - 0.5) * boulderStep;
      const loc = trail.locate(px, pz, 30);
      const sc = 1.1 + rng() * rng() * 2.6;
      let near = false;
      if (loc) {
        const hw = trail.halfWidthAt(loc);
        if (loc.dist < hw + 2.4 + sc) continue;
        near = loc.dist < hw + 24;
      }
      if (blocked(px, pz, 2 + sc)) continue;
      const y = terrain.naturalHeight(px, pz);
      if (waterY !== undefined && y < waterY) continue;
      const v = Math.floor(rng() * 3);
      rockBatches[v].add(px, y - sc * 0.25, pz, rng() * 6.28, sc * (0.9 + rng() * 0.5), sc * (0.75 + rng() * 0.5), sc, pickTint(theme.rockTint, rng(), 0.08));
      if (near) obstacles.push({ x: px, z: pz, radius: sc * 0.82, minY: y - 1, maxY: y + sc * 0.85, label: 'a boulder' });
    }
  }

  // ---- grass tufts along the trail edge -----------------------------------------------------------
  const grass = new Batch();
  const flowers = new Batch();
  if (theme.grassDensity > 0) {
    for (let s = 2; s < trail.length - 1; s += 0.9) {
      const pose = trail.poseAt(s);
      const perRow = Math.round(8 * theme.grassDensity + rng() * 3);
      for (let k = 0; k < perRow; k++) {
        const side = rng() < 0.5 ? -1 : 1;
        // Bias toward the trail edge, thinning out with distance.
        const off = pose.halfW + 0.15 + rng() * rng() * 11;
        const px = pose.x + pose.rx * side * off + (rng() - 0.5) * 0.9;
        const pz = pose.z + pose.rz * side * off + (rng() - 0.5) * 0.9;
        const g = terrain.sample(px, pz);
        if (g.onTrail) continue;
        if (waterY !== undefined && g.height < waterY + 0.1) continue;
        if (blocked(px, pz, 0.2)) continue;
        const sc = 0.65 + rng() * 0.75;
        grass.add(px, g.height - 0.02, pz, rng() * 6.28, sc, sc * (0.8 + rng() * 0.7), sc, pickTint(theme.grassTint, rng(), 0.14));
      }
    }
  }

  // ---- wildflower drifts: one colour per patch reads better than confetti ---------------------------
  if (theme.flowerDensity > 0 && theme.flowerColors.length) {
    for (let s = 6; s < trail.length - 4; s += 7) {
      if (rng() > theme.flowerDensity * 0.75) continue;
      const pose = trail.poseAt(s + rng() * 5);
      const side = rng() < 0.5 ? -1 : 1;
      const off = pose.halfW + 0.9 + rng() * 8;
      const cx = pose.x + pose.rx * side * off;
      const cz = pose.z + pose.rz * side * off;
      const color = new THREE.Color(theme.flowerColors[Math.floor(rng() * theme.flowerColors.length)]);
      const count = 8 + Math.floor(rng() * 16);
      const spread = 0.8 + rng() * 1.8;
      for (let i = 0; i < count; i++) {
        const a = rng() * 6.28;
        const d = Math.sqrt(rng()) * spread;
        const px = cx + Math.cos(a) * d;
        const pz = cz + Math.sin(a) * d;
        const g = terrain.sample(px, pz);
        if (g.trailDist < pose.halfW + 0.5 && g.trailS >= 0) continue;
        if (waterY !== undefined && g.height < waterY + 0.1) continue;
        if (blocked(px, pz, 0.2)) continue;
        const sc = 0.8 + rng() * 0.9;
        flowers.add(px, g.height - 0.01, pz, rng() * 6.28, sc, sc, sc, color);
      }
    }
  }

  // ---- build instanced meshes ---------------------------------------------------------------------
  for (const [key, batch] of propBatches) {
    const geo = propCache.get(key)!;
    const far = key.endsWith(':far');
    const tall = geo.height > 2 && !far;
    if (geo.foliage) {
      const m = batch.foliage.build(geo.foliage, foliageMat, tall, true);
      if (m) group.add(m);
    }
    if (geo.trunk) {
      const m = batch.trunk.build(geo.trunk, trunkMat, !far, true);
      if (m) group.add(m);
    }
  }
  rockBatches.forEach((batch, i) => {
    const m = batch.build(rockVariants[i], rockMat, true, true);
    if (m) group.add(m);
  });

  const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  addWind(grassMat, 0.16, windMaterials);
  const gm = grass.build(grassGeo(), grassMat, false, true);
  if (gm) group.add(gm);

  const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, flatShading: true });
  addWind(flowerMat, 0.12, windMaterials);
  const fm = flowers.build(flowerGeo(), flowerMat, false, true);
  if (fm) group.add(fm);

  return { windMaterials };
}

/**
 * Cheap vertex-shader sway: displacement grows with height above each instance's base, so trunks
 * stay planted while tips move. Shared `uTime` uniform is driven from the world's update tick.
 */
export const windUniforms = { uTime: { value: 0 } };

function addWind(mat: THREE.MeshStandardMaterial, strength: number, registry: THREE.Material[]): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 wBase = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float wPhase = wBase.x * 0.21 + wBase.z * 0.17;
          float wAmt = ${strength.toFixed(3)} * max(0.0, position.y) ;
          transformed.x += sin(uTime * 1.7 + wPhase) * wAmt;
          transformed.z += cos(uTime * 1.3 + wPhase * 1.3) * wAmt * 0.7;
        #endif`
      );
  };
  registry.push(mat);
}
