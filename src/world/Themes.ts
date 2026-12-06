import { SurfaceType } from '../types';
import { EXTRA_THEMES } from './ThemesExtra';

export type PropKind =
  | 'pine'
  | 'fir'
  | 'larch'
  | 'birch'
  | 'snag'
  | 'juniper'
  | 'bush'
  | 'sage'
  | 'yucca'
  | 'fern';

export interface ThemeLook {
  /** Low haze layer, as a multiple of the default (1). */
  haze?: number;
  /** Colour grade: tint multiplied into the shadows and into the highlights. */
  shadowTint?: [number, number, number];
  highTint?: [number, number, number];
  saturation?: number;
  contrast?: number;
  /** Ripple strength on open water, 0..1 (default 1; ice and still pools take less). */
  waves?: number;
  /** Bedding lines and stains on steep rock, 0..1 (default 0.5). */
  rock?: number;
  /** Light shafts from the sun, 0..1. */
  rays?: number;
}

export interface ZoneTheme {
  // --- sky & light ---
  skyTop: number;
  skyMid: number;
  skyHorizon: number;
  sunDir: [number, number, number]; // direction TOWARD the sun
  sunColor: number;
  sunIntensity: number;
  sunDisc: number; // colour of the visible sun
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  exposure: number;
  cloudColor: number;
  cloudShade: number;
  cloudCount: number;
  // --- backdrop mountains ---
  peaks: { color: number; snow: number | null; height: number; mesa: boolean; haze: number };
  // --- ground ---
  offTrailSurface: SurfaceType;
  palette: {
    ground: number[];
    dry: number[];
    dryAmount: number;
    rock: number[];
    snow?: number;
    dirt: number;
    dirtDark: number;
    dirtLight: number;
    mud: number;
    trailRock: number;
  };
  terrain: {
    noiseAmp: number;
    noiseScale: number;
    detailAmp: number;
    wallAmp: number; // + valley walls, - ridge / mesa drop-offs
    wallStart: number;
    wallEnd: number; // keep <= 80
    rockSlope: number;
    snowLine?: number;
    farRelief: number;
    farRise: number;
  };
  // --- scenery ---
  trees: { kind: PropKind; weight: number; tint: number[] }[];
  treeDensity: number; // 0..1 coverage inside groves
  groveScale: number; // metres: size of forest clumps vs clearings
  groveBias: number; // -1..1: higher = more open ground
  understory: { kind: PropKind; weight: number; tint: number[] }[];
  understoryDensity: number;
  rockTint: number[];
  rockDensity: number;
  boulderDensity: number;
  grassTint: number[];
  grassDensity: number;
  flowerColors: number[];
  flowerDensity: number;
  water?: { level: number; color: number }; // level relative to the trail's lowest point
  accent: number; // course furniture colour (flags, banners)
  motes: { color: number; count: number; size: number; drift: [number, number, number]; opacity: number };
  birds: number;
  ambience: { wind: number; tone: number; birdsong: number };
  /** Rendering-only finish: haze and the colour grade (src/world/Look.ts, src/engine/PostFx.ts). All optional. */
  look?: ThemeLook;
  /** Night ride: stars and a moon in the sky, a lamp on the bars, lanterns along the trail. */
  night?: { stars: number; lantern: number; lamp: number };
}

