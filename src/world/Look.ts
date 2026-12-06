/**
 * The shared look of the world: atmosphere, ground detail and foliage light. Rendering only.
 *
 * - Atmosphere: three's fog chunks are replaced once, for every material, by fog whose colour leans
 *   toward the sun's glow in that direction and which also gathers in a layer of haze below the eye
 *   (valleys and distant slopes sink into it). The numbers live in `atmo` and are driven per frame
 *   by the engine from the light it actually has, so conditions (dusk, fog, night) follow by themselves.
 * - Ground: a small noise texture generated at start-up gives dirt its grain, grass its blades and
 *   mottling, rock its grit, with a fine bump so low sun rakes across it. Steep ground stays faceted.
 * - Foliage: a little light through the leaves, so the shaded side of a tree is not a black cut-out.
 *
 * Nothing here reads the DOM at import time (the run verifier builds worlds in node).
 */
import * as THREE from 'three';

// ---------------------------------------------------------------------------------------------
// Atmosphere
// ---------------------------------------------------------------------------------------------

/** Shared by every material. All zero = three's plain linear fog. */
export const atmo = {
  /** xyz: direction toward the sun; w: how strongly fog toward the sun takes the glow colour. */
  uAtmoSun: { value: new THREE.Vector4(0, 1, 0, 0) },
  uAtmoGlow: { value: new THREE.Color(1, 1, 1) },
  /** x: haze density per metre at its top; y: height of that top; z: 1 / fall-off height; w: cap. */
  uAtmoHaze: { value: new THREE.Vector4(0, 0, 0.05, 0) },
  uAtmoHazeCol: { value: new THREE.Color(1, 1, 1) },
  /** 1 = the cheap look (no haze layer, no ground or plant detail): the engine's low quality steps. */
  uLookLow: { value: 0 },
  /** 0 dry .. 1 soaked: standing water gathers in the ground's hollows (set by the weather). */
  uWet: { value: 0 },
};

/** Meshes that are pure garnish (branch tips, saplings, contact shade): hidden in the cheap look. */
let detailMeshes: THREE.Object3D[] = [];

/** A new world is being dressed: forget the last one's garnish. */
export function beginDetail(): void {
  detailMeshes = [];
}

export function registerDetail(obj: THREE.Object3D): void {
  obj.visible = atmo.uLookLow.value < 0.5;
  detailMeshes.push(obj);
}

/** Switch between the full look and the cheap one: no recompile, garnish meshes hidden. */
export function setLookLow(low: boolean): void {
  atmo.uLookLow.value = low ? 1 : 0;
  for (const m of detailMeshes) m.visible = !low;
}

/** Hand a compiled shader the atmosphere uniforms (materials with their own onBeforeCompile call this). */
export function withAtmo(shader: { uniforms: Record<string, THREE.IUniform> }): void {
  shader.uniforms.uAtmoSun = atmo.uAtmoSun;
  shader.uniforms.uAtmoGlow = atmo.uAtmoGlow;
  shader.uniforms.uAtmoHaze = atmo.uAtmoHaze;
  shader.uniforms.uAtmoHazeCol = atmo.uAtmoHazeCol;
  shader.uniforms.uLookLow = atmo.uLookLow;
  shader.uniforms.uWet = atmo.uWet;
}

let atmoInstalled = false;

