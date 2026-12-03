/**
 * Loamline's generated score: the musical decisions, with no Web Audio in here.
 *
 * Every trail theme has a style (key, mode, tempo, instrument colours, drum feel). A seed (the
 * trail id) picks the progressions and the main motif, so a trail always sounds like itself; a run
 * counter varies the form, the answers and the fills so repeated runs don't grate.
 *
 * Melodies are written in scale degrees (0 = tonic, 7 = the octave above) and kept singable:
 * mostly stepwise, a leap is answered by a step back the other way, strong beats land on chord
 * tones, phrases come in call / answer pairs and end on a long note followed by a rest.
 */

export type ModeName = 'major' | 'mixolydian' | 'dorian' | 'aeolian' | 'lydian';

export const SCALES: Record<ModeName, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
};

/** Chord roots as scale degrees; each progression is four chords. All diatonic, all consonant. */
const PROGRESSIONS: Record<ModeName, number[][]> = {
  major: [
    [0, 4, 5, 3],
    [0, 5, 3, 4],
    [0, 3, 0, 4],
    [5, 3, 0, 4],
    [0, 3, 5, 4],
    [3, 0, 4, 0],
  ],
  mixolydian: [
    [0, 6, 3, 0],
    [0, 3, 6, 3],
    [0, 6, 0, 3],
    [3, 6, 0, 0],
  ],
  dorian: [
    [0, 3, 0, 3],
    [0, 6, 3, 0],
    [0, 2, 3, 6],
    [0, 3, 6, 0],
  ],
  aeolian: [
    [0, 5, 2, 6],
    [0, 3, 5, 6],
    [0, 5, 3, 6],
    [5, 6, 0, 0],
  ],
  lydian: [
    [0, 1, 0, 1],
    [0, 1, 4, 0],
    [0, 5, 1, 0],
    [3, 1, 0, 0],
  ],
};

export type PadWave = 'sawtooth' | 'triangle' | 'square' | 'sine';
export type PluckKind = 'pluck' | 'mallet' | 'bell' | 'keys';
export type DrumFeel = 'straight' | 'halftime' | 'syncopated' | 'brush' | 'sparse' | 'none';
export type BassPattern = 'roots' | 'pulse' | 'syncopated' | 'long' | 'walk';
export type ArpPattern = 'up' | 'updown' | 'broken' | 'pedal' | 'sparse';

export interface MusicStyle {
  id: string;
  /** MIDI note of the tonic in the bass register (36 = C2 … 47 = B2). */
  root: number;
  mode: ModeName;
  bpm: number;
  /** 0..0.2: how far off-beat eighths are pushed late. */
  swing: number;
  /** Bars per chord (slow harmonic rhythm = 2). */
  barsPerChord: 1 | 2;
  pad: { wave: PadWave; cutoff: number; detune: number; attack: number; level: number; seventh: boolean };
  bass: { wave: 'sawtooth' | 'triangle' | 'sine' | 'square'; cutoff: number; pattern: BassPattern; level: number };
  pluck: { kind: PluckKind; arp: ArpPattern; octave: number; level: number; decay: number };
  lead: { wave: 'triangle' | 'sine' | 'square' | 'sawtooth'; octave: number; vibrato: number; level: number; cutoff: number; density: number };
  drums: { feel: DrumFeel; level: number; hat: number; kickTone: number };
  reverb: number;
  delay: { beats: number; feedback: number; wet: number };
}

