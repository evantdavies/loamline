/**
 * The music engine: a look-ahead scheduler, a handful of synthesised instruments and the
 * adaptive mix. It knows nothing about the game; `Music.ts` feeds it. It runs on any
 * BaseAudioContext, so tests render it with an OfflineAudioContext and a virtual clock.
 *
 *   voices ─> layer in ─> layer tone filter ─> layer level (bar-quantised) ─> air mod (per frame) ─┐
 *                                                                     └─> reverb / delay sends ──┤
 *   mix ─> air high-pass ─> state low-pass (crash, pause) ─> state gain ─> piece fade ─> volume ─> out
 *
 * Timing: every note is placed on a grid `t0 + k * step` against the audio clock. `tick(now)`
 * schedules everything up to `now + lookahead`; it is called from a timer, never from animation
 * frames, so dropped frames do not disturb it. If the timer itself stalls (a frozen main thread,
 * a sleeping tab), the grid skips forward to the next step instead of firing the missed notes
 * late in a burst, and long notes (pad, bass) are re-voiced for the rest of their chord.
 *
 * Cost: drums, riser and cymbal are long-lived nodes gated by envelopes (no nodes per hit). Pitched
 * notes are 1-2 oscillators and one gain each, capped at MAX_VOICES live at once.
 */
import {
  BASS,
  DRUMS,
  MusicStyle,
  Piece,
  composePiece,
  degreeToMidi,
  midiToHz,
  rng,
  SCALES,
  chordDegrees,
} from './MusicScore';

type LayerId = 'pad' | 'bass' | 'pulse' | 'drums' | 'lead' | 'orn';
const LAYERS: LayerId[] = ['pad', 'bass', 'pulse', 'drums', 'lead', 'orn'];
/** Intensity at which each layer enters (they enter in this order). */
const ENTER: Record<Exclude<LayerId, 'orn'>, number> = { pad: 0, bass: 0.16, pulse: 0.34, drums: 0.52, lead: 0.7 };
const HYST = 0.08;
const MAX_VOICES = 34;
/** Pad, bass and hits may use a few more so the harmony never drops out. */
const MAX_VOICES_CORE = 44;
/** Pads are voiced this far ahead, so a frozen main thread never leaves silence behind. */
const PAD_AHEAD = 2.4;

export type MusicPhase = 'idle' | 'intro' | 'countdown' | 'play' | 'cadence' | 'post';

export interface MusicFeed {
  speed: number;
  grounded: boolean;
  airTime: number;
  crashed: boolean;
  comboCount: number;
  /** Seconds until GO in a multiplayer countdown, else null. */
  countdownLeft: number | null;
  /** Hold intensity here (menu, garage, replay) instead of following speed. */
  fixedIntensity: number | null;
}

/** What `Music.ts` drives: the generated engine here, or the recorded soundtrack (RecordedMusic.ts). */
export interface MusicPlayer {
  lookahead: number;
  readonly stats: MusicStats;
  readonly currentPhase: MusicPhase;
  readonly currentStyle: MusicStyle | null;
  readonly currentIntensity: number;
  readonly layers: string[];
  /** 'generated', 'recorded-stems' or 'recorded-full'. */
  readonly source: string;
  setVolume(v: number, now: number): void;
  setPiece(style: MusicStyle, seed: number, variation: number, phase: MusicPhase, now: number): void;
  go(now: number): void;
  setPaused(p: boolean, now: number): void;
  crash(now: number): void;
  recover(now: number): void;
  landing(quality: 'stomped' | 'clean' | 'sketchy', banked: number, airTime: number, now: number): void;
  trick(name: string, now: number): void;
  lineFlourish(points: number, now: number): void;
  checkpoint(ahead: boolean | null, now: number): void;
  finish(medal: boolean, now: number): void;
  update(now: number, dt: number, feed: MusicFeed): void;
  tick(now: number): void;
  suspend(now: number): void;
  resume(now: number): void;
  dispose(now: number): void;
}

export interface MusicStats {
  notes: number;
  dropped: number;
  peakVoices: number;
  stalls: number;
  oscillators: number;
}

interface Held {
  gain: GainNode;
  srcs: OscillatorNode[];
  end: number;
  layer: LayerId;
}

const clamp01 = (v: number): number => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Octave-shift `base` so it lands in [lo, lo + 12). */
function register(base: number, lo: number): number {
  let m = base;
  while (m < lo) m += 12;
  while (m >= lo + 12) m -= 12;
  return m;
}

export class MusicEngine implements MusicPlayer {
  public readonly source: string = 'generated';
  /**
   * Over a recording: the scheduler plays no layers of its own (no pad, bass, arps, drums or lead
   * before the finish); event ornaments, hits, stingers, the riser and the finish cadence still
   * sound, in the current style's key and on its grid, and chords are taken as the tonic.
   */
  public ornamentsOnly = false;
  /**
   * Over a recording whose key is uncertain: 'fifths' snaps every pitched overlay to the root or the
   * fifth (no thirds or other scale notes); 'none' plays no pitched overlays at all (hits, cymbals and
   * the riser remain). Ignored unless `ornamentsOnly`.
   */
  public overlayMode: 'full' | 'fifths' | 'none' = 'full';
  public readonly stats: MusicStats = { notes: 0, dropped: 0, peakVoices: 0, stalls: 0, oscillators: 0 };
  /** Seconds scheduled ahead of the clock. Raised while the tab is hidden (timers slow to ~1 Hz). */
  public lookahead = 0.2;
  /** When set, every scheduled note start is recorded (tests). */
  public noteLog: number[] | null = null;
  /** When set, every grid step scheduled is recorded as [time, step index, grid origin] (tests). */
  public stepLog: Array<[number, number, number]> | null = null;

  private readonly ctx: BaseAudioContext;
  private readonly out: GainNode;
  private readonly pieceGain: GainNode;
  private readonly stateGain: GainNode;
  private readonly stateLp: BiquadFilterNode;
  private readonly airHp: BiquadFilterNode;
  private readonly mix: GainNode;
  private readonly layerIn: Record<LayerId, GainNode>;
  private readonly layerTone: Record<LayerId, BiquadFilterNode>;
  private readonly layerLevel: Record<LayerId, GainNode>;
  private readonly layerAir: Record<LayerId, GainNode>;
  private readonly revSend: GainNode;
  private readonly dlySend: GainNode;
  private readonly revReturn: GainNode;
  private readonly delay: DelayNode;
  private readonly dlyReturn: GainNode;
  private readonly detune: ConstantSourceNode;
  private readonly vibLfo: OscillatorNode;
  private readonly vibDepth: GainNode;
  private readonly noise: AudioBufferSourceNode;
  private readonly kickOsc: OscillatorNode;
  private readonly kickGain: GainNode;
  private readonly snareGain: GainNode;
  private readonly snareBody: OscillatorNode;
  private readonly snareBodyGain: GainNode;
  private readonly snareBp: BiquadFilterNode;
  private readonly hatGain: GainNode;
  private readonly cymGain: GainNode;
  private readonly riserBp: BiquadFilterNode;
  private readonly riserGain: GainNode;
  private readonly persistent: AudioScheduledSourceNode[] = [];
  private readonly allNodes: AudioNode[] = [];