/** Replace the fog chunks (idempotent). Call before the first material compiles. */
export function installAtmosphere(): void {
  if (atmoInstalled) return;
  atmoInstalled = true;
  const C = THREE.ShaderChunk as Record<string, string>;
  C.fog_pars_vertex = `
    #ifdef USE_FOG
      varying float vFogDepth;
      varying vec3 vFogRay;
    #endif`;
  // The eye-to-point ray in world axes: the view matrix's rotation is orthonormal, so its transpose undoes it.
  C.fog_vertex = `
    #ifdef USE_FOG
      vFogDepth = - mvPosition.z;
      vFogRay = transpose(mat3(viewMatrix)) * mvPosition.xyz;
    #endif`;
  C.fog_pars_fragment = `
    #ifdef USE_FOG
      uniform vec3 fogColor;
      varying float vFogDepth;
      varying vec3 vFogRay;
      #ifdef FOG_EXP2
        uniform float fogDensity;
      #else
        uniform float fogNear;
        uniform float fogFar;
      #endif
      uniform vec4 uAtmoSun;
      uniform vec3 uAtmoGlow;
      uniform vec4 uAtmoHaze;
      uniform vec3 uAtmoHazeCol;
      uniform float uLookLow;
      uniform float uWet;
    #endif`;
  C.fog_fragment = `
    #ifdef USE_FOG
      #ifdef FOG_EXP2
        float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
      #else
        float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
      #endif
      float aLen = length(vFogRay);
      vec3 aDir = vFogRay / max(aLen, 1e-4);
      float aSun = max(dot(aDir, uAtmoSun.xyz), 0.0);
      vec3 aFog = mix(fogColor, uAtmoGlow, uAtmoSun.w * (0.3 * aSun * aSun + 0.7 * pow(aSun, 8.0)));
      // Haze that thins exponentially with height, integrated along the ray.
      if (uLookLow < 0.5) {
      float aK = uAtmoHaze.z;
      float aDy = max(aDir.y * aLen * aK, -9.0);
      float aTop = (cameraPosition.y - uAtmoHaze.y) * aK;
      float aInt = abs(aDy) > 1e-3 ? (1.0 - exp(-aDy)) / aDy : 1.0;
      float aHaze = min(uAtmoHaze.w, 1.0 - exp(-uAtmoHaze.x * aLen * exp(-max(aTop, -6.0)) * aInt));
      vec3 aHazeCol = mix(uAtmoHazeCol, uAtmoGlow, uAtmoSun.w * 0.6 * pow(aSun, 6.0));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, aHazeCol, aHaze * (1.0 - fogFactor));
      }
      gl_FragColor.rgb = mix(gl_FragColor.rgb, aFog, fogFactor);
    #endif`;
  // Every material without a hook of its own gets the uniforms.
  THREE.Material.prototype.onBeforeCompile = function (shader): void {
    withAtmo(shader);
  };
}
installAtmosphere();

// ---------------------------------------------------------------------------------------------
// Detail texture
// ---------------------------------------------------------------------------------------------

let detailTex: THREE.DataTexture | null = null;

/**
 * 256 x 256, tiling. R: fine grain. G: soft blotches. B, A: the grain's slope along x and z (for a
 * cheap bump). Generated once from a fixed seed, so every machine draws the same ground.
 */
