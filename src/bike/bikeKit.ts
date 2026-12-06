import * as THREE from 'three';
import { BikeSpec, BikeUpgrades, LiveryConfig } from '../types';
import { BikeDesign } from './bikeDesign';
import { GeoBuilder, ModelDetail, clamp } from './geo';

/** The three shared vertex-colour materials (plus a shadow-only one for first person). */
export interface BikeMaterials {
  /** Gloss paint: frame, fork lowers, helmet shell. */
  paint: THREE.MeshStandardMaterial;
  /** Alloy, anodising, steel: every bare-metal and hard-plastic part. */
  metal: THREE.MeshStandardMaterial;
  /** Rubber and fabric. */
  matte: THREE.MeshStandardMaterial;
  /** The rider's printed kit: fabric shaded as a soft surface, not as facets. */
  kit: THREE.MeshStandardMaterial;
  shadowOnly: THREE.MeshBasicMaterial;
}

export function createBikeMaterials(): BikeMaterials {
  return {
    // Paint and kit take their shading from the geometry (flat facets or smoothed, per part) and
    // their print from the bike's livery sheet (BikeModel sets `map`).
    paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.08 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.36, metalness: 0.3 }),
    matte: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88, metalness: 0 }),
    kit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0 }),
    shadowOnly: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  };
}

/** Crease angle (degrees) below which painted surfaces are shaded smooth. */
const PAINT_SOFT = 40;

/** One rigid part = up to three merged meshes (paint / metal / matte). */
export class PartSet {
  public paint = new GeoBuilder();
  public metal = new GeoBuilder();
  public matte = new GeoBuilder();

  public attach(parent: THREE.Object3D, mats: BikeMaterials, geos: THREE.BufferGeometry[]): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    const pairs: Array<[GeoBuilder, THREE.Material]> = [
      [this.paint, mats.paint],
      [this.metal, mats.metal],
      [this.matte, mats.matte],
    ];
    for (const [builder, mat] of pairs) {
      if (builder.empty) continue;
      // Painted tubes are shaded round; anything with a real edge (an octagonal tube, a plate) keeps it.
      const geo = builder.build(builder === this.paint ? PAINT_SOFT : 0);
      geos.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      out.push(mesh);
    }
    return out;
  }

  /** Bake a transform into all three builders (parts modelled in bike space, then moved into a link's own space). */
  public applyMatrix(m: THREE.Matrix4): this {
    this.paint.applyMatrix(m);
    this.metal.applyMatrix(m);
    this.matte.applyMatrix(m);
    return this;
  }

  public get triangles(): number {
    return this.paint.triangles + this.metal.triangles + this.matte.triangles;
  }
}

// ---- Palette: the few neutrals every part is built from ---------------------------------
export const DARK = '#3a4048'; // black anodised alloy
export const DARKER = '#25282e'; // hard plastic, deep shadow parts
export const RUBBER = '#27282d';
export const TREAD = '#1b1c20';
export const STEEL = '#aab1ba'; // stainless / raw alloy
export const SILVER = '#d5d9df'; // polished
export const CHAIN = '#565b63';
export const BRASS = '#b9954a';
export const GOLD = '#c2912f'; // top-level stanchion coating
export const SAND = '#f4f3ee';

export function lvl(v: number): number {
  return clamp(Math.round(Number.isFinite(v) ? v : 1), 1, 3);
}

export function hash3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Everything a part builder needs to know about the bike being built. */
export interface BuildCtx {
  spec: BikeSpec;
  d: BikeDesign;
  livery: LiveryConfig;
  detail: ModelDetail;
  hero: boolean;
  lvFork: number;
  lvShock: number;
  lvTires: number;
  lvBrakes: number;
  accent: THREE.Color;
  mats: BikeMaterials;
  geos: THREE.BufferGeometry[];
  /** Running triangle total. */
  tris: number;
}

export function makeCtx(spec: BikeSpec, d: BikeDesign, upgrades: BikeUpgrades, livery: LiveryConfig, mats: BikeMaterials, detail: ModelDetail): BuildCtx {
  return {
    spec,
    d,
    livery,
    detail,
    hero: detail === 'hero',
    lvFork: lvl(upgrades?.fork),
    lvShock: lvl(upgrades?.shock),
    lvTires: lvl(upgrades?.tires),
    lvBrakes: lvl(upgrades?.brakes),
    accent: new THREE.Color(livery.accentColor),
    mats,
    geos: [],
    tris: 0,
  };
}

/** Attach a finished part and count it. */
export function finish(ctx: BuildCtx, set: PartSet, parent: THREE.Object3D): THREE.Mesh[] {
  ctx.tris += set.triangles;
  return set.attach(parent, ctx.mats, ctx.geos);
}
