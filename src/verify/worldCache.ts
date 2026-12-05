/**
 * Built worlds for the verifier, least recently used first out. Building a trail takes 0.5-1 s and
 * a lot of memory, so the server keeps only a couple (default 2). Pure (no DOM): buildWorld runs
 * headless.
 */
import type { ZoneId } from '../types';
import { buildWorld } from '../world/WorldBuilder';
import type { WorldData } from '../world/ZoneStructures';

export class WorldCache {
  private worlds = new Map<string, WorldData>();

  /**
   * `lean` (the default) lets the meshes go once a world is built: the verifier only rides it, and
   * the drawing data is most of a world's memory.
   */
  constructor(
    public readonly max = 2,
    public readonly lean = true
  ) {}

  /** The built world for `zoneId` (built now if it is not cached). Throws if the trail cannot be built. */
  public get(zoneId: string): WorldData {
    let w = this.worlds.get(zoneId);
    if (w) {
      this.worlds.delete(zoneId);
      this.worlds.set(zoneId, w);
      return w;
    }
    w = buildWorld(zoneId as ZoneId);
    if (this.lean) dropRenderData(w);
    this.worlds.set(zoneId, w);
    while (this.worlds.size > Math.max(1, this.max)) {
      const oldest = this.worlds.keys().next().value as string;
      const old = this.worlds.get(oldest);
      this.worlds.delete(oldest);
      try {
        old?.dispose();
      } catch {
        // nothing to free
      }
    }
    return w;
  }

  public has(zoneId: string): boolean {
    return this.worlds.has(zoneId);
  }

  public get size(): number {
    return this.worlds.size;
  }

  public clear(): void {
    for (const w of this.worlds.values()) {
      try {
        w.dispose();
      } catch {
        // nothing to free
      }
    }
    this.worlds.clear();
  }
}

/**
 * Free what only drawing needs: the meshes (terrain, scenery, structures) and their buffers. The
 * physics rides the trail and terrain functions (terrain.sample and friends), not the meshes.
 */
function dropRenderData(w: WorldData): void {
  try {
    w.dispose();
  } catch {
    // nothing to free
  }
  w.group.clear();
  w.cargoTagMeshes.clear();
  const t = w.terrain as unknown as Record<string, unknown>;
  for (const k of ['mesh', 'ribbon', 'farMesh']) if (k in t) t[k] = null;
}