export function detailTexture(): THREE.DataTexture {
  if (detailTex) return detailTex;
  const N = 256;
  let seed = 0x2f6e2b1;
  const rnd = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 8) / 16777216;
  };
  /** Tiling value noise: random lattice of `cells` per side, smooth interpolation. */
  const layer = (cells: number): Float32Array => {
    const lat = new Float32Array(cells * cells);
    for (let i = 0; i < lat.length; i++) lat[i] = rnd();
    const out = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      const fy = (y / N) * cells;
      const y0 = Math.floor(fy);
      const ty = fy - y0;
      const sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * cells;
        const x0 = Math.floor(fx);
        const tx = fx - x0;
        const sx = tx * tx * (3 - 2 * tx);
        const a = lat[(y0 % cells) * cells + (x0 % cells)];
        const b = lat[(y0 % cells) * cells + ((x0 + 1) % cells)];
        const c = lat[((y0 + 1) % cells) * cells + (x0 % cells)];
        const d = lat[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)];
        out[y * N + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
      }
    }
    return out;
  };
  const sum = (specs: [number, number][]): Float32Array => {
    const out = new Float32Array(N * N);
    let total = 0;
    for (const [cells, w] of specs) {
      const l = layer(cells);
      for (let i = 0; i < out.length; i++) out[i] += l[i] * w;
      total += w;
    }
    for (let i = 0; i < out.length; i++) out[i] /= total;
    return out;
  };
  const grain = sum([
    [128, 1],
    [64, 0.9],
    [32, 0.6],
    [16, 0.35],
  ]);
  const blotch = sum([
    [8, 1],
    [16, 0.6],
    [32, 0.3],
  ]);
  // Stretch both to the full range so the shader can treat 0.5 as the mean.
  const stretch = (a: Float32Array): void => {
    let lo = 1;
    let hi = 0;
    let mean = 0;
    for (const v of a) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
      mean += v;
    }
    mean /= a.length;
    const span = Math.max(mean - lo, hi - mean) * 2 || 1;
    for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, 0.5 + (a[i] - mean) / span));
  };
  stretch(grain);
  stretch(blotch);
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const dx = grain[y * N + ((x + 1) % N)] - grain[y * N + ((x + N - 1) % N)];
      const dz = grain[((y + 1) % N) * N + x] - grain[((y + N - 1) % N) * N + x];
      data[i * 4] = Math.round(grain[i] * 255);
      data[i * 4 + 1] = Math.round(blotch[i] * 255);
      data[i * 4 + 2] = Math.round(Math.min(1, Math.max(0, 0.5 + dx * 2.2)) * 255);
      data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, 0.5 + dz * 2.2)) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  detailTex = tex;
  return tex;
}

// ---------------------------------------------------------------------------------------------
// Ground
// ---------------------------------------------------------------------------------------------

export interface GroundLook {
  /** Strength of the colour detail (1 = full). */
  detail?: number;
  /** Bump strength. */
  bump?: number;
  /** Facet amount on gentle ground (0 = smooth-shaded) and on steep ground. */
  facet?: [number, number];
  /** Tyre lines along the tread: the geometry carries `trailUv` (lateral metres, distance). */
  tracks?: boolean;
  /** Distant, coarse mesh: only the large-scale mottling. */
  far?: boolean;
  /** Bedding lines and weather stains on steep rock, 0..1 (a theme's `look.rock`, default 0.5). */
  rock?: number;
}

/**
 * Dress a vertex-coloured ground material. The geometry needs smooth normals (`soften`); the shader
 * brings back facets where the ground is steep, so rock still reads as cut stone.
 */