/** One style per trail theme. Unknown themes (a future one) borrow the closest by hash. */
export const THEME_STYLES: Record<string, MusicStyle> = {
  // Honey Run: warm and unhurried, golden hour. D major, a light swing.
  meadow: {
    id: 'meadow', root: 38, mode: 'major', bpm: 90, swing: 0.1, barsPerChord: 2,
    pad: { wave: 'triangle', cutoff: 1800, detune: 7, attack: 0.9, level: 0.16, seventh: false },
    bass: { wave: 'triangle', cutoff: 700, pattern: 'roots', level: 0.34 },
    pluck: { kind: 'pluck', arp: 'updown', octave: 2, level: 0.1, decay: 0.32 },
    lead: { wave: 'triangle', octave: 2, vibrato: 9, level: 0.11, cutoff: 3200, density: 0.55 },
    drums: { feel: 'brush', level: 0.8, hat: 0.6, kickTone: 58 },
    reverb: 0.28, delay: { beats: 0.75, feedback: 0.28, wet: 0.14 },
  },
  // Red Mesa: sparse and wide, sunset desert. E dorian, long delays, half-time drums.
  mesa: {
    id: 'mesa', root: 40, mode: 'dorian', bpm: 84, swing: 0, barsPerChord: 2,
    pad: { wave: 'sawtooth', cutoff: 1100, detune: 12, attack: 1.4, level: 0.12, seventh: true },
    bass: { wave: 'sine', cutoff: 500, pattern: 'long', level: 0.32 },
    pluck: { kind: 'pluck', arp: 'sparse', octave: 2, level: 0.1, decay: 0.5 },
    lead: { wave: 'sine', octave: 2, vibrato: 14, level: 0.12, cutoff: 2600, density: 0.4 },
    drums: { feel: 'halftime', level: 0.75, hat: 0.4, kickTone: 52 },
    reverb: 0.42, delay: { beats: 1.5, feedback: 0.36, wet: 0.2 },
  },
  // Mossback: tight forest singletrack. A minor, woody mallets, brushed drums.
  forest: {
    id: 'forest', root: 45, mode: 'aeolian', bpm: 96, swing: 0.06, barsPerChord: 2,
    pad: { wave: 'triangle', cutoff: 1300, detune: 6, attack: 1.0, level: 0.14, seventh: false },
    bass: { wave: 'triangle', cutoff: 600, pattern: 'syncopated', level: 0.36 },
    pluck: { kind: 'mallet', arp: 'broken', octave: 2, level: 0.12, decay: 0.4 },
    lead: { wave: 'sine', octave: 2, vibrato: 7, level: 0.12, cutoff: 2400, density: 0.5 },
    drums: { feel: 'brush', level: 0.85, hat: 0.55, kickTone: 55 },
    reverb: 0.3, delay: { beats: 0.5, feedback: 0.22, wet: 0.1 },
  },
  // Slate Works: quarry freeride. C minor, driving eighth bass, firmer drums.
  quarry: {
    id: 'quarry', root: 36, mode: 'aeolian', bpm: 108, swing: 0, barsPerChord: 2,
    pad: { wave: 'sawtooth', cutoff: 1000, detune: 10, attack: 0.7, level: 0.12, seventh: false },
    bass: { wave: 'sawtooth', cutoff: 480, pattern: 'pulse', level: 0.3 },
    pluck: { kind: 'pluck', arp: 'up', octave: 2, level: 0.09, decay: 0.22 },
    lead: { wave: 'square', octave: 2, vibrato: 6, level: 0.07, cutoff: 1900, density: 0.5 },
    drums: { feel: 'straight', level: 1, hat: 0.7, kickTone: 50 },
    reverb: 0.22, delay: { beats: 0.75, feedback: 0.25, wet: 0.1 },
  },
  // Tinderbox: fast autumn flow. F major, one chord a bar, bright arpeggio.
  autumn: {
    id: 'autumn', root: 41, mode: 'major', bpm: 116, swing: 0, barsPerChord: 1,
    pad: { wave: 'triangle', cutoff: 1900, detune: 8, attack: 0.6, level: 0.13, seventh: true },
    bass: { wave: 'triangle', cutoff: 800, pattern: 'pulse', level: 0.3 },
    pluck: { kind: 'keys', arp: 'up', octave: 2, level: 0.09, decay: 0.24 },
    lead: { wave: 'triangle', octave: 2, vibrato: 8, level: 0.11, cutoff: 3400, density: 0.55 },
    drums: { feel: 'straight', level: 0.9, hat: 0.65, kickTone: 56 },
    reverb: 0.24, delay: { beats: 0.75, feedback: 0.26, wet: 0.12 },
  },
  // Night Shift: dark and syncopated, lantern-lit. F# dorian, dotted-eighth delay.
  night: {
    id: 'night', root: 42, mode: 'dorian', bpm: 100, swing: 0, barsPerChord: 2,
    pad: { wave: 'sawtooth', cutoff: 850, detune: 9, attack: 1.1, level: 0.13, seventh: true },
    bass: { wave: 'sawtooth', cutoff: 420, pattern: 'syncopated', level: 0.32 },
    pluck: { kind: 'bell', arp: 'broken', octave: 2, level: 0.07, decay: 0.45 },
    lead: { wave: 'sine', octave: 2, vibrato: 10, level: 0.12, cutoff: 2000, density: 0.45 },
    drums: { feel: 'syncopated', level: 0.9, hat: 0.6, kickTone: 48 },
    reverb: 0.3, delay: { beats: 0.75, feedback: 0.38, wet: 0.18 },
  },
  // First Light: alpine ridge at dawn, everything faster. E major (lydian colour), bright.
  alpine: {
    id: 'alpine', root: 40, mode: 'lydian', bpm: 120, swing: 0, barsPerChord: 2,
    pad: { wave: 'sawtooth', cutoff: 1600, detune: 8, attack: 0.8, level: 0.12, seventh: false },
    bass: { wave: 'triangle', cutoff: 750, pattern: 'pulse', level: 0.32 },
    pluck: { kind: 'pluck', arp: 'updown', octave: 2, level: 0.09, decay: 0.24 },
    lead: { wave: 'triangle', octave: 2, vibrato: 8, level: 0.11, cutoff: 3600, density: 0.55 },
    drums: { feel: 'straight', level: 0.9, hat: 0.7, kickTone: 54 },
    reverb: 0.3, delay: { beats: 0.75, feedback: 0.3, wet: 0.13 },
  },
  // Headland: cliff-top coast. G mixolydian, wide and rolling.
  coast: {
    id: 'coast', root: 43, mode: 'mixolydian', bpm: 96, swing: 0.05, barsPerChord: 2,
    pad: { wave: 'triangle', cutoff: 1500, detune: 10, attack: 1.2, level: 0.15, seventh: false },
    bass: { wave: 'triangle', cutoff: 650, pattern: 'walk', level: 0.34 },
    pluck: { kind: 'pluck', arp: 'pedal', octave: 2, level: 0.09, decay: 0.36 },
    lead: { wave: 'triangle', octave: 2, vibrato: 10, level: 0.11, cutoff: 3000, density: 0.5 },
    drums: { feel: 'halftime', level: 0.8, hat: 0.5, kickTone: 54 },
    reverb: 0.36, delay: { beats: 1, feedback: 0.3, wet: 0.15 },
  },
  // Whiteout: snowbound forest. Glassy and slow: B-flat lydian bells, barely any drums.
  winter: {
    id: 'winter', root: 46, mode: 'lydian', bpm: 76, swing: 0, barsPerChord: 2,
    pad: { wave: 'sine', cutoff: 2600, detune: 5, attack: 1.6, level: 0.14, seventh: true },
    bass: { wave: 'sine', cutoff: 400, pattern: 'long', level: 0.3 },
    pluck: { kind: 'bell', arp: 'sparse', octave: 2, level: 0.08, decay: 0.8 },
    lead: { wave: 'sine', octave: 2, vibrato: 6, level: 0.12, cutoff: 4000, density: 0.4 },
    drums: { feel: 'sparse', level: 0.65, hat: 0.45, kickTone: 50 },
    reverb: 0.45, delay: { beats: 1, feedback: 0.34, wet: 0.17 },
  },
};

