// Bundled by tests/trailgen/*.mjs with esbuild: the world builder, physics and the generator.
export { buildWorld } from '../../src/world/WorldBuilder';
export { BikePhysics } from '../../src/physics/BikePhysics';
export { BIKES, getEffectiveBikeSpec } from '../../src/data/bikes';
export * as TrailGen from '../../src/world/TrailGen';
export * as Codec from '../../src/world/gen/codec';
export * as Pieces from '../../src/world/gen/pieces';
export * as Pace from '../../src/world/gen/pace';
export { ZONE_DESIGNS } from '../../src/world/Zones';
export { ZONES, getZoneMeta, isZoneId } from '../../src/data/zones';
export { THEMES } from '../../src/world/Themes';