export function groundLook(mat: THREE.MeshStandardMaterial, look: GroundLook = {}): void {
  const detail = look.detail ?? 1;
  const bump = look.bump ?? 0.7;
  const facet = look.facet ?? [0.12, 1];
  const uniforms = {
    uDetail: { value: detailTexture() },
    uGround: { value: new THREE.Vector4(detail, bump, facet[0], facet[1]) },
    uRock: { value: look.rock ?? 0.5 },
  };
  mat.flatShading = false;
  mat.defines = { ...(mat.defines ?? {}), ...(look.tracks ? { GROUND_TRACKS: '' } : {}), ...(look.far ? { GROUND_FAR: '' } : {}) };
  mat.onBeforeCompile = (shader) => {
    withAtmo(shader);
    shader.uniforms.uDetail = uniforms.uDetail;
    shader.uniforms.uGround = uniforms.uGround;
    shader.uniforms.uRock = uniforms.uRock;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec4 uGround;
        varying vec3 vGWorld;
        varying float vGFacet;
        #ifdef GROUND_TRACKS
          attribute vec2 trailUv;
          varying vec2 vGTrail;
        #endif`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vGWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vGFacet = mix(uGround.z, uGround.w, smoothstep(0.9, 0.62, normalize(normal).y));
        #ifdef GROUND_TRACKS
          vGTrail = trailUv;
        #endif`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uDetail;
        uniform vec4 uGround;
        uniform float uRock;
        #ifndef USE_FOG
          uniform float uLookLow;
          uniform float uWet;
        #endif
        varying vec3 vGWorld;
        varying float vGFacet;
        #ifdef GROUND_TRACKS
          varying vec2 vGTrail;
        #endif`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 gBump = vec2(0.0);
        float gPuddle = 0.0;
        if (uLookLow < 0.5) {
        float gSteep = clamp((vGFacet - uGround.z) / max(uGround.w - uGround.z, 0.01), 0.0, 1.0);
        float gDist = length(vViewPosition);
        vec4 gC = texture2D(uDetail, vGWorld.xz * 0.0113 + 0.11);
        vec3 gc = diffuseColor.rgb;
        float gMn = min(gc.r, min(gc.g, gc.b));
        float gGreen = smoothstep(0.0, 0.05, gc.g - gc.r * 0.92) * smoothstep(0.0, 0.04, gc.g - gc.b * 1.25);
        float gSnow = smoothstep(0.42, 0.7, gMn);
        #ifdef GROUND_FAR
          vec4 gB = texture2D(uDetail, vGWorld.zx * 0.0031 + 0.37);
          gc *= 1.0 + uGround.x * ((gC.g - 0.5) * 0.3 + (gB.g - 0.5) * 0.3);
        #else
          // (The fine grain goes once its texels are smaller than a pixel along the view: past that it
          // would only crawl as the rider moves.)
          vec2 gFw = fwidth(vGWorld.xz) * (0.47 * 256.0);
          float gNear = (1.0 - smoothstep(14.0, 60.0, gDist)) * (1.0 - smoothstep(1.3, 5.5, max(gFw.x, gFw.y)) * 0.85);
          float gMid = 1.0 - smoothstep(110.0, 380.0, gDist);
          vec4 gA = texture2D(uDetail, vGWorld.xz * 0.47);
          vec4 gB = texture2D(uDetail, vGWorld.zx * 0.083 + 0.37);
          float gBare = (1.0 - gGreen) * (1.0 - gSnow);
          float gGrain = (gA.r - 0.5) * gNear;
          float gBlot = (gB.g - 0.5) * gMid;
          float gLum = 1.0 + uGround.x * (gGrain * (0.2 + 0.1 * gBare) + gBlot * 0.36 + (gC.g - 0.5) * 0.22);
          // Grass: blades streaked along the fall of the turf.
          float gBlade = (texture2D(uDetail, vGWorld.xz * vec2(2.1, 0.62) + gB.rg * 0.4).r - 0.5) * gNear;
          gLum += uGround.x * gGreen * gBlade * 0.22;
          gc *= gLum;
          // Turf dries and yellows in broad patches, and runs lusher and cooler in others.
          float gPatch = gC.g + (gB.g - 0.5) * 0.35;
          gc = mix(gc, gc * vec3(1.2, 1.06, 0.66), gGreen * smoothstep(0.5, 0.78, gPatch) * 0.5 * uGround.x);
          gc = mix(gc, gc * vec3(0.78, 0.94, 0.94), gGreen * smoothstep(0.5, 0.24, gPatch) * 0.45 * uGround.x);
          // Bare ground: pale stones and dark pits.
          float gStone = smoothstep(0.7, 0.8, gA.g) * gNear * gBare;
          gc = mix(gc, gc * 1.45 + 0.015, gStone * 0.12 * uGround.x);
          gc *= 1.0 - smoothstep(0.32, 0.2, gA.g) * gNear * gBare * 0.07 * uGround.x;
          // Snow: blue in the hollows of its surface.
          gc = mix(gc, gc * vec3(0.84, 0.91, 1.04), gSnow * smoothstep(0.56, 0.3, gB.g + gGrain * 0.4) * 0.7);
          gBump = (gA.ba - 0.5) * gNear * (0.7 + 0.2 * gBare) + (gB.ba - 0.5) * gMid * 0.3;
          #ifdef GROUND_TRACKS
            // Tyre lines: a few faint ruts that wander within the tread and come and go.
            float tIn = smoothstep(1.25, 0.55, abs(vGTrail.x));
            if (tIn > 0.0) {
              float tx = (vGTrail.x + (texture2D(uDetail, vec2(vGTrail.y * 0.011, 0.21)).g - 0.5) * 1.1) * 2.3;
              float tOn = smoothstep(0.42, 0.62, texture2D(uDetail, vec2(vGTrail.y * 0.017, floor(tx) * 0.137 + 0.5)).g);
              float tLine = smoothstep(0.74, 0.96, abs(fract(tx) - 0.5) * 2.0) * tOn * tIn * gBare * (1.0 - smoothstep(0.12, 0.4, fwidth(tx)));
              float tKnob = 0.72 + 0.28 * step(0.5, fract(vGTrail.y * 11.0)) * gNear * (1.0 - smoothstep(0.15, 0.45, fwidth(vGTrail.y * 11.0)));
              gc *= 1.0 - tLine * tKnob * 0.2 * uGround.x * (1.0 - smoothstep(40.0, 110.0, gDist));
            }
          #endif
        #endif
        if (gSteep > 0.02 && uRock > 0.0) {
          // Steep rock: beds laid one on another, their partings in shadow, and stains run down the face.
          float gRk = gSteep * uRock * (1.0 - gGreen) * (1.0 - gSnow);
          float gBed = vGWorld.y * 0.85 + (gB.g - 0.5) * 2.2 + (gC.g - 0.5) * 3.0;
          // (Lines thinner than a pixel would crawl as the rider moves: they fade out before that.)
          float gPart = smoothstep(0.78, 0.97, abs(fract(gBed) - 0.5) * 2.0) * (1.0 - smoothstep(0.12, 0.4, fwidth(gBed)));
          gc *= 1.0 - gRk * (gPart * 0.42 + step(0.5, fract(gBed * 0.37)) * 0.1);
          float gStain = texture2D(uDetail, vec2((vGWorld.x + vGWorld.z) * 0.085, vGWorld.y * 0.011)).g;
          gc = mix(gc, gc * vec3(0.7, 0.6, 0.52), gRk * smoothstep(0.56, 0.8, gStain) * 0.7);
          gc = mix(gc, gc * 1.22, gRk * smoothstep(0.42, 0.2, gStain) * 0.5);
        }
        #ifndef GROUND_FAR
          // Wet: water stands in the low patches, dark and glassy.
          // (Only where the ground lies near level: water does not stand on a bank.)
          float gLevel = smoothstep(0.93, 0.985, abs(normalize(cross(dFdx(vGWorld), dFdy(vGWorld))).y));
          gPuddle = uWet * smoothstep(0.5, 0.72, gB.g + (gC.g - 0.5) * 0.7) * gLevel * (1.0 - gSteep) * (1.0 - gSnow) * (1.0 - 0.6 * gGreen);
          gc *= 1.0 - gPuddle * 0.3;
          gBump *= 1.0 - gPuddle * 0.85;
        #endif
        diffuseColor.rgb = gc;
        }`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 gFlat = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
        normal = normalize(mix(normal, gFlat, vGFacet));
        normal = normalize(normal + mat3(viewMatrix) * vec3(gBump.x, 0.0, gBump.y) * uGround.y);`
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.07, gPuddle);')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #ifdef USE_FOG
          reflectedLight.indirectSpecular += fogColor * (gPuddle * 0.5 * pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 3.0));
        #endif`
      );
  };
}