/** The calm piece under the main menu: pad and a slow mallet, no drums. */
export const MENU_STYLE: MusicStyle = {
  id: 'menu', root: 43, mode: 'major', bpm: 72, swing: 0, barsPerChord: 2,
  pad: { wave: 'triangle', cutoff: 1500, detune: 7, attack: 1.8, level: 0.16, seventh: true },
  bass: { wave: 'sine', cutoff: 400, pattern: 'long', level: 0.34 },
  pluck: { kind: 'mallet', arp: 'sparse', octave: 2, level: 0.09, decay: 0.7 },
  lead: { wave: 'sine', octave: 2, vibrato: 6, level: 0.08, cutoff: 2500, density: 0.35 },
  drums: { feel: 'none', level: 0, hat: 0, kickTone: 50 },
  reverb: 0.4, delay: { beats: 1, feedback: 0.3, wet: 0.14 },
};

/** The garage: a relaxed workshop groove. */
export const GARAGE_STYLE: MusicStyle = {
  id: 'garage', root: 41, mode: 'dorian', bpm: 88, swing: 0.12, barsPerChord: 2,
  pad: { wave: 'triangle', cutoff: 1200, detune: 8, attack: 0.8, level: 0.13, seventh: true },
  bass: { wave: 'triangle', cutoff: 600, pattern: 'walk', level: 0.34 },
  pluck: { kind: 'keys', arp: 'broken', octave: 2, level: 0.08, decay: 0.3 },
  lead: { wave: 'sine', octave: 2, vibrato: 6, level: 0.08, cutoff: 2400, density: 0.4 },
  drums: { feel: 'brush', level: 0.7, hat: 0.5, kickTone: 54 },
  reverb: 0.26, delay: { beats: 0.75, feedback: 0.22, wet: 0.08 },
};

