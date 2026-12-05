/**
 * A bare world for the simulator: a trail and its terrain, with the same ground query the game
 * uses, but no scenery, structures, gates or obstacles. For synthetic test trails (a constant
 * grade, one corner, one jump) and for sizing a trail piece before it goes into a real trail.
 */
import type { GroundInfo } from '../../src/types';
import { buildTerrain } from '../../src/world/Terrain';
import { THEMES } from '../../src/world/Themes';
import { Trail, TrailBuilder } from '../../src/world/Trail';
import { SURFACE_PROPS } from '../../src/world/ZoneStructures';
import type { SimWorld } from './rider';

export function simWorld(trail: Trail, opts: { theme?: string; seed?: number } = {}): SimWorld {
  const theme = THEMES[opts.theme ?? 'meadow'];
  const terrain = buildTerrain(trail, theme, opts.seed ?? 1);
  const sampleGround = (x: number, z: number): GroundInfo => {
    const ts = terrain.sample(x, z);
    const e = 0.3;
    const dx = (terrain.smoothHeightAt(x + e, z) - terrain.smoothHeightAt(x - e, z)) / (2 * e);
    const dz = (terrain.smoothHeightAt(x, z + e) - terrain.smoothHeightAt(x, z - e)) / (2 * e);
    const inv = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
    const props = SURFACE_PROPS[ts.surface];
    return {
      height: ts.height, nx: -dx * inv, ny: inv, nz: -dz * inv, surface: ts.surface, grip: props.grip, drag: props.drag,
      onTrail: ts.onTrail, trailS: ts.trailS, trailLat: ts.trailLat, trailOff: ts.trailOff, onStructure: false,
    };
  };
  const pose = trail.poseAt(2);
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of trail.pts) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z);
    maxZ = Math.max(maxZ, p.z);
  }
  return {
    trail,
    sampleGround,
    obstacles: [],
    structures: [],
    hopLogs: [],
    checkpoints: [],
    bounds: { minX: minX - 60, maxX: maxX + 60, minZ: minZ - 60, maxZ: maxZ + 60 },
    spawn: { x: pose.x, y: sampleGround(pose.x, pose.z).height + 0.02, z: pose.z, yaw: pose.yaw },
  };
}

/** A straight trail at one grade (rise per metre, negative = downhill), `len` metres long. */
export function straightTrail(grade: number, len = 400, opts: { width?: number; surface?: Parameters<TrailBuilder['seg']>[1] } = {}): Trail {
  const t = new TrailBuilder({ y: 20 + Math.abs(grade) * len, heading: 0, width: opts.width ?? 5 });
  t.seg(len, { grade, ...(opts.surface ?? {}) });
  return t.build();
}
