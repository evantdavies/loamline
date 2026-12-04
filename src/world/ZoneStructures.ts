import * as THREE from 'three';
import { CargoTagDef, CheckpointDef, GroundInfo, HopLogDef, SurfaceType, ZoneId } from '../types';
import { hash2 } from './noise';
import { merge, part } from './Scenery';
import { Terrain } from './Terrain';
import { ZoneTheme } from './Themes';
import { Trail } from './Trail';
import type { WindField } from './Conditions';

export type StructureKind = 'bridge' | 'kicker' | 'drop' | 'deck';

/** Timber trail features: ladder bridges, wooden kickers, drop platforms, start decks. */
export interface RideableStructure {
  id: string;
  kind: StructureKind;
  x: number;
  y: number; // reference elevation of the trail at the structure centre
  z: number;
  yaw: number; // forward = (sin(yaw), cos(yaw))
  grade: number; // rise per metre along forward, so decks follow the trail's fall line
  length: number;
  width: number;
  height: number;
  rampIn: number;
  rampOut: number;
  lipDeg: number;
}

export interface SolidObstacle {
  x: number;
  z: number;
  radius: number;
  minY: number;
  maxY: number;
  label: string;
}

export interface WorldData {
  zoneId: ZoneId;
  group: THREE.Group;
  theme: ZoneTheme;
  trail: Trail;
  terrain: Terrain;
  structures: RideableStructure[];
  obstacles: SolidObstacle[];
  checkpoints: CheckpointDef[];
  cargoTags: CargoTagDef[];
  hopLogs: HopLogDef[];
  cargoTagMeshes: Map<string, THREE.Object3D>;
  spawn: { x: number; y: number; z: number; yaw: number };
  startS: number; // trail distance of the start gate (timer starts here)
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  waterY?: number;
  sampleGround: (x: number, z: number, currentY?: number) => GroundInfo;
  /** Riding conditions (src/world/Conditions.ts): the wind over the trail; absent in calm air. */
  wind?: WindField;
  updateVisuals: (time: number, dt: number, focus: THREE.Vector3) => void;
  dispose: () => void;
}

export const SURFACE_PROPS: Record<SurfaceType, { grip: number; drag: number }> = {
  dirt: { grip: 1.0, drag: 0.012 },
  mud: { grip: 0.55, drag: 0.05 },
  wood: { grip: 0.94, drag: 0.008 },
  rock: { grip: 0.9, drag: 0.016 },
  metal: { grip: 0.9, drag: 0.007 },
  grass: { grip: 0.8, drag: 0.03 },
  concrete: { grip: 1.05, drag: 0.006 },
};

/** Deck height above the structure's (graded) base line at local distance u from the entry. */
export function structureProfile(st: RideableStructure, u: number): { h: number; slope: number } {
  const L = st.length;
  if (st.kind === 'kicker') {
    const a = (st.lipDeg * Math.PI) / 180;
    const R = L / Math.sin(a);
    const d = Math.max(0, Math.min(L, u));
    const h = R - Math.sqrt(Math.max(0, R * R - d * d));
    return { h, slope: d / Math.sqrt(Math.max(0.01, R * R - d * d)) };
  }
  if (st.kind === 'deck') return { h: st.height, slope: 0 };
  if (st.rampIn > 0 && u < st.rampIn) {
    const t = u / st.rampIn;
    const e = t * t * (3 - 2 * t);
    return { h: st.height * e, slope: (st.height * 6 * t * (1 - t)) / st.rampIn };
  }
  if (st.rampOut > 0 && u > L - st.rampOut) {
    const t = (L - u) / st.rampOut;
    const e = t * t * (3 - 2 * t);
    return { h: st.height * e, slope: -(st.height * 6 * t * (1 - t)) / st.rampOut };
  }
  return { h: st.height, slope: 0 };
}

export function kickerHeight(length: number, lipDeg: number): number {
  const a = (lipDeg * Math.PI) / 180;
  const R = length / Math.sin(a);
  return R * (1 - Math.cos(a));
}

export function sampleStructureSurface(
  st: RideableStructure,
  wx: number,
  wz: number,
  currentY?: number
): { height: number; nx: number; ny: number; nz: number } | null {
  const dx = wx - st.x;
  const dz = wz - st.z;
  const sinY = Math.sin(st.yaw);
  const cosY = Math.cos(st.yaw);
  const localZ = dx * sinY + dz * cosY;
  const localX = dx * cosY - dz * sinY;
  const halfL = st.length * 0.5;
  if (Math.abs(localZ) > halfL || Math.abs(localX) > st.width * 0.5) return null;

  const { h, slope } = structureProfile(st, localZ + halfL);
  const surfaceY = st.y + st.grade * localZ + h;
  // Riding underneath or alongside a raised deck must not teleport the bike onto it.
  if (currentY !== undefined && surfaceY > currentY + 0.55) return null;

  const total = slope + st.grade;
  const inv = 1 / Math.sqrt(1 + total * total);
  return { height: surfaceY, nx: -total * inv * sinY, ny: inv, nz: -total * inv * cosY };
}

// ---------------------------------------------------------------------------------------------
// Meshes
// ---------------------------------------------------------------------------------------------