// ---------------------------------------------------------------------------------------------
// Seeds

export function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function rng(seed: number): () => number {
  let a = seed >>> 0 || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(r: () => number, list: readonly T[]): T {
  return list[Math.min(list.length - 1, Math.floor(r() * list.length))];
}

/** The style for a theme name; a theme this file doesn't know gets a stable borrowed one. */
export function styleForTheme(theme: string): MusicStyle {
  const s = THEME_STYLES[theme];
  if (s) return s;
  const keys = Object.keys(THEME_STYLES);
  return THEME_STYLES[keys[hashString(theme) % keys.length]];
}

// ---------------------------------------------------------------------------------------------
// Pitch helpers

export function midiToHz(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}

/** MIDI note for scale degree `deg` (any integer; 7 = an octave up) above `root`. */
export function degreeToMidi(style: MusicStyle, deg: number, octave = 0): number {
  const sc = SCALES[style.mode];
  const o = Math.floor(deg / 7);
  const i = ((deg % 7) + 7) % 7;
  return style.root + 12 * (octave + o) + sc[i];
}

/** Scale degrees of the chord on `root` (triad, plus the seventh when asked). */
export function chordDegrees(root: number, seventh = false): number[] {
  return seventh ? [root, root + 2, root + 4, root + 6] : [root, root + 2, root + 4];
}

function isChordTone(deg: number, chordRoot: number): boolean {
  const d = (((deg - chordRoot) % 7) + 7) % 7;
  return d === 0 || d === 2 || d === 4;
}

function nearestChordTone(deg: number, chordRoot: number, prefer = 0): number {
  if (isChordTone(deg, chordRoot)) return deg;
  const up = deg + 1;
  const dn = deg - 1;
  const upOk = isChordTone(up, chordRoot);
  const dnOk = isChordTone(dn, chordRoot);
  if (upOk && dnOk) return prefer >= 0 ? up : dn;
  if (upOk) return up;
  if (dnOk) return dn;
  return deg;
}

// ---------------------------------------------------------------------------------------------
// Melody

/** A note on the 16th grid of a phrase: `step` 0..31 in a two-bar phrase, `len` in 16ths. */
export interface PhraseNote {
  step: number;
  len: number;
  deg: number;
  vel: number;
}

/** Two-bar rhythm cells in 16th-note steps: [step, length]. Each ends long, then rests. */
const RHYTHMS: Array<Array<[number, number]>> = [
  [[0, 4], [4, 2], [6, 2], [8, 4], [12, 4], [16, 8]],
  [[2, 2], [4, 2], [6, 2], [8, 6], [16, 4], [20, 2], [22, 6]],
  [[0, 6], [6, 2], [8, 4], [12, 2], [14, 2], [16, 10]],
  [[0, 2], [2, 2], [4, 4], [8, 8], [18, 2], [20, 8]],
  [[4, 4], [8, 2], [10, 2], [12, 4], [16, 2], [18, 2], [20, 8]],
  [[0, 8], [8, 4], [12, 4], [16, 12]],
  [[0, 3], [3, 3], [6, 2], [8, 8], [20, 4], [24, 6]],
  [[2, 2], [4, 4], [8, 4], [12, 4], [16, 10]],
];

/** Sparse cells, for slow or sparse styles. */
const SPARSE_RHYTHMS: Array<Array<[number, number]>> = [
  [[0, 8], [8, 8], [16, 12]],
  [[4, 4], [8, 12], [24, 6]],
  [[0, 6], [6, 2], [8, 14]],
  [[0, 12], [12, 4], [16, 12]],
];

/**
 * A singable phrase over two chords (one per bar, or one chord for the whole phrase when the
 * harmony is slow). `start` is the degree to begin near; `end` the degree class to finish on
 * (null: any chord tone).
 */
function makePhrase(
  r: () => number,
  rhythm: Array<[number, number]>,
  chordAt: (step: number) => number,
  start: number,
  end: number | null,
): PhraseNote[] {
  const LO = 0;
  const HI = 10;
  const out: PhraseNote[] = [];
  let deg = nearestChordTone(start, chordAt(rhythm[0][0]));
  let pendingStepBack = 0; // after a leap, the next move steps back the other way
  for (let i = 0; i < rhythm.length; i++) {
    const [step, len] = rhythm[i];
    const chord = chordAt(step);
    if (i > 0) {
      let mv: number;
      if (pendingStepBack !== 0) {
        mv = pendingStepBack;
        pendingStepBack = 0;
      } else {
        const x = r();
        const dir = r() < 0.5 ? -1 : 1;
        if (x < 0.56) mv = dir;
        else if (x < 0.7) mv = 0;
        else if (x < 0.9) mv = 2 * dir;
        else {
          mv = (r() < 0.5 ? 3 : 4) * dir;
          pendingStepBack = -dir;
        }
      }
      // Drift back toward the middle of the range rather than wandering off.
      if (deg + mv > HI || deg + mv < LO) mv = -mv;
      deg += mv;
    }
    const strong = step % 8 === 0 || len >= 6;
    if (strong) deg = nearestChordTone(deg, chord, r() < 0.5 ? 1 : -1);
    if (i === rhythm.length - 1) {
      if (end !== null) {
        // Land on the requested degree class in the octave nearest the line.
        const cls = ((end % 7) + 7) % 7;
        const base = Math.floor(deg / 7) * 7 + cls;
        const cand = [base - 7, base, base + 7].filter((d) => d >= LO - 1 && d <= HI + 1);
        deg = cand.reduce((a, b) => (Math.abs(b - deg) < Math.abs(a - deg) ? b : a), cand[0] ?? base);
      } else {
        deg = nearestChordTone(deg, chord);
      }
    }
    deg = Math.max(LO - 1, Math.min(HI + 1, deg));
    const vel = (step % 8 === 0 ? 1 : step % 4 === 0 ? 0.88 : 0.78) * (0.9 + r() * 0.1);
    out.push({ step, len, deg, vel });
  }
  return out;
}

/** The answer keeps the call's rhythm and opening, and resolves somewhere new. */
function answerPhrase(
  r: () => number,
  call: PhraseNote[],
  chordAt: (step: number) => number,
  end: number | null,
): PhraseNote[] {
  const rhythm = call.map((n) => [n.step, n.len] as [number, number]);
  const keep = Math.max(1, Math.floor(call.length / 2));
  const tail = makePhrase(r, rhythm.slice(keep - 1), chordAt, call[keep - 1].deg, end);
  return [...call.slice(0, keep).map((n) => ({ ...n, deg: nearestChordTone(n.deg, chordAt(n.step)) })), ...tail.slice(1)];
}

// ---------------------------------------------------------------------------------------------
// The piece

export interface Section {
  /** Four chord roots (scale degrees). */
  chords: number[];
  /** Four two-bar melody phrases when barsPerChord = 2 (one per chord), or two (covering 4 bars) when 1. */
  melody: PhraseNote[][];
  /** Arp pattern this section uses for the pulse layer. */
  arp: ArpPattern;
  /** Bar (from section start) that gets a drum fill at its end, or -1. */
  fillBar: number;
  /** Bass figure for this section (B sections may take the style's alternate). */
  bass: BassPattern;
}

export interface Piece {
  style: MusicStyle;
  /** Bars per section = 4 chords × barsPerChord. */
  sectionBars: number;
  sections: Section[];
  /** Per-run pad register shift in semitones (a different inversion of the same chords). */
  padShift: number;
  /** Per-run: soft off-beat sixteenth hats. */
  hatGhosts: boolean;
}

/** A related bass figure for variety: same feel, different motion. */
const BASS_ALT: Record<BassPattern, BassPattern> = {
  roots: 'walk',
  walk: 'roots',
  pulse: 'syncopated',
  syncopated: 'pulse',
  long: 'roots',
};

/**
 * Compose a piece. `seed` gives the trail its identity (progressions, opening motif). `variation`
 * (the run count) reshapes the form, answers and fills, so repeats differ while staying related.
 */
export function composePiece(style: MusicStyle, seed: number, variation = 0): Piece {
  const ident = rng(seed ^ 0x51ed27);
  const vary = rng((seed * 31 + variation * 977 + 0x1234567) >>> 0);
  const progs = PROGRESSIONS[style.mode];
  const progA = pick(ident, progs);
  let progB = pick(ident, progs);
  if (progB === progA) progB = progs[(progs.indexOf(progA) + 1) % progs.length];
  const sparse = style.lead.density < 0.45;
  const rhythms = sparse ? SPARSE_RHYTHMS : RHYTHMS;
  const motifRhythm = pick(ident, rhythms);
  const motifStart = pick(ident, [2, 4, 4, 7]);
  const bpc = style.barsPerChord;
  const sectionBars = 4 * bpc;
  const phrases = sectionBars / 2;

  const build = (chords: number[], identity: boolean, r: () => number, finalEnd: number | null): PhraseNote[][] => {
    const chordAtFor = (phrase: number) => (step: number) => {
      const bar = phrase * 2 + Math.floor(step / 16);
      return chords[Math.min(3, Math.floor(bar / bpc))];
    };
    const out: PhraseNote[][] = [];
    const callRhythm = identity ? motifRhythm : pick(r, rhythms);
    const call = makePhrase(identity ? rng(seed ^ 0xa11) : r, callRhythm, chordAtFor(0), motifStart, null);
    out.push(call);
    for (let p = 1; p < phrases; p++) {
      const last = p === phrases - 1;
      const end = last ? finalEnd : r() < 0.5 ? 4 : 2;
      if (p % 2 === 1) out.push(answerPhrase(r, call, chordAtFor(p), end));
      else out.push(makePhrase(r, r() < 0.6 ? callRhythm : pick(r, rhythms), chordAtFor(p), out[p - 1][out[p - 1].length - 1].deg, end));
    }
    return out;
  };

  const arps: ArpPattern[] = [style.pluck.arp, style.pluck.arp, 'broken', 'up', 'updown'];
  const bassAlt = vary() < 0.6;
  const mkSection = (chords: number[], identity: boolean, end: number | null, b: boolean): Section => ({
    chords,
    melody: build(chords, identity, vary, end),
    arp: style.pluck.arp === 'sparse' ? 'sparse' : pick(vary, arps),
    fillBar: vary() < 0.7 ? sectionBars - 1 : -1,
    // Sparse styles keep their long bass; the others may move differently in B.
    bass: b && bassAlt && style.bass.pattern !== 'long' ? BASS_ALT[style.bass.pattern] : style.bass.pattern,
  });

  // Form: A A' B A'' (or A B A' B') — B varies by run, A carries the trail's motif.
  const forms = [
    ['A', 'A2', 'B', 'A3'],
    ['A', 'B', 'A2', 'B2'],
    ['A', 'A2', 'B', 'B2', 'A3'],
  ];
  const form = pick(vary, forms);
  const sections = form.map((tag) => {
    const isA = tag.startsWith('A');
    const end = tag === 'A3' || tag === 'B2' ? 0 : null;
    return mkSection(isA ? progA : progB, tag === 'A', end, !isA);
  });
  const padShift = variation === 0 ? 0 : pick(vary, [0, 3, -3, 5, -4]);
  const hatGhosts = style.drums.feel !== 'sparse' && style.drums.feel !== 'none' && vary() < 0.5;
  return { style, sectionBars, sections, padShift, hatGhosts };
}

// ---------------------------------------------------------------------------------------------
// Patterns on the 16th grid of one bar (16 steps). Values are velocities 0..1.

export const DRUMS: Record<Exclude<DrumFeel, 'none'>, { kick: number[]; snare: number[]; hat: number[] }> = {
  straight: {
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 0.85, 0, 0.5, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0.25],
    hat: [0.7, 0, 0.45, 0, 0.7, 0, 0.45, 0, 0.7, 0, 0.45, 0, 0.7, 0, 0.45, 0.3],
  },
  halftime: {
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0],
    hat: [0.6, 0, 0.35, 0, 0.6, 0, 0.35, 0, 0.6, 0, 0.35, 0, 0.6, 0, 0.35, 0],
  },
  syncopated: {
    kick: [1, 0, 0, 0.6, 0, 0, 0.7, 0, 0, 0, 0.8, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0],
    hat: [0.6, 0.25, 0.5, 0, 0.6, 0.25, 0.5, 0.3, 0.6, 0.25, 0.5, 0, 0.6, 0.25, 0.5, 0.3],
  },
  brush: {
    kick: [0.85, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 0, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.7, 0, 0, 0, 0, 0, 0, 0, 0.7, 0, 0, 0],
    hat: [0.55, 0, 0.3, 0, 0.55, 0, 0.3, 0, 0.55, 0, 0.3, 0, 0.55, 0, 0.3, 0],
  },
  sparse: {
    kick: [0.8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0.55, 0, 0, 0, 0, 0, 0, 0],
    hat: [0.45, 0, 0, 0, 0.35, 0, 0, 0, 0.45, 0, 0, 0, 0.35, 0, 0, 0],
  },
};

/** Bass onsets in one bar: [step, length in 16ths, which chord tone: 0 root, 1 fifth, 2 octave, 3 approach]. */
export const BASS: Record<BassPattern, Array<[number, number, number]>> = {
  roots: [[0, 7, 0], [8, 5, 1], [14, 2, 0]],
  pulse: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 2], [8, 2, 0], [10, 2, 0], [12, 2, 1], [14, 2, 0]],
  syncopated: [[0, 3, 0], [3, 3, 0], [6, 4, 1], [10, 2, 0], [12, 4, 2]],
  long: [[0, 14, 0]],
  walk: [[0, 4, 0], [4, 4, 1], [8, 4, 2], [12, 4, 3]],
};