/**
 * Give a non-indexed, vertex-coloured triangle soup smooth normals, and blend each corner's flat
 * face colour toward the average of the faces that meet there (`colorMix` 0 = keep the facets).
 * Corners are matched by exact position.
 */
export function soften(geo: THREE.BufferGeometry, colorMix: number): void {
  const pos = (geo.attributes.position as THREE.BufferAttribute).array as Float32Array;
  const colAttr = geo.attributes.color as THREE.BufferAttribute | undefined;
  const col = colAttr ? (colAttr.array as Float32Array) : null;
  const n = pos.length / 3;
  const bits = new Int32Array(pos.buffer, pos.byteOffset, pos.length);
  let cap = 1;
  while (cap < n * 2) cap <<= 1;
  const table = new Int32Array(cap).fill(-1);
  const group = new Int32Array(n);
  let groups = 0;
  for (let i = 0; i < n; i++) {
    const a = bits[i * 3];
    const b = bits[i * 3 + 1];
    const c = bits[i * 3 + 2];
    let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & (cap - 1);
    for (;;) {
      const j = table[h];
      if (j < 0) {
        table[h] = i;
        group[i] = groups++;
        break;
      }
      if (bits[j * 3] === a && bits[j * 3 + 1] === b && bits[j * 3 + 2] === c) {
        group[i] = group[j];
        break;
      }
      h = (h + 1) & (cap - 1);
    }
  }
  const acc = new Float32Array(groups * 3);
  const cacc = col && colorMix > 0 ? new Float32Array(groups * 4) : null;
  for (let t = 0; t < n; t += 3) {
    const ax = pos[t * 3];
    const ay = pos[t * 3 + 1];
    const az = pos[t * 3 + 2];
    const ux = pos[t * 3 + 3] - ax;
    const uy = pos[t * 3 + 4] - ay;
    const uz = pos[t * 3 + 5] - az;
    const vx = pos[t * 3 + 6] - ax;
    const vy = pos[t * 3 + 7] - ay;
    const vz = pos[t * 3 + 8] - az;
    // Area-weighted face normal.
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const area = Math.sqrt(nx * nx + ny * ny + nz * nz);
    for (let k = 0; k < 3; k++) {
      const g = group[t + k];
      acc[g * 3] += nx;
      acc[g * 3 + 1] += ny;
      acc[g * 3 + 2] += nz;
      if (cacc && col) {
        cacc[g * 4] += col[(t + k) * 3] * area;
        cacc[g * 4 + 1] += col[(t + k) * 3 + 1] * area;
        cacc[g * 4 + 2] += col[(t + k) * 3 + 2] * area;
        cacc[g * 4 + 3] += area;
      }
    }
  }
  const nrm = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const g = group[i];
    const x = acc[g * 3];
    const y = acc[g * 3 + 1];
    const z = acc[g * 3 + 2];
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    nrm[i * 3] = x / l;
    nrm[i * 3 + 1] = y / l;
    nrm[i * 3 + 2] = z / l;
    if (cacc && col) {
      const w = cacc[g * 4 + 3];
      if (w > 0) {
        for (let k = 0; k < 3; k++) col[i * 3 + k] += (cacc[g * 4 + k] / w - col[i * 3 + k]) * colorMix;
      }
    }
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  if (colAttr) colAttr.needsUpdate = true;
}