const WOOD = [0xb5874f, 0xa87a45, 0xc2955c, 0x9c6f3d];
const WOOD_DARK = 0x6a4a2a;

function beam(ax: number, ay: number, az: number, bx: number, by: number, bz: number, thick: number, color: number): THREE.BufferGeometry {
  const a = new THREE.Vector3(ax, ay, az);
  const b = new THREE.Vector3(bx, by, bz);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Matrix4().compose(
    a.clone().addScaledVector(dir, 0.5),
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    new THREE.Vector3(1, 1, 1)
  );
  return part(new THREE.CylinderGeometry(thick, thick, len, 12, 1), color, m);
}

/** Planked timber structure with stringers, posts and cross-bracing down to the real ground. */
export function buildStructureMesh(st: RideableStructure, groundAt: (x: number, z: number) => number): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = [];
  const halfL = st.length * 0.5;
  const halfW = st.width * 0.5;
  const sinY = Math.sin(st.yaw);
  const cosY = Math.cos(st.yaw);
  const deckY = (lz: number): number => st.grade * lz + structureProfile(st, lz + halfL).h;
  const localGround = (lx: number, lz: number): number =>
    groundAt(st.x + lz * sinY + lx * cosY, st.z + lz * cosY - lx * sinY) - st.y;

  // Planks: tight North-Shore cedar decking with subtle individual plank variation.
  const plankW = 0.21;
  const count = Math.max(6, Math.floor(st.length / plankW));
  const step = st.length / count;
  for (let i = 0; i < count; i++) {
    const lz = -halfL + (i + 0.5) * step;
    const { slope } = structureProfile(st, lz + halfL);
    const wob = (hash2(i, st.x) - 0.5) * 0.06;
    const pitch = -Math.atan(slope + st.grade);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(wob * 0.45, deckY(lz) - 0.03, lz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, wob * 0.2, 0)),
      new THREE.Vector3(1, 1, 1)
    );
    parts.push(part(new THREE.BoxGeometry(st.width + wob, 0.062, step * 0.9), WOOD[i % WOOD.length], m));
  }

  // Stringers under each edge (plus centre spine on wide decks), finely segmented along curved kickers/ramps.
  const segs = Math.max(10, Math.ceil(st.length / 0.45));
  const stringerXs = st.width > 2.6 ? [-(halfW - 0.18), 0, halfW - 0.18] : [-(halfW - 0.18), halfW - 0.18];
  for (const sx of stringerXs) {
    const r = sx === 0 ? 0.072 : 0.088;
    for (let i = 0; i < segs; i++) {
      const z0 = -halfL + (i / segs) * st.length;
      const z1 = -halfL + ((i + 1) / segs) * st.length;
      parts.push(beam(sx, deckY(z0) - 0.16, z0, sx, deckY(z1) - 0.16, z1, r, WOOD_DARK));
    }
  }

  // Subtle North-Shore timber edge curbs along raised bridge spans (purely visual; deck surface unchanged).
  if (st.kind === 'bridge') {
    for (const side of [-1, 1]) {
      const cx = side * (halfW - 0.06);
      for (let i = 0; i < segs; i++) {
        const z0 = -halfL + (i / segs) * st.length;
        const z1 = -halfL + ((i + 1) / segs) * st.length;
        const zm = (z0 + z1) * 0.5;
        if (deckY(zm) - localGround(cx, zm) < 0.35) continue;
        parts.push(beam(cx, deckY(z0) + 0.038, z0, cx, deckY(z1) + 0.038, z1, 0.036, WOOD[(i + 1) % WOOD.length]));
      }
    }
  }

  // Posts, cross-caps and X-bracing wherever the deck is clear of the ground.
  const postEvery = 2.4;
  const posts = Math.max(1, Math.round(st.length / postEvery));
  for (let i = 0; i <= posts; i++) {
    const lz = -halfL + 0.25 + (i / posts) * (st.length - 0.5);
    const top = deckY(lz) - 0.12;
    let tall = false;
    let anyPost = false;
    for (const side of [-1, 1]) {
      const lx = side * (halfW - 0.18);
      const g = localGround(lx, lz);
      if (top - g < 0.3) continue;
      anyPost = true;
      tall = tall || top - g > 1.1;
      parts.push(beam(lx, g - 0.35, lz, lx, top, lz, 0.105, WOOD_DARK));
    }
    if (anyPost) {
      parts.push(beam(-(halfW - 0.12), top - 0.04, lz, halfW - 0.12, top - 0.04, lz, 0.068, WOOD_DARK));
    }
    if (tall) {
      const gL = localGround(-(halfW - 0.18), lz);
      const gR = localGround(halfW - 0.18, lz);
      parts.push(beam(-(halfW - 0.18), Math.max(gL, top - 2.2) + 0.2, lz, halfW - 0.18, top - 0.15, lz, 0.052, WOOD_DARK));
      parts.push(beam(halfW - 0.18, Math.max(gR, top - 2.2) + 0.2, lz, -(halfW - 0.18), top - 0.15, lz, 0.052, WOOD_DARK));
    }
  }

  const geo = merge(parts);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, flatShading: true }));
  mesh.position.set(st.x, st.y, st.z);
  mesh.rotation.y = st.yaw;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.updateMatrix();
  mesh.matrixAutoUpdate = false;
  return mesh;
}