  private piece: Piece | null = null;
  private seed = 1;
  private variation = 0;
  private loops = 0;
  private phase: MusicPhase = 'idle';
  private t0 = 0;
  private stepDur = 0.15;
  private k = 0;
  private nextT = 0;
  /** First grid step whose pad is not yet voiced. Pads are voiced up to PAD_AHEAD seconds ahead. */
  private padStep = 0;
  private bassCovered = 0;
  /** Bar at which the current pass through the form began. */
  private formStartBar = 0;
  private activeLayers = new Set<LayerId>(['pad']);
  private held: Held[] = [];
  private voiceEnds: number[] = [];
  private voiceCore: boolean[] = [];
  private r: () => number = Math.random;
  private lastOrn = -10;
  private lastHit = -10;
  private cadenceEnd = 0;
  /** The next pad chord attacks fast (the downbeat at GO). */
  private padFast = false;

  // Adaptive state
  private intensity = 0;
  private air = 0;
  private crashed = false;
  private paused = false;
  private suspended = false;
  private lastNow = 0;
  private sent = new Map<AudioParam, number>();
  private feed: MusicFeed = { speed: 0, grounded: true, airTime: 0, crashed: false, comboCount: 0, countdownLeft: null, fixedIntensity: null };
  private volume = 0.5;