// ---------------------------------------------------------------------------------------------
// Foliage
// ---------------------------------------------------------------------------------------------

/**
 * Fragment-side foliage light, for a shader that is already being patched: leaves facing away from
 * the sun pass some of its light through, warm and a little yellow. `amount` about 0.3 for crowns.
 */
export function foliageLight(shader: { fragmentShader: string }, amount: number): void {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <lights_fragment_end>',
    `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
      {
        vec3 fL = directionalLights[0].direction;
        float fBack = max(dot(-normal, fL), 0.0);
        float fInto = pow(max(dot(normalize(vViewPosition), -fL), 0.0), 3.0);
        reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * vec3(1.0, 1.06, 0.5)
          * (fBack * (0.35 + 0.65 * fInto) * ${amount.toFixed(3)} * RECIPROCAL_PI);
      }
    #endif`
  );
}

// ---------------------------------------------------------------------------------------------
// Per-frame drivers (called by the engine)
// ---------------------------------------------------------------------------------------------

const tmpC = new THREE.Color();

/**
 * Set the atmosphere from the light the scene has right now. `haze` scales the low haze layer
 * (a theme's `look.haze`, default 1); its top rides a little below the eye so the trail ahead
 * stays clear while valleys and far slopes fade.
 */
export function updateAtmosphere(sunDir: THREE.Vector3, sun: THREE.DirectionalLight, hemi: THREE.HemisphereLight, fog: THREE.Fog | null, eyeY: number, haze = 1): void {
  if (!fog) {
    atmo.uAtmoSun.value.w = 0;
    atmo.uAtmoHaze.value.x = 0;
    return;
  }
  const power = Math.min(1, sun.intensity / 2.4);
  const low = THREE.MathUtils.clamp((0.8 - sunDir.y) / 0.5, 0.2, 1);
  atmo.uAtmoSun.value.set(sunDir.x, sunDir.y, sunDir.z, 0.85 * power * low);
  tmpC.copy(sun.color).multiplyScalar(1.08);
  atmo.uAtmoGlow.value.copy(fog.color).lerp(tmpC, 0.6);
  atmo.uAtmoHazeCol.value.copy(fog.color).lerp(hemi.color, 0.3);
  // Thick weather fog already hides the distance: the haze must not thicken with it.
  const span = Math.max(260, fog.far);
  atmo.uAtmoHaze.value.set((0.9 * haze) / span, eyeY - 6, 1 / 26, 0.62);
}