export const THEMES: Record<string, ZoneTheme> = {
  // Golden-hour alpine meadow: warm, friendly, wide open.
  meadow: {
    skyTop: 0x3d6dc4,
    skyMid: 0x9cc3ea,
    skyHorizon: 0xffdcae,
    sunDir: [-0.62, 0.36, 0.5],
    sunColor: 0xffd9a6,
    sunIntensity: 3.1,
    sunDisc: 0xfff1cf,
    hemiSky: 0xbcd6ff,
    hemiGround: 0x8a7a4e,
    hemiIntensity: 1.66,
    fogColor: 0xf0d6b4,
    fogNear: 70,
    fogFar: 880,
    exposure: 1.12,
    cloudColor: 0xfff3e2,
    cloudShade: 0xe2b99c,
    cloudCount: 14,
    peaks: { color: 0x7d8aa6, snow: 0xfdf3ea, height: 420, mesa: false, haze: 0.5 },
    offTrailSurface: 'grass',
    palette: {
      ground: [0x4c7a2a, 0x5f8f31, 0x77a63a, 0x93b848],
      dry: [0xb9ad55, 0xa59848],
      dryAmount: 0.6,
      rock: [0x7b746c, 0x958c80, 0xaca294],
      dirt: 0xa97a4c,
      dirtDark: 0x6f4a2b,
      dirtLight: 0xcda06c,
      mud: 0x4b3423,
      trailRock: 0x8c8780,
    },
    terrain: {
      noiseAmp: 3.2,
      noiseScale: 120,
      detailAmp: 0.5,
      wallAmp: 34,
      wallStart: 42,
      wallEnd: 80,
      rockSlope: 0.62,
      snowLine: 108,
      farRelief: 90,
      farRise: 60,
    },
    trees: [
      { kind: 'pine', weight: 5, tint: [0x2f6a35, 0x3b7a3c, 0x2a5c33] },
      { kind: 'fir', weight: 3, tint: [0x245a34, 0x2f6a3c] },
      { kind: 'larch', weight: 2, tint: [0xd9a53a, 0xc98d2c, 0xe3b94a] },
      { kind: 'birch', weight: 1.5, tint: [0x8fb244, 0xa8c04a, 0xd6b93e] },
    ],
    treeDensity: 0.62,
    groveScale: 95,
    groveBias: 0.12,
    understory: [{ kind: 'bush', weight: 1, tint: [0x4f8a36, 0x6a9a3c, 0x3f7a34] }],
    understoryDensity: 0.35,
    rockTint: [0x8d8880, 0xa39b90, 0x77736e],
    rockDensity: 0.3,
    boulderDensity: 0.1,
    grassTint: [0x6fa63a, 0x8ab844, 0xa6c452, 0xc2c45a],
    grassDensity: 1,
    flowerColors: [0xffd447, 0xf6f1e4, 0xe76f51, 0x7aa7ff, 0xf2a7c8],
    flowerDensity: 1,
    water: { level: -9, color: 0x3f8fb0 },
    accent: 0xff8a2a,
    motes: { color: 0xfff2b0, count: 340, size: 0.055, drift: [0.5, 0.12, 0.25], opacity: 0.6 },
    birds: 7,
    ambience: { wind: 0.45, tone: 420, birdsong: 1.6 },
    look: { haze: 1, shadowTint: [0.94, 0.98, 1.08], highTint: [1.05, 1.01, 0.94], contrast: 1.03, rays: 0.5 },
  },

  // Desert sunset: red rock, long shadows, big sky.
  mesa: {
    skyTop: 0x2c3a82,
    skyMid: 0xb07aa6,
    skyHorizon: 0xffa35e,
    sunDir: [0.55, 0.26, 0.62],
    sunColor: 0xffb27a,
    sunIntensity: 3.3,
    sunDisc: 0xffe2b0,
    hemiSky: 0xa9b6f0,
    hemiGround: 0xa86a48,
    hemiIntensity: 1.57,
    fogColor: 0xf2b58a,
    fogNear: 90,
    fogFar: 1000,
    exposure: 1.12,
    cloudColor: 0xffd9c0,
    cloudShade: 0xd98a78,
    cloudCount: 9,
    peaks: { color: 0xb5593a, snow: null, height: 300, mesa: true, haze: 0.55 },
    offTrailSurface: 'dirt',
    palette: {
      ground: [0xb05f38, 0xbd6c42, 0xc97a4c, 0xc27448],
      dry: [0x8f9a5e, 0x7c8a54],
      dryAmount: 0.42,
      rock: [0x9c4329, 0xb85a36, 0x82351f, 0xc96f45],
      dirt: 0xe9bd90,
      dirtDark: 0x9a5632,
      dirtLight: 0xf8dcb8,
      mud: 0x7a4a30,
      trailRock: 0xb06a48,
    },
    terrain: {
      noiseAmp: 2.6,
      noiseScale: 150,
      detailAmp: 0.45,
      wallAmp: -26,
      wallStart: 40,
      wallEnd: 78,
      rockSlope: 0.45,
      farRelief: 70,
      farRise: -30,
    },
    trees: [
      { kind: 'juniper', weight: 5, tint: [0x4f6b3a, 0x5d7a42, 0x44603a] },
      { kind: 'snag', weight: 1.2, tint: [0xb09a82, 0x9a846c] },
    ],
    treeDensity: 0.26,
    groveScale: 70,
    groveBias: 0.2,
    understory: [
      { kind: 'sage', weight: 4, tint: [0x8fa074, 0x7d9068, 0xa2ae80] },
      { kind: 'yucca', weight: 1.4, tint: [0x7a9a52, 0x8aa85c] },
    ],
    understoryDensity: 0.7,
    rockTint: [0xb5593a, 0x9c4329, 0xc96f45],
    rockDensity: 0.5,
    boulderDensity: 0.3,
    grassTint: [0xc9b06a, 0xb89c5a, 0xa8a868],
    grassDensity: 0.4,
    flowerColors: [0xffd447, 0xff8a5c, 0xf2e6c8],
    flowerDensity: 0.25,
    accent: 0x34d0c0,
    motes: { color: 0xffc890, count: 300, size: 0.07, drift: [1.6, 0.05, 0.5], opacity: 0.6 },
    birds: 4,
    ambience: { wind: 0.8, tone: 620, birdsong: 0.25 },
    look: { rock: 0.8, haze: 0.8, shadowTint: [0.98, 0.93, 1.1], highTint: [1.06, 1.0, 0.92], contrast: 1.04, rays: 0.6 },
  },

  // Misty old-growth forest: dark, damp and close.
  forest: {
    skyTop: 0x6d9aa8,
    skyMid: 0xa9c9c6,
    skyHorizon: 0xdbe9dc,
    sunDir: [0.4, 0.62, -0.45],
    sunColor: 0xfff1cf,
    sunIntensity: 2.6,
    sunDisc: 0xfffbe8,
    hemiSky: 0xb9dccf,
    hemiGround: 0x4a5a3a,
    hemiIntensity: 1.75,
    fogColor: 0xb4cfc0,
    fogNear: 26,
    fogFar: 340,
    exposure: 1.15,
    cloudColor: 0xf4f8f2,
    cloudShade: 0xbfd2c8,
    cloudCount: 18,
    peaks: { color: 0x4a6e62, snow: null, height: 260, mesa: false, haze: 0.72 },
    offTrailSurface: 'grass',
    palette: {
      ground: [0x2e5a2c, 0x3b6a32, 0x4c7a38, 0x5a8842],
      dry: [0x6b5936, 0x5a492c, 0x7a6840],
      dryAmount: 0.75,
      rock: [0x56605a, 0x6b756c, 0x444d48],
      dirt: 0x735539,
      dirtDark: 0x45311f,
      dirtLight: 0x8f6e4a,
      mud: 0x3a2a1c,
      trailRock: 0x6a726c,
    },
    terrain: {
      noiseAmp: 4.2,
      noiseScale: 90,
      detailAmp: 0.7,
      wallAmp: 24,
      wallStart: 36,
      wallEnd: 80,
      rockSlope: 0.75,
      farRelief: 60,
      farRise: 40,
    },
    trees: [
      { kind: 'fir', weight: 6, tint: [0x1f4f33, 0x265a38, 0x1a442d] },
      { kind: 'pine', weight: 3, tint: [0x2a5f36, 0x23522f] },
      { kind: 'snag', weight: 0.5, tint: [0x7a6a58] },
      { kind: 'birch', weight: 1, tint: [0x6a9a3e, 0x7dab46] },
    ],
    treeDensity: 0.95,
    groveScale: 60,
    groveBias: -0.5,
    understory: [
      { kind: 'fern', weight: 5, tint: [0x4f8f3a, 0x5fa044, 0x3f7a34] },
      { kind: 'bush', weight: 1.5, tint: [0x3a6e34, 0x2f5f30] },
    ],
    understoryDensity: 1,
    rockTint: [0x5d6a5c, 0x6f7c68, 0x4c5a4c],
    rockDensity: 0.55,
    boulderDensity: 0.25,
    grassTint: [0x4f8a36, 0x5f9a3e, 0x3f7a32],
    grassDensity: 0.7,
    flowerColors: [0xf6f1e4, 0xd9c8ff, 0xffe08a],
    flowerDensity: 0.3,
    water: { level: -6, color: 0x3c6f66 },
    accent: 0xffc93c,
    motes: { color: 0xe6ffd0, count: 420, size: 0.055, drift: [0.15, -0.22, 0.1], opacity: 0.55 },
    birds: 3,
    ambience: { wind: 0.3, tone: 300, birdsong: 2.4 },
    look: { haze: 1.3, shadowTint: [0.9, 1.0, 1.03], highTint: [1.07, 1.04, 0.9], contrast: 1.02, rays: 0.9 },
  },

  // Abandoned slate quarry under a crisp midday sky.
  quarry: {
    skyTop: 0x2466c8,
    skyMid: 0x7fb4ea,
    skyHorizon: 0xcfe6f7,
    sunDir: [0.35, 0.78, 0.5],
    sunColor: 0xfff6e2,
    sunIntensity: 3.0,
    sunDisc: 0xffffff,
    hemiSky: 0xbfdcff,
    hemiGround: 0x6a6a62,
    hemiIntensity: 1.84,
    fogColor: 0xc9e0f0,
    fogNear: 110,
    fogFar: 1050,
    exposure: 1.08,
    cloudColor: 0xffffff,
    cloudShade: 0xc6d6e6,
    cloudCount: 20,
    peaks: { color: 0x66788a, snow: null, height: 240, mesa: false, haze: 0.5 },
    offTrailSurface: 'rock',
    palette: {
      ground: [0x6c7a52, 0x7d885a, 0x8c9466, 0x7a8260],
      dry: [0x9a968c, 0x86837b, 0xa8a49a],
      dryAmount: 0.85,
      rock: [0x525c6a, 0x66707e, 0x414956, 0x7a8492],
      dirt: 0xa39884,
      dirtDark: 0x6f675a,
      dirtLight: 0xbdb39f,
      mud: 0x4f4a42,
      trailRock: 0x6f7986,
    },
    terrain: {
      noiseAmp: 3.6,
      noiseScale: 110,
      detailAmp: 0.9,
      wallAmp: 30,
      wallStart: 34,
      wallEnd: 76,
      rockSlope: 0.36,
      farRelief: 55,
      farRise: 30,
    },
    trees: [
      { kind: 'birch', weight: 4, tint: [0x86b04a, 0x9cc054, 0xc4c04a] },
      { kind: 'pine', weight: 3, tint: [0x356e3c, 0x2c6036] },
      { kind: 'snag', weight: 0.6, tint: [0x8a7c6c] },
    ],
    treeDensity: 0.4,
    groveScale: 75,
    groveBias: 0.28,
    understory: [{ kind: 'bush', weight: 1, tint: [0x5f8a3e, 0x7a9a48] }],
    understoryDensity: 0.45,
    rockTint: [0x5a6472, 0x6c7684, 0x4a5360],
    rockDensity: 0.85,
    boulderDensity: 0.5,
    grassTint: [0x8a9a54, 0x9aa85e, 0xb0b06a],
    grassDensity: 0.5,
    flowerColors: [0xffd447, 0xf6f1e4, 0xb48cff],
    flowerDensity: 0.45,
    water: { level: -5, color: 0x2f7f8f },
    accent: 0xff5a4a,
    motes: { color: 0xf0f4f8, count: 220, size: 0.06, drift: [0.8, 0.04, 0.3], opacity: 0.5 },
    birds: 6,
    ambience: { wind: 0.55, tone: 520, birdsong: 0.9 },
    look: { rock: 1, haze: 1.25, shadowTint: [0.95, 0.98, 1.07], highTint: [1.03, 1.01, 0.97], contrast: 1.04, rays: 0.5 },
  },

  // Late-October woodland an hour before sunset: copper, gold and long shadows.
  autumn: {
    skyTop: 0x3f66a6,
    skyMid: 0xc4b6a8,
    skyHorizon: 0xffd29a,
    sunDir: [0.52, 0.3, -0.56],
    sunColor: 0xffc88c,
    sunIntensity: 3.2,
    sunDisc: 0xfff0d0,
    hemiSky: 0xc2d0f0,
    hemiGround: 0x8a6238,
    hemiIntensity: 1.7,
    fogColor: 0xecc79c,
    fogNear: 38,
    fogFar: 560,
    exposure: 1.12,
    cloudColor: 0xffe9cf,
    cloudShade: 0xd69c80,
    cloudCount: 11,
    peaks: { color: 0x8a6a58, snow: null, height: 300, mesa: false, haze: 0.6 },
    offTrailSurface: 'grass',
    palette: {
      ground: [0x6b6f2c, 0x7c7a30, 0x8d8234, 0x5c682c],
      dry: [0xb9742c, 0xa65a26, 0xc98d36, 0x94482a],
      dryAmount: 0.85,
      rock: [0x6a6258, 0x82796c, 0x544d46],
      dirt: 0x8f6338,
      dirtDark: 0x573920,
      dirtLight: 0xb08450,
      mud: 0x3e2a1a,
      trailRock: 0x7a7268,
    },
    terrain: {
      noiseAmp: 4.0,
      noiseScale: 100,
      detailAmp: 0.7,
      wallAmp: 26,
      wallStart: 38,
      wallEnd: 80,
      rockSlope: 0.7,
      farRelief: 70,
      farRise: 45,
    },
    trees: [
      { kind: 'birch', weight: 5, tint: [0xe29a2c, 0xd9742a, 0xc54a26, 0xe9b93a, 0xb83a24] },
      { kind: 'larch', weight: 3, tint: [0xdfa935, 0xcf8f2a, 0xe8bf4c] },
      { kind: 'fir', weight: 2.2, tint: [0x24553a, 0x2c6040] },
      { kind: 'snag', weight: 0.5, tint: [0x8a7662] },
    ],
    treeDensity: 0.82,
    groveScale: 70,
    groveBias: -0.22,
    understory: [
      { kind: 'bush', weight: 3, tint: [0xb5542a, 0xc9782e, 0x8a7a2e] },
      { kind: 'fern', weight: 3, tint: [0xa8882e, 0xc29a34, 0x7a7a30] },
    ],
    understoryDensity: 0.8,
    rockTint: [0x6f675c, 0x857c70, 0x5a534a],
    rockDensity: 0.45,
    boulderDensity: 0.2,
    grassTint: [0x9a9038, 0xb59a3c, 0xc9a646],
    grassDensity: 0.7,
    flowerColors: [0xe9b93a, 0xd9742a, 0xc54a26],
    flowerDensity: 0.5,
    water: { level: -7, color: 0x2f6a72 },
    accent: 0x35c8f0,
    motes: { color: 0xf0a23c, count: 460, size: 0.1, drift: [0.7, -0.75, 0.3], opacity: 0.85 },
    birds: 5,
    ambience: { wind: 0.5, tone: 380, birdsong: 0.9 },
    look: { haze: 1.1, shadowTint: [0.96, 0.94, 1.07], highTint: [1.07, 1.0, 0.9], contrast: 1.03, rays: 0.8 },
  },

  // A lantern-lit jump park under a full moon.
  night: {
    skyTop: 0x040816,
    skyMid: 0x0c1836,
    skyHorizon: 0x22345e,
    sunDir: [-0.34, 0.4, 0.85],
    sunColor: 0xa8c0ff,
    sunIntensity: 1.9,
    sunDisc: 0xf2f5ff,
    hemiSky: 0x5a78c8,
    hemiGround: 0x1e2636,
    hemiIntensity: 1.35,
    fogColor: 0x121c38,
    fogNear: 50,
    fogFar: 620,
    exposure: 1.18,
    cloudColor: 0x202c52,
    cloudShade: 0x0e1630,
    cloudCount: 5,
    peaks: { color: 0x1a2646, snow: 0x8ea2d6, height: 380, mesa: false, haze: 0.35 },
    offTrailSurface: 'grass',
    palette: {
      ground: [0x466e3c, 0x52803f, 0x5e8a46, 0x3e6238],
      dry: [0x7c7a4c, 0x6a6a44],
      dryAmount: 0.5,
      rock: [0x6a7284, 0x808a9c, 0x566070],
      dirt: 0xc9a57c,
      dirtDark: 0x8a6a4a,
      dirtLight: 0xe6c8a0,
      mud: 0x4a3828,
      trailRock: 0x808894,
    },
    terrain: {
      noiseAmp: 3.0,
      noiseScale: 130,
      detailAmp: 0.5,
      wallAmp: 30,
      wallStart: 44,
      wallEnd: 80,
      rockSlope: 0.6,
      farRelief: 80,
      farRise: 50,
    },
    trees: [
      { kind: 'pine', weight: 5, tint: [0x2f6a3c, 0x387844, 0x2a5c36] },
      { kind: 'fir', weight: 3, tint: [0x245a38, 0x2f6a42] },
      { kind: 'snag', weight: 0.4, tint: [0x8a8478] },
    ],
    treeDensity: 0.6,
    groveScale: 85,
    groveBias: 0.05,
    understory: [{ kind: 'bush', weight: 1, tint: [0x44783c, 0x528644] }],
    understoryDensity: 0.4,
    rockTint: [0x727a8c, 0x8a92a4, 0x5e6676],
    rockDensity: 0.4,
    boulderDensity: 0.2,
    grassTint: [0x5a8a44, 0x6a9a4c, 0x7aa856],
    grassDensity: 0.8,
    flowerColors: [0xeaf0ff, 0xb8c8ff],
    flowerDensity: 0.3,
    water: { level: -8, color: 0x1c3a66 },
    accent: 0xff4fa0,
    motes: { color: 0xd8ff6a, count: 300, size: 0.085, drift: [0.12, 0.05, 0.1], opacity: 0.95 },
    birds: 0,
    ambience: { wind: 0.35, tone: 260, birdsong: 0 },
    look: { haze: 0.6, shadowTint: [0.9, 0.96, 1.1], highTint: [1.0, 1.0, 1.0], rays: 0.3 },
    night: { stars: 1, lantern: 0xffc46a, lamp: 0xfff0d2 },
  },

  // Above the tree line at dawn: an exposed ridge with the whole range below.
  alpine: {
    skyTop: 0x24387c,
    skyMid: 0xa68cc4,
    skyHorizon: 0xffbf9c,
    sunDir: [0.7, 0.2, 0.52],
    sunColor: 0xffc49a,
    sunIntensity: 3.2,
    sunDisc: 0xfff0d8,
    hemiSky: 0xa9b9f2,
    hemiGround: 0x7a7284,
    hemiIntensity: 1.75,
    fogColor: 0xe9c2c0,
    fogNear: 140,
    fogFar: 1400,
    exposure: 1.12,
    cloudColor: 0xffe6da,
    cloudShade: 0xc79ab4,
    cloudCount: 12,
    peaks: { color: 0x6a7296, snow: 0xfff0ea, height: 620, mesa: false, haze: 0.42 },
    offTrailSurface: 'grass',
    palette: {
      ground: [0x66784a, 0x7a8852, 0x8a9460, 0x9a9a66],
      dry: [0xa69c6c, 0x94885e],
      dryAmount: 0.7,
      rock: [0x747a86, 0x8e94a0, 0x5a606c, 0xa2a6b0],
      snow: 0xf6f3f6,
      dirt: 0x8f7a64,
      dirtDark: 0x5f4f40,
      dirtLight: 0xab967c,
      mud: 0x45382e,
      trailRock: 0x858b96,
    },
    terrain: {
      noiseAmp: 4.5,
      noiseScale: 130,
      detailAmp: 1.0,
      wallAmp: -44,
      wallStart: 26,
      wallEnd: 80,
      rockSlope: 0.4,
      snowLine: 112,
      farRelief: 150,
      farRise: -70,
    },
    trees: [
      { kind: 'pine', weight: 3, tint: [0x2f5f3a, 0x3a6a40] },
      { kind: 'snag', weight: 1, tint: [0x9a8f84] },
    ],
    treeDensity: 0.14,
    groveScale: 60,
    groveBias: 0.42,
    understory: [{ kind: 'bush', weight: 1, tint: [0x6a7a44, 0x7a864a] }],
    understoryDensity: 0.3,
    rockTint: [0x7c828e, 0x9298a4, 0x646a76],
    rockDensity: 1,
    boulderDensity: 0.6,
    grassTint: [0x8a9654, 0x9aa25e, 0xb2aa6a],
    grassDensity: 0.55,
    flowerColors: [0xf6f1e4, 0xb48cff, 0xffd447, 0x7aa7ff],
    flowerDensity: 0.5,
    accent: 0xffd23c,
    motes: { color: 0xffffff, count: 520, size: 0.07, drift: [1.4, -1.1, 0.4], opacity: 0.8 },
    birds: 3,
    ambience: { wind: 1.0, tone: 760, birdsong: 0.1 },
    look: { haze: 1, shadowTint: [0.93, 0.96, 1.1], highTint: [1.07, 1.0, 0.94], contrast: 1.03, rays: 0.7 },
  },
};

Object.assign(THEMES, EXTRA_THEMES);