  constructor(ctx: BaseAudioContext, destination: AudioNode) {
    this.ctx = ctx;
    const g = (v: number): GainNode => {
      const n = ctx.createGain();
      n.gain.value = v;
      this.allNodes.push(n);
      return n;
    };
    const f = (type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode => {
      const n = ctx.createBiquadFilter();
      n.type = type;
      n.frequency.value = freq;
      n.Q.value = q;
      this.allNodes.push(n);
      return n;
    };

    this.out = g(this.volume);
    this.out.connect(destination);
    this.pieceGain = g(0);
    this.stateGain = g(1);
    this.stateLp = f('lowpass', 16000, 0.5);
    this.airHp = f('highpass', 25, 0.6);
    this.mix = g(1);
    this.mix.connect(this.airHp);
    this.airHp.connect(this.stateLp);
    this.stateLp.connect(this.stateGain);
    this.stateGain.connect(this.pieceGain);
    this.pieceGain.connect(this.out);

    // Reverb: a short generated room, and a feedback delay with a darkening loop.
    this.revSend = g(1);
    this.dlySend = g(1);
    const conv = ctx.createConvolver();
    conv.buffer = this.impulse(1.7);
    this.allNodes.push(conv);
    this.revReturn = g(0.3);
    this.revSend.connect(conv);
    conv.connect(this.revReturn);
    this.revReturn.connect(this.mix);
    this.delay = ctx.createDelay(2.5);
    this.delay.delayTime.value = 0.5;
    this.allNodes.push(this.delay);
    const fbLp = f('lowpass', 2400, 0.5);
    const fb = g(0.3);
    this.dlyReturn = g(0.12);
    this.dlySend.connect(this.delay);
    this.delay.connect(fbLp);
    fbLp.connect(fb);
    fb.connect(this.delay);
    fbLp.connect(this.dlyReturn);
    this.dlyReturn.connect(this.mix);
    this.dlyFb = fb;

    const pan = (v: number): AudioNode | null => {
      if (typeof ctx.createStereoPanner !== 'function') return null;
      const p = ctx.createStereoPanner();
      p.pan.value = v;
      this.allNodes.push(p);
      return p;
    };
    const pans: Record<LayerId, number> = { pad: 0, bass: 0, pulse: -0.3, drums: 0, lead: 0.18, orn: 0.1 };
    const sends: Record<LayerId, [number, number]> = {
      pad: [0.5, 0.1],
      bass: [0.05, 0],
      pulse: [0.45, 0.6],
      drums: [0.18, 0.05],
      lead: [0.45, 0.5],
      orn: [0.55, 0.45],
    };
    this.layerIn = {} as Record<LayerId, GainNode>;
    this.layerTone = {} as Record<LayerId, BiquadFilterNode>;
    this.layerLevel = {} as Record<LayerId, GainNode>;
    this.layerAir = {} as Record<LayerId, GainNode>;
    for (const id of LAYERS) {
      const inp = g(1);
      const tone = f('lowpass', 12000, 0.5);
      const lvl = g(id === 'pad' || id === 'orn' ? 1 : 0);
      const airG = g(1);
      inp.connect(tone);
      tone.connect(lvl);
      lvl.connect(airG);
      const p = pan(pans[id]);
      if (p) {
        airG.connect(p);
        p.connect(this.mix);
      } else {
        airG.connect(this.mix);
      }
      const rs = g(sends[id][0]);
      const ds = g(sends[id][1]);
      airG.connect(rs);
      airG.connect(ds);
      rs.connect(this.revSend);
      ds.connect(this.dlySend);
      this.layerIn[id] = inp;
      this.layerTone[id] = tone;
      this.layerLevel[id] = lvl;
      this.layerAir[id] = airG;
    }

    // Shared pitch offset (the crash "stumble") and the lead's vibrato.
    this.detune = ctx.createConstantSource();
    this.detune.offset.value = 0;
    this.vibLfo = ctx.createOscillator();
    this.vibLfo.frequency.value = 5.2;
    this.vibDepth = g(0);
    this.vibLfo.connect(this.vibDepth);

    // Drums: long-lived sources gated by envelopes.
    const nb = ctx.createBuffer(1, Math.floor(ctx.sampleRate), ctx.sampleRate);
    const nd = nb.getChannelData(0);
    const nr = rng(0xbeef);
    for (let i = 0; i < nd.length; i++) nd[i] = nr() * 2 - 1;
    this.noise = ctx.createBufferSource();
    this.noise.buffer = nb;
    this.noise.loop = true;

    this.kickOsc = ctx.createOscillator();
    this.kickOsc.type = 'sine';
    this.kickOsc.frequency.value = 50;
    this.kickGain = g(0);
    this.kickOsc.connect(this.kickGain);
    this.kickGain.connect(this.layerIn.drums);

    this.snareBp = f('bandpass', 1800, 0.8);
    this.snareGain = g(0);
    this.noise.connect(this.snareBp);
    this.snareBp.connect(this.snareGain);
    this.snareGain.connect(this.layerIn.drums);
    this.snareBody = ctx.createOscillator();
    this.snareBody.type = 'triangle';
    this.snareBody.frequency.value = 190;
    this.snareBodyGain = g(0);
    this.snareBody.connect(this.snareBodyGain);
    this.snareBodyGain.connect(this.layerIn.drums);

    const hatHp = f('highpass', 7200, 0.7);
    this.hatGain = g(0);
    this.noise.connect(hatHp);
    hatHp.connect(this.hatGain);
    this.hatGain.connect(this.layerIn.drums);

    // Cymbal and riser go to the ornament layer: they answer events even when drums are out.
    const cymHp = f('highpass', 5200, 0.5);
    this.cymGain = g(0);
    this.noise.connect(cymHp);
    cymHp.connect(this.cymGain);
    this.cymGain.connect(this.layerIn.orn);

    this.riserBp = f('bandpass', 500, 2.2);
    this.riserGain = g(0);
    this.noise.connect(this.riserBp);
    this.riserBp.connect(this.riserGain);
    this.riserGain.connect(this.layerIn.orn);

    for (const s of [this.detune, this.vibLfo, this.noise, this.kickOsc, this.snareBody]) {
      s.start();
      this.persistent.push(s);
    }
  }

  private dlyFb: GainNode;

  // =============================================================================================
  // Control

  public setVolume(v: number, now: number): void {
    this.volume = clamp01(v);
    this.out.gain.setTargetAtTime(this.volume, now, 0.08);
  }

  public get currentPhase(): MusicPhase {
    return this.phase;
  }

  public get currentStyle(): MusicStyle | null {
    return this.piece?.style ?? null;
  }

  public get currentIntensity(): number {
    return this.intensity;
  }

  /** 0..1: how far the mix is opened by time in the air. */
  public get currentAir(): number {
    return this.air;
  }

  /** Audio time of step 0 of the current grid (bar 1 of the piece after GO). */
  public get gridOrigin(): number {
    return this.t0;
  }

  /** Seconds per bar of the current piece. */
  public get barSeconds(): number {
    return this.stepDur * 16;
  }

  /** Test hook (placeholder stems): silence every layer except these, for good. */
  public debugSolo(layers: string[]): void {
    for (const id of LAYERS) if (!layers.includes(id)) this.layerAir[id].disconnect();
  }

  public get layers(): string[] {
    return [...this.activeLayers];
  }

  /**
   * Switch piece. `phase` is where it starts: 'intro' (held, waiting for go), 'countdown', or
   * 'play'. The old piece fades out over ~0.35 s and the new one starts on its first bar.
   */
  public setPiece(style: MusicStyle, seed: number, variation: number, phase: MusicPhase, now: number): void {
    // Same style object (a retuned copy for a recording is a different piece), seed and run.
    const same = this.piece && this.piece.style === style && this.seed === seed && this.variation === variation;
    if (!same) {
      this.piece = composePiece(style, seed, variation);
      this.seed = seed;
      this.variation = variation;
      this.loops = 0;
      this.r = rng((seed ^ (variation * 0x9e37)) >>> 0);
      this.applyStyle(now + 0.38);
    }
    const fade = this.phase !== 'idle' && !same;
    if (fade) {
      this.pieceGain.gain.cancelScheduledValues(now);
      this.pieceGain.gain.setTargetAtTime(0, now, 0.09);
      this.cutHeld(now, 0.12);
    } else {
      this.cutHeld(now, 0.25);
    }
    const start = now + (fade ? 0.4 : 0.06);
    this.pieceGain.gain.setTargetAtTime(1, start, 0.12);
    this.crashed = false;
    this.cadenceEnd = 0;
    this.startGrid(start, phase);
  }

  public stopPiece(now: number): void {
    this.pieceGain.gain.cancelScheduledValues(now);
    this.pieceGain.gain.setTargetAtTime(0, now, 0.12);
    this.cutHeld(now, 0.2);
    this.phase = 'idle';
    this.piece = null;
  }

  /** The run's clock started: the piece begins on its first bar, now. */
  public go(now: number): void {
    if (!this.piece) return;
    const fromCountdown = this.phase === 'countdown';
    this.cutHeld(now + 0.02, 0.1);
    if (this.crashed) this.recover(now);
    this.startGrid(now + 0.02, 'play');
    this.riserGain.gain.setTargetAtTime(0, now + 0.02, 0.03);
    this.sent.set(this.riserGain.gain, 0);
    this.cymbal(now + 0.02, fromCountdown ? 0.5 : 0.25, fromCountdown ? 1.6 : 1.0);
    if (fromCountdown) this.kickHit(now + 0.02, 0.8);
    // GO lands as a downbeat, not a fade-in: the first chord speaks at once, and after a race
    // countdown the bass and pulse are there from bar one.
    this.padFast = true;
    this.intensity = Math.max(this.intensity, fromCountdown ? 0.45 : 0.2);
  }

  /** Muffled and quiet while paused; the music keeps its time. */
  public setPaused(p: boolean, now: number): void {
    this.paused = p;
    this.applyState(now);
  }

  public crash(now: number): void {
    if (this.crashed || !this.piece) return;
    this.crashed = true;
    // The stumble: pitch sags like a tape slowing, the top closes and the level drops.
    this.detune.offset.cancelScheduledValues(now);
    this.detune.offset.setTargetAtTime(-260, now, 0.22);
    this.applyState(now);
    this.cutHeld(now + 0.6, 0.3, 'bass');
    for (const id of ['bass', 'pulse', 'drums', 'lead'] as LayerId[]) {
      this.setLevel(id, 0, now, 0.15);
      this.activeLayers.delete(id);
    }
    this.riserGain.gain.setTargetAtTime(0, now, 0.05);
  }

  public recover(now: number): void {
    if (!this.crashed) return;
    this.crashed = false;
    this.detune.offset.cancelScheduledValues(now);
    this.detune.offset.setTargetAtTime(0, now, 0.05);
    this.applyState(now);
    // Pad back in tune at once; the rest re-enters on the next bar.
    this.cutHeld(now, 0.12, 'pad');
  }

  public landing(quality: 'stomped' | 'clean' | 'sketchy', banked: number, airTime: number, now: number): void {
    if (!this.piece || this.crashed) return;
    this.air = 0;
    this.applyAir(now, true);
    if (now - this.lastHit < 0.25 || airTime < 0.25) return;
    this.lastHit = now;
    const big = quality === 'stomped' || banked > 0;
    const size = clamp01(0.4 + airTime * 0.35) * (quality === 'sketchy' ? 0.6 : 1);
    const t = now + 0.005;
    this.kickHit(t, 0.75 * size + (big ? 0.2 : 0));
    this.cymbal(t, (big ? 0.42 : 0.22) * size, big ? 1.6 : 0.8);
    const chord = this.chordAt(t);
    const root = this.bassMidi(chord);
    // The low end comes back with the hit, and holds to the next bar when the bass line is sparse.
    const toBar = this.phase === 'play' ? this.quant(now, 16) - t : 0;
    const hold = this.piece.style.bass.pattern === 'long' || this.piece.style.bass.pattern === 'roots' ? Math.max(0.5, toBar) : 0.5;
    // Over a recording the bass under the hit is the recording's own (its chord is unknown here).
    if (!this.ornamentsOnly) this.note('bass', 'triangle', midiToHz(root - 12 >= 28 ? root - 12 : root), t, hold, 0.5 * size, 0.004, 0.25, 0.55, 0.15, true);
    if (big) {
      // Lift: the chord's fifth then its root, an octave up, on the lead voice.
      const q = this.quant(now, 1);
      const tones = chordDegrees(chord);
      const base = register(degreeToMidi(this.piece.style, 0), 60) - this.piece.style.root;
      const hz = (d: number): number => midiToHz(this.piece!.style.root + base + this.semis(d));
      this.note('orn', 'triangle', hz(tones[2]), q, this.stepDur * 1.5, 0.16, 0.006, 0.18, 0, 0.08);
      this.note('orn', 'triangle', hz(tones[0] + 7), q + this.stepDur * 2, this.stepDur * 5, 0.16, 0.006, 0.3, 0.3, 0.3);
      if (banked > 0) this.sparkle(q + this.stepDur * 2, chord, 0.08);
    }
  }

  /** A trick: a short ornament on the next sixteenth, in the current chord. */
  public trick(name: string, now: number): void {
    if (!this.piece || this.crashed || now - this.lastOrn < 0.2) return;
    this.lastOrn = now;
    const chord = this.chordAt(now);
    const tones = chordDegrees(chord);
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    const shapes = [
      [tones[0], tones[1], tones[2]],
      [tones[2], tones[1], tones[2] + 1, tones[2]],
      [tones[1], tones[2], tones[0] + 7],
      [tones[2], tones[0] + 7],
    ];
    const shape = shapes[h % shapes.length];
    const t = this.quant(now, 1);
    const base = register(this.piece.style.root, 72) - this.piece.style.root;
    shape.forEach((d, i) => {
      const last = i === shape.length - 1;
      this.pluckNote('orn', this.piece!.style.root + base + this.semis(d), t + i * this.stepDur, last ? 0.5 : 0.22, 0.09, 'bell');
    });
  }

  /**
   * A hard split line ridden cleanly: a quick stepwise run up the scale into the chord's root an
   * octave up, on the bells like the trick ornaments (a longer, rising shape so it reads as different).
   */
  public lineFlourish(points: number, now: number): void {
    if (!this.piece || this.crashed || now - this.lastOrn < 0.15) return;
    this.lastOrn = now;
    const chord = this.chordAt(now);
    const top = chord + 7;
    const run = points > 0 ? [top - 4, top - 3, top - 2, top - 1, top] : [top - 2, top - 1, top];
    const t = this.quant(now, 1);
    const root = this.piece.style.root;
    const base = register(root, 72) - root;
    run.forEach((d, i) => {
      const last = i === run.length - 1;
      this.pluckNote('orn', root + base + this.semis(d), t + i * this.stepDur * 0.5, last ? 0.6 : 0.16, last ? 0.095 : 0.075, 'bell');
    });
    if (points > 0) this.cymbal(t + run.length * this.stepDur * 0.5, 0.1, 0.8);
  }

  /** A split gate: a short stinger in the current chord. `ahead` true/false vs the PB; null = no PB. */
  public checkpoint(ahead: boolean | null, now: number): void {
    if (!this.piece) return;
    const chord = this.chordAt(now);
    const tones = chordDegrees(chord);
    const t = this.quant(now, 2);
    const root = this.piece.style.root;
    if (ahead === false) {
      const base = register(root, 60) - root;
      this.pluckNote('orn', root + base + this.semis(tones[2]), t, 0.3, 0.09, 'keys');
      this.pluckNote('orn', root + base + this.semis(tones[0]), t + this.stepDur * 2, 0.6, 0.08, 'keys');
      return;
    }
    const base = register(root, ahead ? 72 : 67) - root;
    const seq = ahead ? [tones[0], tones[1], tones[2], tones[0] + 7] : [tones[0], tones[1], tones[2]];
    seq.forEach((d, i) => {
      const last = i === seq.length - 1;
      this.pluckNote('orn', root + base + this.semis(d), t + i * this.stepDur, last ? 0.9 : 0.25, ahead ? 0.1 : 0.085, 'bell');
    });
    if (ahead) this.cymbal(t + this.stepDur * 3, 0.12, 0.9);
  }

  /**
   * The finish: a dominant → tonic cadence. The effects fanfare (SoundEngine.playFinish, played in
   * this key) lands its held major chord 0.39 s after the line, so the tonic lands with it. With a
   * medal: a falling 5-3-2-1 lead line, an added ninth, a bell cascade and a longer hold.
   */
  public finish(medal: boolean, now: number): void {
    if (!this.piece || this.phase === 'cadence' || this.phase === 'post') return;
    const style = this.piece.style;
    if (this.crashed) this.recover(now);
    const T = now + 0.01;
    const tonicAt = now + 0.39;
    this.cutHeld(T, 0.12);
    this.phase = 'cadence';
    for (const id of ['bass', 'pad', 'lead', 'orn'] as LayerId[]) this.setLevel(id, 1, now, 0.03);
    for (const id of ['pulse', 'drums'] as LayerId[]) this.setLevel(id, 0, now, 0.08);
    this.riserGain.gain.setTargetAtTime(0, now, 0.05);
    this.sent.set(this.riserGain.gain, 0);
    this.air = 0;
    this.applyAir(now, true);

    const lead = register(style.root, 60);
    const leadNote = (semi: number, at: number, dur: number, lvl = 0.1): void => {
      this.note('lead', style.lead.wave, midiToHz(lead + this.snap(semi)), at, dur, lvl, 0.02, 0, 1, 0.25, true, true);
    };
    // Dominant, briefly
    this.padChord(4, T, tonicAt - T + 0.04, 0.8);
    this.note('bass', style.bass.wave, midiToHz(this.bassMidi(4)), T, tonicAt - T, 0.36, 0.008, 0, 1, 0.05, true);
    leadNote(medal ? 7 : 2, T, tonicAt - T - 0.01);

    // Home: the tonic, with a major third even in the minor modes (it sits under the major fanfare).
    const hold = medal ? 4.5 : 3;
    const chordSemis = [...new Set((medal ? [0, 4, 7, 12, 14] : [0, 4, 7, 12]).map((v) => this.snap(v)))];
    const padBase = register(style.root, 52);
    for (const s of chordSemis) this.note('pad', style.pad.wave, midiToHz(padBase + s), tonicAt, hold, style.pad.level * 0.32, 0.03, 0, 1, 1.4, true);
    this.note('bass', style.bass.wave, midiToHz(register(style.root, 33)), tonicAt, hold, 0.36, 0.008, 0, 1, 1.2, true);
    const beat = this.stepDur * 4;
    if (medal) {
      leadNote(4, tonicAt, beat * 0.9);
      leadNote(2, tonicAt + beat, beat * 0.45);
      leadNote(0, tonicAt + beat * 1.5, hold - beat * 1.5, 0.11);
      const base = register(style.root, 72);
      [0, 4, 7, 12, 16, 19].forEach((s, i) => this.pluckNote('orn', base + this.snap(s), tonicAt + 0.2 + i * this.stepDur * 0.75, 0.7, 0.075, 'bell'));
    } else {
      leadNote(0, tonicAt, hold * 0.8, 0.1);
    }
    this.kickHit(tonicAt, 0.55);
    this.cymbal(tonicAt, medal ? 0.28 : 0.18, medal ? 2.2 : 1.4);
    this.cadenceEnd = tonicAt + hold;
    this.activeLayers = new Set<LayerId>(['pad', 'bass', 'lead']);
  }

  public suspend(now: number): void {
    if (this.suspended) return;
    this.suspended = true;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, 0.08);
  }