const sx = new THREE.Vector3();
const sy = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/**
 * Move the shadow focus onto the shadow map's texel grid, so shadow edges hold still while the
 * rider moves instead of crawling. `texel` is the map's footprint per texel in metres.
 */
export function snapShadowFocus(focus: THREE.Vector3, sunDir: THREE.Vector3, texel: number, out: THREE.Vector3): THREE.Vector3 {
  sx.crossVectors(UP, sunDir).normalize();
  sy.crossVectors(sunDir, sx);
  const px = focus.dot(sx);
  const py = focus.dot(sy);
  return out
    .copy(focus)
    .addScaledVector(sx, Math.round(px / texel) * texel - px)
    .addScaledVector(sy, Math.round(py / texel) * texel - py);
}

/**
 * Surface breakup for plants, for a shader that is already being patched: leaf-sized mottling on
 * crowns ('leaf') or streaks running up a trunk ('bark'), from the shared detail texture in world
 * space. Fades with distance, so far trees stay clean shapes.
 */
export function plantDetail(shader: { uniforms: Record<string, THREE.IUniform>; fragmentShader: string }, kind: 'leaf' | 'bark', amount: number): void {
  shader.uniforms.uDetail = { value: detailTexture() };
  shader.uniforms.uLookLow = atmo.uLookLow;
  const uv = kind === 'leaf' ? 'pW.xz * 0.31 + pW.y * vec2(0.23, 0.17)' : 'vec2((pW.x + pW.z) * 1.3, pW.y * 0.11)';
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform sampler2D uDetail;')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      #ifdef USE_FOG
        if (uLookLow < 0.5) {
          vec3 pW = vFogRay + cameraPosition;
          float pFade = 1.0 - smoothstep(20.0, 75.0, vFogDepth);
          vec4 pT = texture2D(uDetail, ${uv});
          diffuseColor.rgb *= 1.0 + (pT.r - 0.5 + (pT.g - 0.5) * 0.6) * ${amount.toFixed(3)} * pFade;
        }
      #endif`
    );
}

// ---------------------------------------------------------------------------------------------
// Water
// ---------------------------------------------------------------------------------------------

export interface ShoreMap {
  /** One byte per cell: water depth over the ground there, 0 at the waterline, 255 at `SHORE_DEPTH` m or more. */
  data: Uint8Array;
  size: number;
  minX: number;
  minZ: number;
  spanX: number;
  spanZ: number;
}
export const SHORE_DEPTH = 4;

/**
 * Open water: three layers of ripples drifting across each other (from the detail texture), the sky
 * mirrored at grazing angles, pale shallows over the ground the shore map knows about and a line of
 * foam working along the waterline. `waves` 0..1 (ice and still pools take less).
 */
