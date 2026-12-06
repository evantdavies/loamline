/**
 * Recorded soundscapes, one per theme: a looping bed plus spot sounds (animals, creaks, far-off
 * machinery) played at random times and stereo positions. Audio only: the randomness here never
 * touches physics or the world. Segment names refer to the theme's sprite (tools/sfx/sounds.json).
 */
export interface SpotDef {
  /** Segment name in the set (one or more variations). */
  id: string;
  /** Seconds between plays: uniform in [min, max]. */
  every: [number, number];
  /** Level range before the ambience bus. */
  gain: [number, number];
  /** Largest stereo offset either side (default 0.85). */
  pan?: number;
  /** Distance: a low-pass at this many Hz (the sound is somewhere far off). */
  far?: number;
}

export interface Soundscape {
  set: string;
  bed: string;
  bedGain: number;
  spots: SpotDef[];
}

export const SOUNDSCAPES: Record<string, Soundscape> = {
  meadow: {
    set: 'amb_meadow',
    bed: 'meadow_bed',
    bedGain: 0.24,
    spots: [
      { id: 'meadow_cow', every: [16, 38], gain: [0.16, 0.42], far: 2600 },
      { id: 'meadow_bells', every: [20, 44], gain: [0.1, 0.24], pan: 0.7 },
    ],
  },
  alpine: {
    set: 'amb_alpine',
    bed: 'alpine_bed',
    bedGain: 0.24,
    spots: [
      { id: 'alpine_bells', every: [18, 40], gain: [0.18, 0.36] },
      { id: 'alpine_marmot', every: [28, 60], gain: [0.1, 0.24], far: 4500 },
    ],
  },
  forest: {
    set: 'amb_forest',
    bed: 'forest_bed',
    bedGain: 0.24,
    spots: [
      { id: 'forest_woodpecker', every: [20, 46], gain: [0.1, 0.24], far: 5000 },
      { id: 'forest_creak', every: [14, 34], gain: [0.16, 0.32] },
    ],
  },
  autumn: {
    set: 'amb_autumn',
    bed: 'autumn_bed',
    bedGain: 0.24,
    spots: [
      { id: 'autumn_crow', every: [18, 42], gain: [0.08, 0.2], far: 4000 },
      { id: 'autumn_leaves', every: [12, 30], gain: [0.16, 0.32], pan: 0.6 },
    ],
  },
  mesa: {
    set: 'amb_mesa',
    bed: 'mesa_bed',
    bedGain: 0.22,
    spots: [
      { id: 'mesa_hawk', every: [24, 55], gain: [0.08, 0.2], far: 6000 },
      { id: 'mesa_cicada', every: [14, 32], gain: [0.12, 0.26] },
    ],
  },
  quarry: {
    set: 'amb_quarry',
    bed: 'quarry_bed',
    bedGain: 0.22,
    spots: [
      { id: 'quarry_gravel', every: [14, 34], gain: [0.1, 0.24] },
      { id: 'quarry_machine', every: [26, 60], gain: [0.08, 0.18], far: 1800 },
    ],
  },
  coast: {
    set: 'amb_coast',
    bed: 'coast_bed',
    bedGain: 0.2,
    spots: [{ id: 'coast_gulls', every: [12, 30], gain: [0.08, 0.22], far: 6000 }],
  },
  night: {
    set: 'amb_night',
    bed: 'night_bed',
    bedGain: 0.24,
    spots: [
      { id: 'night_owl', every: [18, 40], gain: [0.1, 0.24], far: 3000 },
      { id: 'night_fox', every: [40, 90], gain: [0.06, 0.14], far: 2500 },
    ],
  },
  winter: {
    set: 'amb_winter',
    bed: 'winter_bed',
    bedGain: 0.22,
    spots: [
      { id: 'winter_raven', every: [22, 50], gain: [0.08, 0.2], far: 4000 },
      { id: 'winter_snowfall', every: [16, 36], gain: [0.12, 0.26] },
    ],
  },
};