  public resume(now: number): void {
    if (!this.suspended) return;
    this.suspended = false;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(this.volume, now + 0.05, 0.15);
    this.bassCovered = 0;
  }

  /** Stop everything and free the graph. The engine cannot be used afterwards. */
  public dispose(now: number): void {
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, 0.05);
    const end = now + 0.4;
    for (const s of this.persistent) {
      try {
        s.stop(end);
      } catch {
        // already stopped
      }
    }
    for (const h of this.held) for (const o of h.srcs) {
      try {
        o.stop(end);
      } catch {
        // ignore
      }
    }
    this.held = [];
    this.piece = null;
    this.phase = 'idle';
    const nodes = this.allNodes;
    const t = setTimeout(() => {
      for (const n of nodes) n.disconnect();
      this.out.disconnect();
    }, 600);
    void t;
  }

  // =============================================================================================
  // Per frame: intensity, air, riser

  public update(now: number, dt: number, feed: MusicFeed): void {
    this.feed = feed;
    this.lastNow = now;
    if (!this.piece) return;
    const d = Math.max(0, Math.min(0.5, Number.isFinite(dt) ? dt : 0));
    let target: number;
    if (feed.fixedIntensity !== null) target = feed.fixedIntensity;
    else {
      const spd = Number.isFinite(feed.speed) ? Math.abs(feed.speed) : 0;
      target = clamp01((spd - 1.5) / 13) + Math.min(0.15, feed.comboCount * 0.05);
      if (this.phase === 'play') target = Math.max(0.2, target);
    }
    target = clamp01(target);
    const tc = target > this.intensity ? 1.2 : 2.8;
    this.intensity += (target - this.intensity) * (1 - Math.exp(-d / tc));
    if (feed.fixedIntensity !== null) this.intensity = target; // menu, garage, replay, spectating: held steady

    // Air: the low end drops away and the mix opens, proportional to time off the ground.
    const airborne = !feed.grounded && !feed.crashed && this.phase === 'play' && feed.fixedIntensity === null;
    const airTarget = airborne ? smooth(0.12, 1.0, feed.airTime) : 0;
    this.air += (airTarget - this.air) * (1 - Math.exp(-d / (airTarget > this.air ? 0.12 : 0.05)));
    this.applyAir(now, false);

    // Riser: a combo building in the air, or a race countdown.
    let riser = 0;
    let riserF = 500;
    if (this.phase === 'countdown') {
      if (feed.countdownLeft !== null) {
        // GO is set: build over the last few seconds and release exactly on go().
        const k = 1 - clamp01(feed.countdownLeft / 4);
        riser = 0.03 + 0.09 * k;
        riserF = 400 + 3200 * k * k;
      } else {
        // GO held while everyone loads (unknown length): a steady low tension under the pedal.
        riser = 0.025;
        riserF = 450;
      }
    } else if (airborne && feed.comboCount > 0 && !this.crashed) {
      const k = clamp01(feed.airTime / 1.6);
      riser = (0.03 + 0.015 * Math.min(4, feed.comboCount)) * smooth(0.05, 0.3, feed.airTime);
      riserF = 500 + 3000 * k;
    }
    this.setParam(this.riserGain.gain, riser, now, 0.08, 0.002);
    this.setParam(this.riserBp.frequency, riserF, now, 0.1, 20);

    // Pad and lead open up with intensity.
    const st = this.piece.style;
    this.setParam(this.layerTone.pad.frequency, st.pad.cutoff * (0.75 + 0.5 * this.intensity) + 1600 * this.air, now, 0.2, 30);
  }

  private applyAir(now: number, snap: boolean): void {
    const a = this.air;
    const tc = snap ? 0.02 : 0.06;
    this.setParam(this.layerAir.bass.gain, 1 - 0.92 * a, now, tc, 0.01);
    this.setParam(this.layerAir.drums.gain, 1 - 0.55 * a, now, tc, 0.01);
    this.setParam(this.layerAir.pad.gain, 1 + 0.2 * a, now, tc, 0.01);
    this.setParam(this.airHp.frequency, 25 + 340 * a, now, tc, 4);
    if (this.piece) this.setParam(this.revReturn.gain, this.piece.style.reverb * (1 + 0.9 * a), now, tc, 0.01);
  }

  /** Crash and pause both muffle; whichever is stronger wins. */
  private applyState(now: number): void {
    let lp = 16000;
    let gain = 1;
    if (this.crashed) {
      lp = 420;
      gain = 0.5;
    }
    if (this.paused) {
      lp = Math.min(lp, 650);
      gain = Math.min(gain, 0.38);
    }
    this.stateLp.frequency.cancelScheduledValues(now);
    this.stateLp.frequency.setTargetAtTime(lp, now, this.crashed || this.paused ? 0.15 : 0.08);
    this.stateGain.gain.cancelScheduledValues(now);
    this.stateGain.gain.setTargetAtTime(gain, now, 0.15);
  }

  private setLevel(id: LayerId, v: number, t: number, tc: number): void {
    const p = this.layerLevel[id].gain;
    p.setTargetAtTime(v, Math.max(t, this.lastNow), tc);
    this.sent.set(p, v);
  }

  private setParam(p: AudioParam, v: number, now: number, tc: number, eps: number): void {
    const last = this.sent.get(p);
    if (last !== undefined && Math.abs(last - v) < eps) return;
    this.sent.set(p, v);
    p.setTargetAtTime(v, now, tc);
  }

  // =============================================================================================
  // Scheduler

  public tick(now: number): void {
    if (!this.piece || this.phase === 'idle' || this.suspended) {
      this.pruneVoices(now);
      return;
    }
    this.lastNow = now;
    // Stalled (frozen thread, sleeping tab): rejoin the grid at the next step instead of bursting.
    if (this.nextT < now - 0.01) {
      const k = Math.ceil((now + 0.01 - this.t0) / this.stepDur);
      if (k > this.k) {
        this.k = k;
        this.nextT = this.t0 + k * this.stepDur;
        this.stats.stalls++;
      }
    }
    this.pruneVoices(now);
    const horizon = now + this.lookahead;
    let guard = 0;
    while (this.nextT < horizon && guard++ < 256) {
      this.scheduleStep(this.k, this.nextT);
      this.k++;
      this.nextT = this.t0 + this.k * this.stepDur;
    }
    if (this.phase === 'cadence' && this.cadenceEnd > 0 && now > this.cadenceEnd - 0.5) {
      this.phase = 'post';
      this.padStep = Math.ceil((this.cadenceEnd - 0.3 - this.t0) / this.stepDur);
    }
    this.padAhead(now + Math.max(this.lookahead, PAD_AHEAD));
  }

  private startGrid(t: number, phase: MusicPhase): void {
    this.phase = phase;
    this.t0 = t;
    this.k = 0;
    this.nextT = t;
    this.padStep = 0;
    this.bassCovered = 0;
    this.formStartBar = 0;
    // Every phase starts from the pad alone; play adds layers bar by bar from the intensity.
    this.activeLayers = new Set<LayerId>(['pad']);
    for (const id of ['bass', 'pulse', 'drums', 'lead'] as LayerId[]) this.setLevel(id, 0, t, 0.12);
    this.setLevel('pad', 1, t, 0.1);
  }

  private applyStyle(t: number): void {
    const st = this.piece!.style;
    this.stepDur = 60 / st.bpm / 4;
    const at = Math.max(t, this.lastNow);
    this.layerTone.bass.frequency.setTargetAtTime(st.bass.cutoff, at, 0.05);
    this.layerTone.lead.frequency.setTargetAtTime(st.lead.cutoff, at, 0.05);
    this.layerTone.pulse.frequency.setTargetAtTime(5200, at, 0.05);
    this.delay.delayTime.setTargetAtTime(Math.min(2.4, st.delay.beats * 60 / st.bpm), at, 0.05);
    this.dlyFb.gain.setTargetAtTime(st.delay.feedback, at, 0.05);
    this.dlyReturn.gain.setTargetAtTime(st.delay.wet * 2.4, at, 0.05);
    this.revReturn.gain.setTargetAtTime(st.reverb, at, 0.05);
    this.sent.delete(this.revReturn.gain);
    this.vibDepth.gain.setTargetAtTime(st.lead.vibrato, at, 0.05);
    this.kickOsc.frequency.setValueAtTime(st.drums.kickTone, at);
  }

  /** The chord (root degree) sounding at time t. */
  private chordAt(t: number): number {
    const p = this.piece;
    if (!p || this.phase !== 'play' || this.ornamentsOnly) return 0;
    const k = Math.max(0, Math.floor((t - this.t0) / this.stepDur));
    return this.chordAtBar(Math.floor(k / 16));
  }

  /** Section playing at `bar`. Past the end of this pass, the next pass opens with its A section (same progression). */
  private sectionAtBar(bar: number): { sec: Piece['sections'][number]; idx: number; barIn: number } {
    const p = this.piece!;
    const rel = Math.max(0, bar - this.formStartBar);
    const idx = Math.floor(rel / p.sectionBars);
    return { sec: p.sections[idx < p.sections.length ? idx : 0], idx, barIn: rel % p.sectionBars };
  }

  private chordAtBar(bar: number): number {
    const { sec, barIn } = this.sectionAtBar(bar);
    return sec.chords[Math.min(3, Math.floor(barIn / this.piece!.style.barsPerChord))];
  }

  /** Voice the pad (and the held intro / post drone) for every chord starting before `until`. */
  private padAhead(until: number): void {
    const p = this.piece;
    if (!p || this.phase === 'cadence' || this.phase === 'idle') return;
    if (this.ornamentsOnly && this.phase !== 'post') return;
    if (this.padStep < this.k) this.padStep = this.k;
    const st = p.style;
    let guard = 0;
    while (this.t0 + this.padStep * this.stepDur < until && guard++ < 8) {
      const play = this.phase === 'play';
      const chunk = (play ? st.barsPerChord : this.phase === 'post' ? 4 : 2) * 16;
      const end = (Math.floor(this.padStep / chunk) + 1) * chunk;
      const t = this.t0 + this.padStep * this.stepDur;
      const dur = (end - this.padStep) * this.stepDur + 0.05;
      if (play) {
        this.padChord(this.chordAtBar(Math.floor(this.padStep / 16)), t, dur, 1);
        this.padFast = false;
      }
      else this.padTonic(t, dur, this.phase === 'post' ? 0.5 : 0.8);
      this.padStep = end;
    }
  }

  /** Next grid point at least a little after `now`, in steps of `every` sixteenths. */
  private quant(now: number, every: number): number {
    if (this.phase !== 'play') return now + 0.02;
    const unit = this.stepDur * every;
    const n = Math.ceil((now + 0.025 - this.t0) / unit);
    return this.t0 + n * unit;
  }

  private semis(deg: number): number {
    const sc = SCALES[this.piece!.style.mode];
    const o = Math.floor(deg / 7);
    return this.snap(12 * o + sc[((deg % 7) + 7) % 7]);
  }

  /** In 'fifths' overlay mode, the nearest root or fifth (by semitones from the tonic); else unchanged. */
  private snap(semi: number): number {
    if (!this.ornamentsOnly || this.overlayMode !== 'fifths') return semi;
    const o = Math.floor(semi / 12);
    const r = semi - 12 * o;
    const opts = [0, 7, 12];
    let best = 0;
    for (const v of opts) if (Math.abs(v - r) < Math.abs(best - r)) best = v;
    return 12 * o + best;
  }

  /** No pitched notes at all over a recording whose key is too uncertain. */
  private silentPitch(): boolean {
    return this.ornamentsOnly && this.overlayMode === 'none';
  }

  private bassMidi(chordRoot: number): number {
    const st = this.piece!.style;
    let m = st.root + this.semis(chordRoot);
    if (m > st.root + 7) m -= 12;
    return m;
  }

  private updateLayers(t: number): void {
    const want = new Set<LayerId>(['pad']);
    if (!this.crashed) {
      for (const id of ['bass', 'pulse', 'drums', 'lead'] as const) {
        const th = ENTER[id];
        const on = this.activeLayers.has(id) ? this.intensity > th - HYST : this.intensity >= th;
        if (on) want.add(id);
      }
      // Layers enter in order: never a later layer without the earlier ones.
      const order: LayerId[] = ['bass', 'pulse', 'drums', 'lead'];
      let gap = false;
      for (const id of order) {
        if (gap) want.delete(id);
        else if (!want.has(id)) gap = true;
      }
      if (this.piece!.style.drums.feel === 'none') want.delete('drums');
    }
    for (const id of ['bass', 'pulse', 'drums', 'lead'] as const) {
      const on = want.has(id);
      if (on !== this.activeLayers.has(id) || this.sent.get(this.layerLevel[id].gain) !== (on ? 1 : 0)) {
        this.setLevel(id, on ? 1 : 0, t, on ? 0.04 : 0.25);
      }
    }
    this.activeLayers = want;
  }

  private scheduleStep(k: number, t: number): void {
    const p = this.piece!;
    const st = p.style;
    const s16 = k % 16;
    const bar = Math.floor(k / 16);
    const swing = s16 % 4 === 2 ? st.swing * this.stepDur * 2 : 0;

    if (this.phase === 'cadence') return;
    if (this.phase === 'post') return;
    if (this.ornamentsOnly) {
      if (this.stepLog) this.stepLog.push([t, k, this.t0]);
      return;
    }
    if (this.phase === 'intro' || this.phase === 'countdown') {
      if (this.phase === 'countdown') {
        // Tension under the count: a dominant pedal in eighths and ticking hats.
        if (s16 % 2 === 0) {
          const dom = this.bassMidi(4);
          if (this.sent.get(this.layerLevel.bass.gain) !== 1) this.setLevel('bass', 1, t, 0.05);
          this.note('bass', st.bass.wave, midiToHz(dom), t, this.stepDur * 1.6, 0.32 * (s16 % 4 === 0 ? 1 : 0.75), 0.005, 0.08, 0.5, 0.05, true);
        }
        if (s16 % 2 === 0) {
          if (this.sent.get(this.layerLevel.drums.gain) !== 1) this.setLevel('drums', 1, t, 0.05);
          this.hat(t, 0.4 * st.drums.hat + 0.1);
        }
      }
      if (this.stepLog) this.stepLog.push([t, k, this.t0]);
      return;
    }

    // ---- play -----------------------------------------------------------------------------
    if (s16 === 0 && Math.floor((bar - this.formStartBar) / p.sectionBars) >= p.sections.length) {
      // Whole form played: recompose the next pass so a long ride keeps evolving. Every form opens
      // with the trail's A section, so pads already voiced ahead stay right.
      this.loops++;
      this.piece = composePiece(p.style, this.seed, this.variation + this.loops * 7);
      this.formStartBar = bar;
    }
    const { sec, idx: secIdx, barIn } = this.sectionAtBar(bar);
    const chordIdx = Math.min(3, Math.floor(barIn / st.barsPerChord));
    const chord = sec.chords[chordIdx];
    if (s16 === 0) this.updateLayers(t);
    const L = this.activeLayers;
    const airThin = this.air > 0.25;

    // (The pad is voiced ahead by padAhead.)

    // Bass
    if (L.has('bass') && this.air < 0.5) {
      const pat = BASS[sec.bass];
      for (const [step, len, tone] of pat) {
        if (step !== s16) continue;
        const nextChord = sec.chords[Math.min(3, chordIdx + 1)] ?? 0;
        const deg = tone === 0 ? chord : tone === 1 ? chord + 4 : tone === 2 ? chord + 7 : nextChord + (nextChord > chord ? -1 : 1);
        let m = this.bassMidi(chord) + (this.semis(deg) - this.semis(chord));
        if (m > st.root + 14) m -= 12;
        const dur = len * this.stepDur * 0.92;
        const vel = (s16 === 0 ? 1 : 0.82) * (0.92 + this.r() * 0.08);
        this.note('bass', st.bass.wave, midiToHz(m), t + swing, dur, st.bass.level * vel, 0.006, 0.12, 0.7, 0.06, true);
      }
    }

    // Pulse: the arpeggio
    if (L.has('pulse') && s16 % 2 === 0) {
      const tones = chordDegrees(chord, st.pad.seventh);
      const base = register(st.root, 62) - st.root;
      const i8 = s16 / 2;
      let deg: number | null = null;
      switch (sec.arp) {
        case 'up':
          deg = tones[i8 % 3] + (i8 >= 3 && i8 < 6 ? 7 : 0);
          break;
        case 'updown': {
          const seq = [0, 1, 2, 3, 2, 1, 0, 1];
          const v = seq[i8];
          deg = v === 3 ? tones[0] + 7 : tones[v];
          break;
        }
        case 'broken': {
          const seq = [0, 2, 1, 3, 0, 2, 1, 2];
          const v = seq[i8];
          deg = v === 3 ? tones[0] + 7 : tones[v];
          break;
        }
        case 'pedal':
          deg = i8 % 2 === 0 ? tones[0] + 7 : tones[1 + ((i8 >> 1) % 2)];
          break;
        case 'sparse':
          deg = i8 === 0 ? tones[0] : i8 === 3 ? tones[2] : i8 === 5 ? tones[1] + 7 : null;
          break;
      }
      if (deg !== null) {
        const vel = (s16 % 8 === 0 ? 1 : 0.78) * (0.88 + this.r() * 0.12) * (1 + 0.25 * this.air);
        this.pluckNote('pulse', st.root + base + this.semis(deg), t + swing + this.jit(0.005), st.pluck.decay, st.pluck.level * vel, st.pluck.kind);
      }
    }

    // Drums: kick and snare drop out in the air; hats thin.
    if (L.has('drums') && !this.crashed) {
      const feel = st.drums.feel;
      if (feel !== 'none') {
        const pat = DRUMS[feel];
        const lvl = st.drums.level;
        const fill = sec.fillBar === barIn && s16 >= 12 && this.intensity > 0.6;
        if (!airThin) {
          if (pat.kick[s16] > 0) this.kickHit(t, pat.kick[s16] * lvl * 0.9);
          if (fill) this.snare(t + swing, (0.35 + (s16 - 12) * 0.12) * lvl, feel === 'brush');
          else if (pat.snare[s16] > 0) this.snare(t + swing, pat.snare[s16] * lvl * 0.75, feel === 'brush');
        }
        if (this.piece!.hatGhosts && pat.hat[s16] === 0 && s16 % 2 === 1 && s16 !== 15 && !airThin) this.hat(t + this.jit(0.004), 0.18 * st.drums.hat * lvl);
        if (pat.hat[s16] > 0) this.hat(t + swing + this.jit(0.003), pat.hat[s16] * st.drums.hat * lvl * (airThin ? 0.5 : 1) * (0.85 + this.r() * 0.15));
        if (s16 === 0 && barIn === 0 && secIdx > 0) this.cymbal(t, 0.12 * lvl, 1.1);
      }
    }

    // Lead: the composed melody
    if (L.has('lead')) {
      const phraseIdx = Math.floor(barIn / 2);
      const phrase = sec.melody[phraseIdx % sec.melody.length];
      const ps = (barIn % 2) * 16 + s16;
      const base = register(st.root, 60) - st.root;
      for (const n of phrase) {
        if (n.step !== ps) continue;
        const dur = n.len * this.stepDur * 0.9;
        this.note('lead', st.lead.wave, midiToHz(st.root + base + this.semis(n.deg)), t + swing + this.jit(0.006), dur, st.lead.level * n.vel * (0.92 + this.r() * 0.08), 0.03, 0.4, 0.75, 0.12, false, true);
      }
    }
    if (this.stepLog) this.stepLog.push([t, k, this.t0]);
  }

  private jit(amount: number): number {
    return (this.r() - 0.5) * 2 * amount;
  }

  // =============================================================================================
  // Instruments

  private impulse(seconds: number): AudioBuffer {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      const r = rng(0x5eed + ch * 77);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const x = i / len;
        const env = Math.pow(1 - x, 2) * Math.exp(-2.5 * x);
        lp += (r() * 2 - 1 - lp) * (0.55 - 0.4 * x);
        d[i] = lp * env * (i < sr * 0.004 ? i / (sr * 0.004) : 1) * 0.6;
      }
    }
    return buf;
  }

  private pruneVoices(now: number): void {
    if (this.voiceEnds.length === 0) return;
    const ends: number[] = [];
    const core: boolean[] = [];
    for (let i = 0; i < this.voiceEnds.length; i++) {
      if (this.voiceEnds[i] > now) {
        ends.push(this.voiceEnds[i]);
        core.push(this.voiceCore[i]);
      }
    }
    this.voiceEnds = ends;
    this.voiceCore = core;
    if (this.held.length > 0) this.held = this.held.filter((h) => h.end > now);
  }

  private claim(end: number, core: boolean): boolean {
    const n = this.voiceEnds.length;
    if (n >= (core ? MAX_VOICES_CORE : MAX_VOICES)) {
      this.stats.dropped++;
      return false;
    }
    this.voiceEnds.push(end);
    this.voiceCore.push(core);
    if (n + 1 > this.stats.peakVoices) this.stats.peakVoices = n + 1;
    this.stats.notes++;
    return true;
  }

  private makeOsc(type: OscillatorType, hz: number, t: number, stop: number, dest: AudioNode, cents = 0, vib = false): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = Math.max(20, Math.min(12000, hz));
    if (cents) o.detune.value = cents;
    this.detune.connect(o.detune);
    if (vib) this.vibDepth.connect(o.detune);
    o.connect(dest);
    o.start(t);
    o.stop(stop);
    this.stats.oscillators++;
    o.onended = () => {
      try {
        this.detune.disconnect(o.detune);
        if (vib) this.vibDepth.disconnect(o.detune);
        o.disconnect();
      } catch {
        // already disconnected
      }
    };
    return o;
  }

  /**
   * One enveloped note: attack, decay toward `sustain` × peak, release after `dur`.
   * `core` notes (pad, bass) may use the reserved voices; `track` keeps it cuttable.
   */
  private note(
    layer: LayerId,
    type: OscillatorType,
    hz: number,
    t: number,
    dur: number,
    peak: number,
    attack: number,
    decay: number,
    sustain: number,
    release: number,
    core = false,
    vib = false,
  ): void {
    if (!(peak > 0) || !(hz > 0) || this.silentPitch()) return;
    t = Math.max(t, this.lastNow);
    const atk = Math.max(0.003, Math.min(attack, dur * 0.6));
    const rel = Math.max(0.02, release);
    const relAt = t + Math.max(dur, atk + 0.005);
    const stop = relAt + rel * 1.3;
    if (!this.claim(stop, core)) return;
    if (this.noteLog) this.noteLog.push(t);
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    if (decay > 0 && sustain < 1) g.gain.setTargetAtTime(peak * sustain, t + atk, decay / 3);
    g.gain.setTargetAtTime(0, relAt, rel / 5);
    g.connect(this.layerIn[layer]);
    const o = this.makeOsc(type, hz, t, stop, g, 0, vib);
    o.addEventListener('ended', () => g.disconnect());
    if (core) this.held.push({ gain: g, srcs: [o], end: stop, layer });
  }

  /** Pluck family: a fast-decaying tone with a little colour per kind. Two oscillators at most. */
  private pluckNote(layer: LayerId, midi: number, t: number, decay: number, peak: number, kind: string): void {
    if (!(peak > 0) || this.silentPitch()) return;
    t = Math.max(t, this.lastNow);
    const hz = midiToHz(midi);
    const len = kind === 'bell' ? decay * 1.6 : decay;
    const stop = t + len + 0.05;
    if (!this.claim(stop, false)) return;
    if (this.noteLog) this.noteLog.push(t);
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + (kind === 'keys' ? 0.006 : 0.003));
    g.gain.setTargetAtTime(0, t + 0.004, len / 4.5);
    g.connect(this.layerIn[layer]);
    const mainType: OscillatorType = kind === 'pluck' || kind === 'keys' ? 'triangle' : 'sine';
    const o1 = this.makeOsc(mainType, hz, t, stop, g);
    o1.addEventListener('ended', () => g.disconnect());
    if (kind !== 'pluck') {
      // The second partial decays faster: mallet 4x, bell 2.76x (glassy), keys 2x.
      const ratio = kind === 'mallet' ? 4 : kind === 'bell' ? 2.76 : 2;
      const amt = kind === 'mallet' ? 0.25 : kind === 'bell' ? 0.35 : 0.2;
      const g2 = this.ctx.createGain();
      g2.gain.value = 0;
      g2.gain.setValueAtTime(0, t);
      g2.gain.linearRampToValueAtTime(peak * amt, t + 0.002);
      g2.gain.setTargetAtTime(0, t + 0.003, len / 12);
      g2.connect(this.layerIn[layer]);
      const o2 = this.makeOsc('sine', hz * ratio, t, Math.min(stop, t + len * 0.6 + 0.05), g2);
      o2.addEventListener('ended', () => g2.disconnect());
    }
  }

  /** A voice-led chord on the pad: chord tones placed near the middle register. */
  private padChord(chordRoot: number, t: number, dur: number, level: number): void {
    const st = this.piece!.style;
    const tones = chordDegrees(chordRoot, st.pad.seventh);
    const centre = register(st.root, 52) + 7 + (this.phase === 'play' ? this.piece!.padShift : 0);
    for (const d of tones) {
      let m = st.root + this.semis(d);
      while (m < centre - 6) m += 12;
      while (m > centre + 6) m -= 12;
      this.padVoice(m, t, dur, level);
    }
  }

  private padTonic(t: number, dur: number, level: number): void {
    this.padChord(0, t, dur, level);
    const st = this.piece!.style;
    if (this.bassCovered < t + 0.05) {
      this.note('bass', 'sine', midiToHz(register(st.root, 33)), t, dur, 0.22 * level, 0.6, 0, 1, 0.8, true);
      this.setLevel('bass', this.phase === 'post' ? 0.6 : 0.7, t, 0.2);
      this.bassCovered = t + dur - 0.06;
    }
  }

  private padVoice(midi: number, t: number, dur: number, level: number): void {
    if (this.silentPitch()) return;
    const st = this.piece!.style;
    t = Math.max(t, this.lastNow);
    const atk = this.padFast ? 0.03 : Math.min(st.pad.attack, dur * 0.4);
    const rel = Math.min(1.2, 0.4 + st.pad.attack * 0.4);
    const stop = t + dur + rel * 1.3;
    if (!this.claim(stop, true)) return;
    const g = this.ctx.createGain();
    const peak = st.pad.level * level * 0.36;
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    g.gain.setTargetAtTime(0, t + dur, rel / 5);
    g.connect(this.layerIn.pad);
    const hz = midiToHz(midi);
    const a = this.makeOsc(st.pad.wave, hz, t, stop, g, -st.pad.detune);
    const b = this.makeOsc(st.pad.wave, hz, t, stop, g, st.pad.detune);
    b.addEventListener('ended', () => g.disconnect());
    this.held.push({ gain: g, srcs: [a, b], end: stop, layer: 'pad' });
  }

  /** Release held notes (pad, bass, cadence) early, smoothly. */
  private cutHeld(t: number, release: number, only?: LayerId): void {
    t = Math.max(t, this.lastNow);
    const keep: Held[] = [];
    for (const h of this.held) {
      if ((only && h.layer !== only) || h.end <= t) {
        keep.push(h);
        continue;
      }
      const g = h.gain.gain;
      if (typeof g.cancelAndHoldAtTime === 'function') g.cancelAndHoldAtTime(t);
      else g.cancelScheduledValues(t);
      g.setTargetAtTime(0, t, release / 4);
      for (const o of h.srcs) {
        try {
          o.stop(t + release * 1.6);
        } catch {
          // ignore
        }
      }
    }
    this.held = keep;
    if (!only || only === 'pad') this.padStep = 0;
    if (!only || only === 'bass') this.bassCovered = 0;
  }

  private kickHit(t: number, vel: number): void {
    if (!(vel > 0)) return;
    t = Math.max(t, this.lastNow);
    const st = this.piece?.style;
    const base = st ? st.drums.kickTone : 52;
    const f = this.kickOsc.frequency;
    f.setValueAtTime(base * 2.6, t);
    f.setTargetAtTime(base, t + 0.004, 0.035);
    const g = this.kickGain.gain;
    g.setTargetAtTime(0.55 * vel, t, 0.0015);
    g.setTargetAtTime(0, t + 0.02, 0.09);
    if (this.noteLog) this.noteLog.push(t);
  }

  private snare(t: number, vel: number, brush: boolean): void {
    if (!(vel > 0)) return;
    t = Math.max(t, this.lastNow);
    const g = this.snareGain.gain;
    g.setTargetAtTime((brush ? 0.12 : 0.2) * vel, t, brush ? 0.008 : 0.0015);
    g.setTargetAtTime(0, t + (brush ? 0.03 : 0.012), brush ? 0.07 : 0.05);
    if (!brush) {
      const b = this.snareBodyGain.gain;
      b.setTargetAtTime(0.18 * vel, t, 0.0015);
      b.setTargetAtTime(0, t + 0.01, 0.03);
    }
  }

  private hat(t: number, vel: number): void {
    if (!(vel > 0)) return;
    t = Math.max(t, this.lastNow);
    const g = this.hatGain.gain;
    g.setTargetAtTime(0.07 * vel, t, 0.001);
    g.setTargetAtTime(0, t + 0.006, 0.014);
  }

  private cymbal(t: number, vel: number, len: number): void {
    if (!(vel > 0)) return;
    t = Math.max(t, this.lastNow);
    const g = this.cymGain.gain;
    g.setTargetAtTime(0.16 * vel, t, 0.002);
    g.setTargetAtTime(0, t + 0.02, len / 4);
  }

  /** A quick bell arpeggio over a chord. */
  private sparkle(t: number, chord: number, level: number): void {
    const st = this.piece!.style;
    const tones = chordDegrees(chord);
    const base = register(st.root, 74) - st.root;
    [tones[0], tones[1], tones[2], tones[0] + 7].forEach((d, i) => this.pluckNote('orn', st.root + base + this.semis(d), t + i * this.stepDur * 0.5, 0.45, level, 'bell'));
  }
}