export function waterLook(mat: THREE.MeshStandardMaterial, time: THREE.IUniform, shore: ShoreMap | null, waves = 1): void {
  let shoreTex: THREE.DataTexture | null = null;
  if (shore) {
    shoreTex = new THREE.DataTexture(shore.data, shore.size, shore.size, THREE.RedFormat);
    shoreTex.magFilter = shoreTex.minFilter = THREE.LinearFilter;
    shoreTex.wrapS = shoreTex.wrapT = THREE.ClampToEdgeWrapping;
    shoreTex.needsUpdate = true;
    mat.addEventListener('dispose', () => shoreTex?.dispose());
  }
  mat.flatShading = false;
  mat.defines = { ...(mat.defines ?? {}), ...(shore ? { WATER_SHORE: '' } : {}) };
  mat.onBeforeCompile = (shader) => {
    withAtmo(shader);
    shader.uniforms.uDetail = { value: detailTexture() };
    shader.uniforms.uTime = time;
    shader.uniforms.uWater = { value: waves };
    if (shore && shoreTex) {
      shader.uniforms.uShore = { value: shoreTex };
      shader.uniforms.uShoreBox = { value: new THREE.Vector4(shore.minX, shore.minZ, 1 / shore.spanX, 1 / shore.spanZ) };
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWWorld;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uDetail;
        uniform float uTime;
        uniform float uWater;
        #ifndef USE_FOG
          uniform float uLookLow;
        #endif
        #ifdef WATER_SHORE
          uniform sampler2D uShore;
          uniform vec4 uShoreBox;
        #endif
        varying vec3 vWWorld;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 wBump = vec2(0.0);
        float wFoam = 0.0;
        if (uLookLow < 0.5) {
          vec2 wUv = vWWorld.xz;
          float wDist = length(vViewPosition);
          vec4 w1 = texture2D(uDetail, wUv * 0.019 + uTime * vec2(0.006, 0.004));
          vec4 w2 = texture2D(uDetail, wUv.yx * 0.053 + uTime * vec2(-0.011, 0.007));
          vec4 w3 = texture2D(uDetail, wUv * 0.21 + uTime * vec2(-0.02, 0.016));
          wBump = ((w1.ba - 0.5) * 0.9 + (w2.ba - 0.5) * 0.7 + (w3.ba - 0.5) * 0.5 * (1.0 - smoothstep(25.0, 120.0, wDist))) * uWater;
          // Broad patches of ruffled and slick water.
          diffuseColor.rgb *= 1.0 + (w1.g - 0.5) * 0.3 * uWater;
          #ifdef WATER_SHORE
            vec2 sUv = (wUv - uShoreBox.xy) * uShoreBox.zw;
            if (sUv.x > 0.0 && sUv.x < 1.0 && sUv.y > 0.0 && sUv.y < 1.0) {
              float wDepth = texture2D(uShore, sUv).r;
              // Shallows: the bed shows through, paler and greener.
              diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.3, 1.7, 1.45) + vec3(0.03, 0.07, 0.06), diffuseColor.rgb, smoothstep(0.0, 0.75, wDepth));
              // Foam: a ragged line that breathes in and out along the waterline.
              float wLine = 0.13 + 0.07 * sin(uTime * 0.7 + w1.g * 9.0);
              wFoam = smoothstep(wLine, wLine * 0.25, wDepth) * smoothstep(0.3, 0.55, w3.r * 0.6 + w2.g * 0.4 + (wLine - wDepth) * 2.0) * step(0.004, wDepth);
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 0.96), wFoam * 0.9 * uWater);
            }
          #endif
        }`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        normal = normalize(normal + mat3(viewMatrix) * vec3(wBump.x, 0.0, wBump.y) * 0.55);`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #ifdef USE_FOG
          {
            // The sky on the water: nothing looking straight down, a mirror toward the horizon.
            float wF = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 5.0);
            reflectedLight.indirectSpecular += mix(fogColor, uAtmoHazeCol, 0.5) * wF * 0.5 * (1.0 - wFoam);
          }
        #endif`
      );
  };
}
