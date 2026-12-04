// Bundled by tests/conditions/*.mjs with esbuild: world builder, physics, generator and conditions.
export { buildWorld } from '../../src/world/WorldBuilder';
export { BikePhysics } from '../../src/physics/BikePhysics';
export { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
export * as TrailGen from '../../src/world/TrailGen';
export { ZONES, getZoneMeta } from '../../src/data/zones';
export { getZoneDesign } from '../../src/world/Zones';
export * as Cond from '../../src/world/Conditions';
