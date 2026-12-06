import { BikePhysicsState, SurfaceType } from '../types';
import { SOUNDSCAPES, SpotDef } from './Ambience';
import { SfxBank, SfxSeg, SfxSprite, segDur, segStart } from './SfxBank';

/**
 * Web Audio for Loamline: recorded effects with a procedural fallback.
 *
 * The bike, weather and each theme's soundscape are recorded sounds (generated offline by
 * tools/sfx, packed into sprites by tools/sfx/build.mjs, loaded by SfxBank). Until a set has decoded, or if it
 * never does, the original synthesized version of each sound plays instead, so nothing ever waits
 * on a file. The musical cues (checkpoint, finish, trick, task, cowbell) and the bike bell stay
 * synthesized: they are tuned to the music's key.
 *
 * Signal flow:  bed (riding loops) ┐
 *               fx  (one-shots)    ├─> compressor -> trim -> soft clip -> master volume -> out
 *               amb (trail bed)    │
 *               music -> duck      ┘   (Music.ts plays into `getMusicPort()`; loud effects duck it)
 * Continuous sounds use a fixed set of long-lived nodes created once in `unlock()` (the sample
 * loops once the bike set has decoded); events use short-lived nodes that stop themselves.
 * Nothing exists before `unlock()`.
 */

/** Tyre loops in the bike set; the snowy theme rolls on 'snow' instead of dirt and grass. */
type TyreKey = SurfaceType | 'snow';
type SkidKey = 'loose' | 'hard' | 'snow' | 'wet';

/**
 * Levels of the recorded layers (the files are normalised: loops to -18 dBFS RMS, one-shots to
 * -1 dBFS peak). Balanced against the music and against each other by offline renders
 * (tests/audio).
 */
const MIX = {
  tyre: { dirt: 0.105, grass: 0.085, rock: 0.135, wood: 0.09, mud: 0.105, metal: 0.08, concrete: 0.08, snow: 0.09 } as Record<TyreKey, number>,
  hub: 0.055,
  chain: 0.045,
  brake: 0.06,
  skid: 0.18,
  wind: 0.18,
  land: 0.32,
  slap: 0.18,
  clunk: 0.24,
  takeoff: 0.22,
  crash: 0.46,
  rain: 0.3,
  spray: 0.12,
};

interface LoopVoice {
  src: AudioBufferSourceNode;
  gain: GainNode;
  seg: SfxSeg;
}

/** What drives the riding loops each frame (shared by the recorded and the synthesized version). */
interface RideDrive {
  spd: number;
  normSpd: number;
  rolling: boolean;
  slide: number;
  alive: boolean;
  windVol: number;
  /** 0..1 brake drag (input x speed, less while skidding). */
  braking: number;
  coasting: boolean;
  pedaling: boolean;
  cad: number;
}

interface BikeSamples {
  sprite: SfxSprite;
  tyres: Partial<Record<TyreKey, LoopVoice>>;
  /** Freehub click trains, ascending by clicks per second. */
  hubs: LoopVoice[];
  chain: LoopVoice | null;
  brake: LoopVoice | null;
  skids: Partial<Record<SkidKey, LoopVoice>>;
  wind: LoopVoice | null;
  windLp: BiquadFilterNode;
}

interface SurfaceProfile {
  /** Tyre band centre (Hz), how far it rises with speed, and its resonance. */
  freq: number;
  sweep: number;
  q: number;
  /** Layer levels: tyre band, high grit/crunch, low rumble. */
  gain: number;
  grit: number;
  rumble: number;
  /** Amplitude texture: rate (Hz) = modBase + speed * modPerSpeed, depth 0..1, LFO shape. */
  modBase: number;
  modPerSpeed: number;
  modDepth: number;
  modShape: OscillatorType;
  /** Filter wobble in Hz driven by the same LFO (mud squelch). */
  squelch: number;
  /** Skid band centre (Hz). */
  skid: number;
  /** Landing thump start pitch (Hz). */
  thump: number;
}

const SURFACES: Record<SurfaceType, SurfaceProfile> = {
  dirt: { freq: 340, sweep: 380, q: 0.9, gain: 0.1, grit: 0.03, rumble: 0.03, modBase: 0, modPerSpeed: 0, modDepth: 0, modShape: 'sine', squelch: 0, skid: 950, thump: 105 },
  grass: { freq: 1250, sweep: 500, q: 0.5, gain: 0.05, grit: 0.012, rumble: 0.012, modBase: 0, modPerSpeed: 0, modDepth: 0, modShape: 'sine', squelch: 0, skid: 700, thump: 90 },
  rock: { freq: 620, sweep: 520, q: 1.4, gain: 0.085, grit: 0.06, rumble: 0.07, modBase: 9, modPerSpeed: 1.3, modDepth: 0.35, modShape: 'triangle', squelch: 0, skid: 1700, thump: 130 },
  wood: { freq: 470, sweep: 160, q: 2.2, gain: 0.075, grit: 0.01, rumble: 0.15, modBase: 2, modPerSpeed: 2.6, modDepth: 0.8, modShape: 'sawtooth', squelch: 0, skid: 1250, thump: 150 },
  mud: { freq: 215, sweep: 110, q: 1.6, gain: 0.13, grit: 0, rumble: 0.05, modBase: 2.4, modPerSpeed: 0.28, modDepth: 0.6, modShape: 'sine', squelch: 110, skid: 420, thump: 80 },
  metal: { freq: 880, sweep: 300, q: 3, gain: 0.065, grit: 0.03, rumble: 0.06, modBase: 3, modPerSpeed: 3.4, modDepth: 0.5, modShape: 'sawtooth', squelch: 0, skid: 2100, thump: 190 },
  concrete: { freq: 520, sweep: 420, q: 0.7, gain: 0.07, grit: 0.02, rumble: 0.02, modBase: 0, modPerSpeed: 0, modDepth: 0, modShape: 'sine', squelch: 0, skid: 1400, thump: 125 },
};

interface ToneOpts {
  t: number;
  dur: number;
  f: number;
  /** Optional pitch to glide to over `dur` (or `glide` seconds). */
  f2?: number;
  glide?: number;
  peak: number;
  attack?: number;
  type?: OscillatorType;
  dest?: AudioNode;
}

interface NoiseOpts {
  t: number;
  dur: number;
  peak: number;
  attack?: number;
  filter?: BiquadFilterType;
  f: number;
  f2?: number;
  q?: number;
  pink?: boolean;
  dest?: AudioNode;
}

const MAX_EVENT_VOICES = 96;

/**
 * The master limiter shared by effects and music: compressor -> trim -> soft clip. Exported so the
 * offline music renders in tests measure exactly what a player hears.
 */
export function createLimiter(ctx: BaseAudioContext): { input: AudioNode; output: AudioNode } {
  // Compressor tuned as a gentle limiter. Browsers add automatic make-up gain
  // (about +5 dB at these settings), so a trim follows it; the soft clipper is a
  // hard guarantee that the signal never exceeds 0.85 before the volume control.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.knee.value = 8;
  comp.ratio.value = 12;
  comp.attack.value = 0.003;
  comp.release.value = 0.16;
  const trim = ctx.createGain();
  trim.gain.value = 0.72;
  const clip = ctx.createWaveShaper();
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    const a = Math.abs(x);
    const y = a <= 0.6 ? a : 0.6 + 0.28 * Math.tanh((a - 0.6) / 0.28);
    curve[i] = Math.sign(x) * y;
  }
  clip.curve = curve;
  comp.connect(trim);
  trim.connect(clip);
  return { input: comp, output: clip };
}

/** Tonic pitch class of the stingers as written: trick and split chimes are in A, the others in C. */
const STINGER_A = 9;
const STINGER_C = 0;
/** The bike bell is written on D (2349 Hz, D7). */
const STINGER_D = 2;
const SILENT = 0.0001;

function clamp01(v: number): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pinkBuffer: AudioBuffer | null = null;

  // Buses
  private bedBus: GainNode | null = null;
  private fxBus: GainNode | null = null;
  private ambBus: GainNode | null = null;

  // Tyre roll: band + grit + rumble, textured by one LFO
  private tireFilter: BiquadFilterNode | null = null;
  private tireGain: GainNode | null = null;
  private gritGain: GainNode | null = null;
  private rumbleGain: GainNode | null = null;
  private surfLfo: OscillatorNode | null = null;
  private surfDepth: GainNode | null = null;
  private surfSquelch: GainNode | null = null;
  private lastSurface: SurfaceType | null = null;

  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  private hubOsc: OscillatorNode | null = null;
  private hubGain: GainNode | null = null;

  private skidFilter: BiquadFilterNode | null = null;
  private skidGain: GainNode | null = null;
  private brakeGain: GainNode | null = null;

  private chainOsc: OscillatorNode | null = null;
  private chainLfo: OscillatorNode | null = null;
  private chainGain: GainNode | null = null;

  // Ambient bed: wind through the valley plus birds by day, crickets and an owl by night
  private ambFilter: BiquadFilterNode | null = null;
  private ambGain: GainNode | null = null;
  private ambience: { wind: number; tone: number; birds: number; night: boolean } = { wind: 0, tone: 400, birds: 0, night: false };
  private birdTimer = 0;
  private cricketTimer = 0;
  private cricketNext: [number, number] = [0, 0];

  private volume = 0.7;
  private initialized = false;
  private unlockListeners: Array<() => void> = [];
  private musicIn: GainNode | null = null;
  private musicDuck: GainNode | null = null;
  private musicKey: number | null = null;
  private musicMinor = false;
  /** The music's third is uncertain: the chimes use root, fifth and octave only. */
  private noThirds = false;
  private limiterOut: AudioNode | null = null;
  private comp: AudioNode | null = null;
  private weather: { bus: GainNode; srcs: AudioScheduledSourceNode[] } | null = null;
  private rain: { hiss: GainNode; patter: GainNode; hp: BiquadFilterNode; lp: BiquadFilterNode; patBp: BiquadFilterNode } | null = null;
  private gust: { gain: GainNode; lp: BiquadFilterNode; whistle: GainNode; whistleBp: BiquadFilterNode } | null = null;
  private wetHissGain: GainNode | null = null;
  private wetHissBp: BiquadFilterNode | null = null;
  private wetGround = 0;
  private rainLevel = 0;
  private windLevel = 0;
  private mixTap: MediaStreamAudioDestinationNode | null = null;
  private mixTapUsers = 0;
  private voices = 0;
  private airWhooshed = false;
  private lastWhoosh = -10;

  // Recorded sounds (null until their set has decoded; the synth plays meanwhile)
  private bank: SfxBank | null = null;
  private smp: BikeSamples | null = null;
  private wxSmp: { rain: LoopVoice; rainLp: BiquadFilterNode; spray: LoopVoice | null } | null = null;
  private lastRain: { level: number; opts: { night?: boolean; trees?: boolean; snow?: boolean } } | null = null;
  /** The trail's theme id (from the engine) and the soundscape playing for it. */
  private themeId: string | null = null;
  private scape: string | null = null;
  private ambBed: { scape: string; voice: LoopVoice } | null = null;
  private spotTimers: number[] = [];
  private snowy = false;
  private lastVariation: Record<string, number> = {};
  private lastTick = 0;
  private lastRattle = 0;

  /** Start audio (call from a user gesture). Tests pass an OfflineAudioContext to render the real chain. */
  public unlock(testContext?: BaseAudioContext): void {
    if (testContext !== undefined && !(typeof BaseAudioContext !== 'undefined' && testContext instanceof BaseAudioContext)) testContext = undefined;
    if (!this.initialized) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx && !testContext) return;
        const ctx = (testContext as AudioContext | undefined) ?? new AudioCtx();
        this.ctx = ctx;
        if (!testContext && typeof document !== 'undefined') document.addEventListener('visibilitychange', () => this.applyWeatherGate());

        // ---- Master chain -------------------------------------------------
        const limiter = createLimiter(ctx);
        const comp = limiter.input;
        this.comp = comp;
        this.limiterOut = limiter.output;
        this.masterGain = ctx.createGain();
        this.masterGain.gain.value = this.volume;
        limiter.output.connect(this.masterGain);
        this.masterGain.connect(ctx.destination);

        // Music enters the same limiter through a ducking gain.
        this.musicIn = ctx.createGain();
        this.musicDuck = ctx.createGain();
        this.musicIn.connect(this.musicDuck);
        this.musicDuck.connect(comp);

        this.bedBus = ctx.createGain();
        this.bedBus.gain.value = 1.5;
        this.fxBus = ctx.createGain();
        this.fxBus.gain.value = 1.1;
        this.ambBus = ctx.createGain();
        this.ambBus.gain.value = 1.5;
        this.bedBus.connect(comp);
        this.fxBus.connect(comp);
        this.ambBus.connect(comp);

        // ---- Noise sources: 2 s of white, 3 s of pink ---------------------
        const sampleRate = ctx.sampleRate;
        const length = Math.floor(sampleRate * 2);
        this.noiseBuffer = ctx.createBuffer(1, length, sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

        const pinkLen = Math.floor(sampleRate * 3);
        this.pinkBuffer = ctx.createBuffer(1, pinkLen, sampleRate);
        const pink = this.pinkBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < pinkLen; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.963 * b1 + w * 0.2965164;
          b2 = 0.57 * b2 + w * 1.0526913;
          pink[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
        }

        const white = ctx.createBufferSource();
        white.buffer = this.noiseBuffer;
        white.loop = true;
        const pinkSrc = ctx.createBufferSource();
        pinkSrc.buffer = this.pinkBuffer;
        pinkSrc.loop = true;

        // ---- Tyre roll ----------------------------------------------------
        const surfMod = ctx.createGain(); // gain = 1 +- depth * LFO
        surfMod.gain.value = 1;
        surfMod.connect(this.bedBus);

        this.tireFilter = ctx.createBiquadFilter();
        this.tireFilter.type = 'bandpass';
        this.tireFilter.frequency.value = 340;
        this.tireFilter.Q.value = 1;
        this.tireGain = ctx.createGain();
        this.tireGain.gain.value = 0;
        white.connect(this.tireFilter);
        this.tireFilter.connect(this.tireGain);
        this.tireGain.connect(surfMod);

        const gritFilter = ctx.createBiquadFilter();
        gritFilter.type = 'bandpass';
        gritFilter.frequency.value = 3400;
        gritFilter.Q.value = 0.8;
        this.gritGain = ctx.createGain();
        this.gritGain.gain.value = 0;
        white.connect(gritFilter);
        gritFilter.connect(this.gritGain);
        this.gritGain.connect(surfMod);

        const rumbleFilter = ctx.createBiquadFilter();
        rumbleFilter.type = 'lowpass';
        rumbleFilter.frequency.value = 170;
        rumbleFilter.Q.value = 0.9;
        this.rumbleGain = ctx.createGain();
        this.rumbleGain.gain.value = 0;
        pinkSrc.connect(rumbleFilter);
        rumbleFilter.connect(this.rumbleGain);
        this.rumbleGain.connect(surfMod);

        this.surfLfo = ctx.createOscillator();
        this.surfLfo.type = 'sine';
        this.surfLfo.frequency.value = 4;
        this.surfDepth = ctx.createGain();
        this.surfDepth.gain.value = 0;
        this.surfSquelch = ctx.createGain();
        this.surfSquelch.gain.value = 0;
        this.surfLfo.connect(this.surfDepth);
        this.surfDepth.connect(surfMod.gain);
        this.surfLfo.connect(this.surfSquelch);
        this.surfSquelch.connect(this.tireFilter.frequency);
        this.surfLfo.start();

        // ---- Wind rush with a slow gust -----------------------------------
        this.windFilter = ctx.createBiquadFilter();
        this.windFilter.type = 'bandpass';
        this.windFilter.frequency.value = 320;
        this.windFilter.Q.value = 0.45;
        this.windGain = ctx.createGain();
        this.windGain.gain.value = 0;
        const gust = ctx.createGain();
        gust.gain.value = 1;
        const gustLfo = ctx.createOscillator();
        gustLfo.type = 'sine';
        gustLfo.frequency.value = 0.27;
        const gustDepth = ctx.createGain();
        gustDepth.gain.value = 0.2;
        gustLfo.connect(gustDepth);
        gustDepth.connect(gust.gain);
        gustLfo.start();
        pinkSrc.connect(this.windFilter);
        this.windFilter.connect(this.windGain);
        this.windGain.connect(gust);
        gust.connect(this.bedBus);

        // ---- Freehub: a click train (one saw edge per pawl engagement) -----
        this.hubOsc = ctx.createOscillator();
        this.hubOsc.type = 'sawtooth';
        this.hubOsc.frequency.value = 60;
        const hubHp = ctx.createBiquadFilter();
        hubHp.type = 'highpass';
        hubHp.frequency.value = 1300;
        const hubBp = ctx.createBiquadFilter();
        hubBp.type = 'bandpass';
        hubBp.frequency.value = 2900;
        hubBp.Q.value = 1.6;
        const hubLp = ctx.createBiquadFilter();
        hubLp.type = 'lowpass';
        hubLp.frequency.value = 5200;
        this.hubGain = ctx.createGain();
        this.hubGain.gain.value = 0;
        this.hubOsc.connect(hubHp);
        hubHp.connect(hubBp);
        hubBp.connect(hubLp);
        hubLp.connect(this.hubGain);
        this.hubGain.connect(this.bedBus);
        this.hubOsc.start();

        // ---- Skid (broad, surface tuned) and brake pads on the rotor --------
        this.skidFilter = ctx.createBiquadFilter();
        this.skidFilter.type = 'bandpass';
        this.skidFilter.frequency.value = 950;
        this.skidFilter.Q.value = 0.7;
        this.skidGain = ctx.createGain();
        this.skidGain.gain.value = 0;
        white.connect(this.skidFilter);
        this.skidFilter.connect(this.skidGain);
        this.skidGain.connect(this.bedBus);

        const brakeFilter = ctx.createBiquadFilter();
        brakeFilter.type = 'bandpass';
        brakeFilter.frequency.value = 2300;
        brakeFilter.Q.value = 3.5;
        this.brakeGain = ctx.createGain();
        this.brakeGain.gain.value = 0;
        white.connect(brakeFilter);
        brakeFilter.connect(this.brakeGain);
        this.brakeGain.connect(this.bedBus);

        // ---- Chain whirr pulsing with each pedal stroke --------------------
        this.chainOsc = ctx.createOscillator();
        this.chainOsc.type = 'sawtooth';
        this.chainOsc.frequency.value = 30;
        const chainBp = ctx.createBiquadFilter();
        chainBp.type = 'bandpass';
        chainBp.frequency.value = 1700;
        chainBp.Q.value = 1.2;
        const chainPulse = ctx.createGain();
        chainPulse.gain.value = 0.6;
        this.chainLfo = ctx.createOscillator();
        this.chainLfo.type = 'sine';
        this.chainLfo.frequency.value = 2.4;
        const chainLfoDepth = ctx.createGain();
        chainLfoDepth.gain.value = 0.4;
        this.chainLfo.connect(chainLfoDepth);
        chainLfoDepth.connect(chainPulse.gain);
        this.chainGain = ctx.createGain();
        this.chainGain.gain.value = 0;
        this.chainOsc.connect(chainBp);
        chainBp.connect(chainPulse);
        chainPulse.connect(this.chainGain);
        this.chainGain.connect(this.bedBus);
        this.chainOsc.start();
        this.chainLfo.start();

        // ---- Ambient wind bed ---------------------------------------------
        this.ambFilter = ctx.createBiquadFilter();
        this.ambFilter.type = 'lowpass';
        this.ambFilter.frequency.value = this.ambience.tone;
        this.ambGain = ctx.createGain();
        this.ambGain.gain.value = 0;
        const ambSwell = ctx.createGain();
        ambSwell.gain.value = 1;
        const ambLfo = ctx.createOscillator();
        ambLfo.type = 'sine';
        ambLfo.frequency.value = 0.11;
        const ambLfoDepth = ctx.createGain();
        ambLfoDepth.gain.value = 0.3;
        ambLfo.connect(ambLfoDepth);
        ambLfoDepth.connect(ambSwell.gain);
        ambLfo.start();
        pinkSrc.connect(this.ambFilter);
        this.ambFilter.connect(this.ambGain);
        this.ambGain.connect(ambSwell);
        ambSwell.connect(this.ambBus);

        white.start();
        pinkSrc.start();

        this.initialized = true;
        // Recorded sounds: the bike set now; weather and soundscapes when they are first needed.
        this.bank = new SfxBank(ctx);
        void this.bank.load('bike').then((s) => {
          if (s) this.buildBikeSamples(s);
        });
        this.setAmbience(this.ambience.wind, this.ambience.tone, this.ambience.birds, this.ambience.night);
      } catch {
        // ignore audio errors
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.initialized && this.unlockListeners.length > 0) {
      const ls = this.unlockListeners;
      this.unlockListeners = [];
      for (const cb of ls) {
        try {
          cb();
        } catch (err) {
          console.error('audio unlock listener', err);
        }
      }
    }
  }

  // ======================================================================
  // Music hooks (used by Music.ts)
  // ======================================================================

  /** Run `cb` once the audio context exists (after the first user gesture). Immediately if it does. */
  public onUnlock(cb: () => void): void {
    if (this.initialized) cb();
    else this.unlockListeners.push(cb);
  }

  /** Where the music plugs in: the shared context and an input into the master limiter. */
  public getMusicPort(): { ctx: AudioContext; input: AudioNode } | null {
    if (!this.initialized || !this.ctx || !this.musicIn) return null;
    return { ctx: this.ctx, input: this.musicIn };
  }

  /**
   * The music's key, so the tonal stingers (trick, split, task, finish) are played in it instead of
   * their written A / C. `null` (no music) restores the written pitches.
   */
  public setMusicKey(tonicPitchClass: number | null, minor = false, overlays: 'full' | 'fifths' | 'none' = 'full'): void {
    this.musicKey = tonicPitchClass === null || !Number.isFinite(tonicPitchClass) ? null : ((Math.round(tonicPitchClass) % 12) + 12) % 12;
    this.musicMinor = !!minor;
    this.noThirds = overlays !== 'full' && this.musicKey !== null;
  }

  /** Frequency ratio moving a stinger written with tonic `written` into the music's key (within ±6 semitones). */
  private keyRatio(written: number): number {
    if (this.musicKey === null) return 1;
    let d = (this.musicKey - written + 12) % 12;
    if (d > 6) d -= 12;
    return Math.pow(2, d / 12);
  }

  /**
   * A bike bell heard from a direction: `level` 0..1 (distance already applied), `pan` -1 (left) ..
   * 1 (right). Goes through the master chain and volume like every other effect, tuned to the music's
   * key. Returns false when audio isn't running yet (the caller may fall back or skip).
   */
  public playBell(level: number, pan: number): boolean {
    if (!this.ready() || !this.ctx || !this.fxBus) return false;
    if (this.ctx.state !== 'running') return false;
    const lv = clamp01(level);
    if (lv < 0.02) return true;
    let dest: AudioNode = this.fxBus;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, Number.isFinite(pan) ? pan : 0));
      p.connect(this.fxBus);
      dest = p;
    }
    const t = this.ctx.currentTime + 0.01;
    const base = 2349.3 * this.keyRatio(STINGER_D) * (0.997 + Math.random() * 0.006);
    // Two strikes (ding-ding): a bright fundamental and two inharmonic overtones ringing down.
    for (const [dt, k] of [[0, 1], [0.13, 0.78]] as const) {
      this.tone({ t: t + dt, dur: 0.95, f: base, peak: 0.2 * lv * k, attack: 0.004, type: 'triangle', dest });
      this.tone({ t: t + dt, dur: 0.45, f: base * 2.42, peak: 0.085 * lv * k, attack: 0.004, dest });
      this.tone({ t: t + dt, dur: 0.22, f: base * 4.1, peak: 0.04 * lv * k, attack: 0.003, dest });
    }
    return true;
  }

  /**
   * A live MediaStream of the final mix (effects + music, after the limiter, before the volume
   * control), for recording. Created on demand; call `releaseMixStream()` once per successful call
   * when done. Null before the audio unlock or where the browser can't do it.
   */
  public captureMixStream(): MediaStream | null {
    const ctx = this.ctx;
    if (!this.initialized || !ctx || !this.limiterOut || typeof ctx.createMediaStreamDestination !== 'function') return null;
    try {
      if (!this.mixTap) {
        this.mixTap = ctx.createMediaStreamDestination();
        this.limiterOut.connect(this.mixTap);
      }
      this.mixTapUsers++;
      return this.mixTap.stream;
    } catch {
      return null;
    }
  }

  public releaseMixStream(): void {
    if (!this.mixTap) return;
    this.mixTapUsers = Math.max(0, this.mixTapUsers - 1);
    if (this.mixTapUsers > 0) return;
    try {
      this.limiterOut?.disconnect(this.mixTap);
    } catch {
      // already disconnected
    }
    this.mixTap = null;
  }

  /** Dip the music under an important effect: `depth` 0..1 for about `hold` seconds. */
  private duck(depth: number, hold: number): void {
    if (!this.ctx || !this.musicDuck) return;
    const t = this.ctx.currentTime;
    const p = this.musicDuck.gain;
    const floor = Math.max(0.25, 1 - depth);
    p.cancelScheduledValues(t);
    p.setTargetAtTime(floor, t, 0.02);
    p.setTargetAtTime(1, t + hold, 0.25);
  }

  // ======================================================================
  // Ambience
  // ======================================================================

  /**
   * Per-trail background: `wind` 0..1 loudness, `tone` low-pass Hz, `birds` calls per ~10 s.
   * `night` swaps the birds for crickets and an occasional owl. `theme` (the theme id, e.g.
   * 'meadow') picks the recorded soundscape; leaving it out keeps the current one, so a caller that
   * only re-lights the trail (riding conditions) need not know it. At night every trail gets the
   * night soundscape. The synthesized bed above plays until the recording has loaded.
   */
  public setAmbience(wind: number, tone: number, birds: number, night?: boolean, theme?: string | null): void {
    this.ambience = {
      wind: clamp01(wind),
      tone: Number.isFinite(tone) ? Math.max(80, Math.min(4000, tone)) : 400,
      birds: Number.isFinite(birds) ? Math.max(0, Math.min(6, birds)) : 0,
      night: !!night,
    };
    if (theme !== undefined) this.themeId = theme || null;
    this.snowy = this.themeId === 'winter';
    window.clearTimeout(this.birdTimer);
    window.clearInterval(this.cricketTimer);
    this.birdTimer = 0;
    this.cricketTimer = 0;
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.ambFilter?.frequency.setTargetAtTime(this.ambience.tone, now, 0.5);
    this.ambGain?.gain.setTargetAtTime(this.ambBed ? 0 : this.ambience.wind * 0.13, now, 0.8);
    if (this.ambience.night) {
      this.cricketNext = [0, 0];
      this.cricketTimer = window.setInterval(() => this.scheduleCrickets(), 1500);
      this.scheduleCreature();
    } else if (this.ambience.birds > 0) {
      this.scheduleCreature();
    }
    const want = this.ambience.night ? 'night' : this.themeId;
    this.selectSoundscape(want && SOUNDSCAPES[want] ? want : null);
  }

  /** The recorded soundscape now playing ('' while the synth bed stands in), for tests. */
  public get soundscapeState(): { wanted: string | null; playing: string | null; bike: boolean; weather: boolean; fetches: Record<string, number> } {
    return { wanted: this.scape, playing: this.ambBed?.scape ?? null, bike: !!this.smp, weather: !!this.bank?.get('weather'), fetches: { ...(this.bank?.fetches ?? {}) } };
  }

  private selectSoundscape(id: string | null): void {
    if (id === this.scape && (this.ambBed?.scape === id || id === null)) return;
    const changed = id !== this.scape;
    this.scape = id;
    if (changed) this.stopSoundscape();
    if (!id || !this.bank) return;
    const sc = SOUNDSCAPES[id];
    void this.bank.load(sc.set).then((spr) => {
      if (spr && this.scape === id && this.ambBed?.scape !== id) this.startSoundscape(id, spr);
    });
  }

  private stopSoundscape(): void {
    for (const t of this.spotTimers) window.clearTimeout(t);
    this.spotTimers = [];
    const old = this.ambBed;
    this.ambBed = null;
    if (!old || !this.ctx) return;
    const now = this.ctx.currentTime;
    old.voice.gain.gain.cancelScheduledValues(now);
    old.voice.gain.gain.setTargetAtTime(0, now, 0.5);
    try {
      old.voice.src.stop(now + 3);
    } catch {
      // already stopped
    }
    old.voice.src.addEventListener('ended', () => old.voice.gain.disconnect());
    this.ambGain?.gain.setTargetAtTime(this.ambience.wind * 0.13, now, 0.8);
  }

  private startSoundscape(id: string, spr: SfxSprite): void {
    const ctx = this.ctx;
    const sc = SOUNDSCAPES[id];
    const seg = spr.segs[sc.bed]?.[0];
    if (!ctx || !this.ambBus || !seg) return;
    const voice = this.loopVoice(spr.buf, seg, this.ambBus);
    const now = ctx.currentTime;
    voice.gain.gain.setTargetAtTime(sc.bedGain, now, 0.8);
    // The recording replaces the synthesized wind, birds, crickets and owl.
    this.ambGain?.gain.setTargetAtTime(0, now, 0.8);
    this.ambBed = { scape: id, voice };
    for (const spot of sc.spots) this.scheduleSpot(id, spr, spot, true);
  }

  private scheduleSpot(id: string, spr: SfxSprite, spot: SpotDef, first: boolean): void {
    const [lo, hi] = spot.every;
    const wait = (lo + Math.random() * (hi - lo)) * (first ? 0.35 + Math.random() * 0.4 : 1);
    const timer = window.setTimeout(() => {
      this.spotTimers = this.spotTimers.filter((t) => t !== timer);
      if (this.scape !== id || this.ambBed?.scape !== id) return;
      if (this.ambienceAudible()) this.playSpot(spr, spot);
      this.scheduleSpot(id, spr, spot, false);
    }, wait * 1000);
    this.spotTimers.push(timer);
  }

  private playSpot(spr: SfxSprite, spot: SpotDef): void {
    const ctx = this.ctx;
    if (!ctx || !this.ambBus || this.voices >= MAX_EVENT_VOICES) return;
    let dest: AudioNode = this.panned(this.ambBus, spot.pan ?? 0.85) ?? this.ambBus;
    if (spot.far) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = spot.far * (0.7 + Math.random() * 0.6);
      lp.Q.value = 0.5;
      lp.connect(dest);
      dest = lp;
    }
    const [g0, g1] = spot.gain;
    this.playSeg(spr, spot.id, g0 + Math.random() * (g1 - g0), 0.96 + Math.random() * 0.08, 0, dest);
  }

  private ambienceAudible(): boolean {
    return !!this.ctx && this.ctx.state === 'running' && !document.hidden;
  }

  /** Day: the next bird call. Night: the next owl. */
  private scheduleCreature(): void {
    const night = this.ambience.night;
    const wait = night ? 12000 + Math.random() * 20000 : (4000 + Math.random() * 9000) / Math.max(0.2, this.ambience.birds);
    this.birdTimer = window.setTimeout(() => {
      const a = this.ambience;
      if (a.night !== night) return;
      if (this.ambienceAudible() && !this.ambBed) {
        if (night) this.playOwl();
        else if (a.birds > 0) this.playBird();
      }
      if (night || a.birds > 0) this.scheduleCreature();
    }, wait);
  }

  private panned(dest: AudioNode | null, amount = 0.8): AudioNode | null {
    if (!this.ctx || !dest) return dest;
    if (typeof this.ctx.createStereoPanner !== 'function') return dest;
    const pan = this.ctx.createStereoPanner();
    pan.pan.value = (Math.random() * 2 - 1) * amount;
    pan.connect(dest);
    return pan;
  }

  private playBird(): void {
    if (!this.ctx || !this.ambBus) return;
    const dest = this.panned(this.ambBus) ?? this.ambBus;
    const t0 = this.ctx.currentTime + 0.02;
    const level = 0.018 + Math.random() * 0.016; // near and far birds
    const shape = Math.floor(Math.random() * 6);
    switch (shape) {
      case 0: {
        // Chirp run: a handful of quick slurred notes
        const notes = 2 + Math.floor(Math.random() * 4);
        const base = 2400 + Math.random() * 1800;
        for (let i = 0; i < notes; i++) {
          const t = t0 + i * (0.09 + Math.random() * 0.05);
          this.tone({ t, dur: 0.08, f: base * (1 + Math.random() * 0.25), f2: base * (0.75 + Math.random() * 0.5), peak: level, attack: 0.012, dest });
        }
        break;
      }
      case 1: {
        // Two-tone whistle: "fee-bee"
        const f = 3000 + Math.random() * 700;
        this.tone({ t: t0, dur: 0.3, f, f2: f * 0.985, peak: level, attack: 0.04, dest });
        this.tone({ t: t0 + 0.36, dur: 0.38, f: f * 0.8, f2: f * 0.79, peak: level * 0.9, attack: 0.04, dest });
        break;
      }
      case 2: {
        // Trill: one pitch repeated fast, fading out
        const f = 3400 + Math.random() * 1400;
        const n = 7 + Math.floor(Math.random() * 7);
        for (let i = 0; i < n; i++) {
          this.tone({ t: t0 + i * 0.052, dur: 0.04, f: f * 1.04, f2: f * 0.96, peak: level * (1 - (i / n) * 0.6), attack: 0.006, dest });
        }
        break;
      }
      case 3: {
        // Warble: rising and falling slurs chained together
        const f = 2100 + Math.random() * 900;
        const n = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const up = i % 2 === 0;
          const a = f * (1 + Math.random() * 0.15);
          this.tone({ t: t0 + i * 0.16, dur: 0.15, f: up ? a : a * 1.35, f2: up ? a * 1.35 : a, peak: level, attack: 0.03, dest });
        }
        break;
      }
      case 4: {
        // Cuckoo: two soft low notes, a falling minor third, heard from far off
        const f = 660 + Math.random() * 60;
        this.tone({ t: t0, dur: 0.22, f, peak: level * 0.9, attack: 0.03, dest });
        this.tone({ t: t0 + 0.3, dur: 0.34, f: f * 0.83, peak: level * 0.9, attack: 0.03, dest });
        break;
      }
      default: {
        // "Tea-cher, tea-cher": alternating high/low pairs
        const f = 3600 + Math.random() * 800;
        const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const t = t0 + i * 0.3;
          this.tone({ t, dur: 0.1, f, peak: level, attack: 0.012, dest });
          this.tone({ t: t + 0.13, dur: 0.12, f: f * 0.74, peak: level * 0.9, attack: 0.012, dest });
        }
      }
    }
  }

  private playOwl(): void {
    if (!this.ctx || !this.ambBus) return;
    const dest = this.panned(this.ambBus) ?? this.ambBus;
    const t0 = this.ctx.currentTime + 0.02;
    const f = 330 + Math.random() * 50;
    const hoots: Array<[number, number]> = [
      [0, 0.24],
      [0.34, 0.16],
      [0.54, 0.16],
      [0.86, 0.55],
    ];
    for (const [dt, dur] of hoots) {
      this.tone({ t: t0 + dt, dur, f: f * 1.03, f2: f * 0.95, peak: 0.034, attack: 0.05, dest });
      this.tone({ t: t0 + dt, dur, f: f * 2.06, f2: f * 1.9, peak: 0.005, attack: 0.05, dest });
    }
  }

  /** Two crickets, each a single oscillator with a scheduled pulse envelope for the next ~2 s. */
  private scheduleCrickets(): void {
    const ctx = this.ctx;
    if (!ctx || !this.ambBus || !this.ambience.night || !this.ambienceAudible() || this.ambBed) return;
    const now = ctx.currentTime + 0.05;
    const horizon = now + 2;
    const level = 0.0075 * (0.6 + 0.4 * Math.min(1, this.ambience.birds));
    for (let k = 0; k < 2; k++) {
      let t = Math.max(this.cricketNext[k], now + (k === 0 ? 0 : 0.21));
      if (t >= horizon) continue;
      const first = t;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = k === 0 ? 4150 : 4720;
      g.gain.value = 0;
      const pulses = k === 0 ? 3 : 2;
      let last = t;
      while (t < horizon) {
        for (let p = 0; p < pulses; p++) {
          const a = t + p * 0.036;
          g.gain.setValueAtTime(0, a);
          g.gain.linearRampToValueAtTime(level, a + 0.007);
          g.gain.linearRampToValueAtTime(0, a + 0.024);
          last = a + 0.024;
        }
        // The odd rest keeps it from sounding like a metronome
        t += (k === 0 ? 0.55 : 0.74) + Math.random() * 0.05 + (Math.random() < 0.08 ? 0.9 : 0);
      }
      this.cricketNext[k] = t;
      const pan = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
      osc.connect(g);
      if (pan) {
        pan.pan.value = k === 0 ? -0.55 : 0.6;
        g.connect(pan);
        pan.connect(this.ambBus);
      } else {
        g.connect(this.ambBus);
      }
      osc.start(first);
      osc.stop(last + 0.02);
    }
  }

  // ======================================================================
  // Master / continuous
  // ======================================================================

  public setVolume(v: number): void {
    this.volume = clamp01(v);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  public silenceContinuous(): void {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.tireGain?.gain.setTargetAtTime(0, now, 0.05);
    this.gritGain?.gain.setTargetAtTime(0, now, 0.05);
    this.rumbleGain?.gain.setTargetAtTime(0, now, 0.05);
    this.windGain?.gain.setTargetAtTime(0, now, 0.05);
    this.hubGain?.gain.setTargetAtTime(0, now, 0.05);
    this.skidGain?.gain.setTargetAtTime(0, now, 0.05);
    this.brakeGain?.gain.setTargetAtTime(0, now, 0.05);
    this.chainGain?.gain.setTargetAtTime(0, now, 0.05);
    this.wetHissGain?.gain.setTargetAtTime(0, now, 0.05);
    for (const v of this.bikeVoices()) v.gain.gain.setTargetAtTime(0, now, 0.05);
    this.wxSmp?.spray?.gain.gain.setTargetAtTime(0, now, 0.05);
  }

  private bikeVoices(): LoopVoice[] {
    const s = this.smp;
    if (!s) return [];
    const out: LoopVoice[] = [...Object.values(s.tyres), ...s.hubs, ...Object.values(s.skids)];
    for (const v of [s.chain, s.brake, s.wind]) if (v) out.push(v);
    return out;
  }

  /** A looping region of a decoded sprite, silent until its gain is raised. Starts at a random point. */
  private loopVoice(buf: AudioBuffer, seg: SfxSeg, dest: AudioNode): LoopVoice {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = segStart(seg);
    src.loopEnd = segStart(seg) + segDur(seg);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain);
    gain.connect(dest);
    src.start(ctx.currentTime, segStart(seg) + Math.random() * segDur(seg) * 0.95);
    return { src, gain, seg };
  }

  /** The bike set has decoded: build the riding loops; the synth layers they replace fall silent. */
  private buildBikeSamples(sprite: SfxSprite): void {
    const ctx = this.ctx;
    if (!ctx || !this.bedBus || this.smp) return;
    const bus = this.bedBus;
    const loop = (name: string, dest: AudioNode = bus): LoopVoice | null => {
      const seg = sprite.segs[name]?.[0];
      return seg?.loop ? this.loopVoice(sprite.buf, seg, dest) : null;
    };
    const tyres: Partial<Record<TyreKey, LoopVoice>> = {};
    for (const k of Object.keys(MIX.tyre) as TyreKey[]) {
      const v = loop(`tyre_${k}`);
      if (v) tyres[k] = v;
    }
    const hubs = (sprite.segs.hub ?? [])
      .filter((g) => g.loop && g.rate)
      .sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0))
      .map((g) => this.loopVoice(sprite.buf, g, bus));
    const skids: Partial<Record<SkidKey, LoopVoice>> = {};
    for (const k of ['loose', 'hard', 'snow', 'wet'] as SkidKey[]) {
      const v = loop(`skid_${k}`);
      if (v) skids[k] = v;
    }
    const windLp = ctx.createBiquadFilter();
    windLp.type = 'lowpass';
    windLp.frequency.value = 800;
    windLp.Q.value = 0.5;
    windLp.connect(bus);
    this.smp = { sprite, tyres, hubs, chain: loop('chain_pedal'), brake: loop('brake_drag'), skids, wind: loop('wind_speed', windLp), windLp };
    const now = ctx.currentTime;
    for (const g of [this.tireGain, this.gritGain, this.rumbleGain, this.hubGain, this.chainGain, this.skidGain, this.brakeGain]) g?.gain.setTargetAtTime(0, now, 0.05);
    if (this.smp.wind) this.windGain?.gain.setTargetAtTime(0, now, 0.05);
  }

  /** Weather loops (rain, tyre spray) into the weather bus, once the weather set has decoded. */
  private weatherSamples(): NonNullable<SoundEngine['wxSmp']> | null {
    if (this.wxSmp) return this.wxSmp;
    const spr = this.bank?.get('weather');
    const ctx = this.ctx;
    if (!spr || !ctx) {
      void this.bank?.load('weather').then((s) => {
        if (!s || this.wxSmp || !this.weather) return;
        // Re-apply the current levels now that the recordings can take over.
        if (this.lastRain) this.setRain(this.lastRain.level, this.lastRain.opts);
        this.setWetGround(this.wetGround);
      });
      return null;
    }
    const w = this.weatherNodes();
    const rainSeg = spr.segs.rain?.[0];
    if (!w || !rainSeg) return null;
    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 12000;
    rainLp.Q.value = 0.5;
    rainLp.connect(w.bus);
    const rain = this.loopVoice(spr.buf, rainSeg, rainLp);
    const spraySeg = spr.segs.wet_spray?.[0];
    const spray = spraySeg ? this.loopVoice(spr.buf, spraySeg, w.bus) : null;
    w.srcs.push(rain.src);
    if (spray) w.srcs.push(spray.src);
    this.wxSmp = { rain, rainLp, spray };
    return this.wxSmp;
  }

  // ======================================================================
  // Weather (riding conditions): rain, gusting wind, wet tyres
  // ======================================================================
  //
  // Nothing here exists until a level above zero arrives, so standard conditions cost nothing.
  // Everything goes through one weather bus into the master limiter (so it follows the volume
  // setting, goes into exported clips and stays under the music's ducking), and every change is a
  // smoothed ramp, so levels can be set as often as wanted without clicks.

  /**
   * Rain (or snow) bed, `level` 0..1 (damp about 0.4, wet 1). Under trees it is softer patter on
   * leaves; in the open a brighter hiss. Night tones it down; snow is a faint hush. The hiss sits
   * above the tyres' band (high-passed at 1.2-1.8 kHz) so it never masks them.
   */
  public setRain(level: number, opts: { night?: boolean; trees?: boolean; snow?: boolean } = {}): void {
    const lv = clamp01(level);
    this.lastRain = { level: lv, opts: { ...opts } };
    if (!this.ctx || !this.initialized || (lv <= 0 && !this.rain && !this.wxSmp)) return;
    const w = this.weatherNodes();
    if (!w) return;
    const now = this.ctx.currentTime;
    const trees = !!opts.trees;
    const k = (opts.night ? 0.6 : 1) * (opts.snow ? 0.15 : 1);
    const ws = lv > 0 || this.wxSmp ? this.weatherSamples() : null;
    if (ws) {
      // Recorded rain: darker under trees and at night, a faint hush for snow.
      ws.rainLp.frequency.setTargetAtTime(opts.snow ? 2600 : (trees ? 5000 : 12000) * (opts.night ? 0.75 : 1), now, 0.3);
      ws.rain.gain.gain.setTargetAtTime(lv * k * MIX.rain * (trees ? 0.85 : 1), now, 0.6);
      this.rain?.hiss.gain.setTargetAtTime(0, now, 0.6);
      this.rain?.patter.gain.setTargetAtTime(0, now, 0.6);
      this.rainLevel = lv;
      return;
    }
    const r = this.rain ?? this.buildRain(w.bus);
    if (!r) return;
    // Under trees: drops on leaves, darker and softer; in the open, a brighter hiss.
    r.hp.frequency.setTargetAtTime(trees ? 900 : 1800, now, 0.3);
    r.lp.frequency.setTargetAtTime(opts.snow ? 2600 : (trees ? 3200 : 9000) * (opts.night ? 0.75 : 1), now, 0.3);
    r.patBp.frequency.setTargetAtTime(trees ? 850 : 2600, now, 0.3);
    r.hiss.gain.setTargetAtTime(lv * k * (trees ? 0.022 : 0.04), now, 0.6);
    r.patter.gain.setTargetAtTime(lv * k * (trees ? 0.07 : 0.035), now, 0.6);
    this.rainLevel = lv;
  }

  /**
   * Gusting wind, `level` 0..1 (from the local wind speed the physics uses). Meant to be set a few
   * times a second: the 0.35 s ramp turns the steps into a smooth gust. Strong gusts add a faint
   * whistle. Leaves the trail's ambience, birds and crickets alone.
   */
  public setWind(level: number): void {
    const lv = clamp01(level);
    if (!this.ctx || !this.initialized || (lv <= 0 && !this.gust)) return;
    const w = this.weatherNodes();
    if (!w) return;
    const now = this.ctx.currentTime;
    const g = this.gust ?? this.buildGust(w.bus);
    if (!g) return;
    g.lp.frequency.setTargetAtTime(220 + 950 * lv, now, 0.35);
    g.gain.gain.setTargetAtTime(0.11 * Math.pow(lv, 1.3), now, 0.35);
    g.whistleBp.frequency.setTargetAtTime(900 + 1100 * lv, now, 0.35);
    g.whistle.gain.setTargetAtTime(lv > 0.55 ? (lv - 0.55) * 0.05 : 0, now, 0.35);
    this.windLevel = lv;
  }

  /** How wet the ground is (0 dry .. 1 soaked): a hiss under the tyres, by speed, silent in the air. */
  public setWetGround(wet: number): void {
    this.wetGround = clamp01(wet);
    if (this.wetGround > 0 && this.ctx && this.initialized && this.weatherSamples()?.spray) return;
    if (this.wetGround > 0 && this.ctx && this.initialized && !this.wetHissGain) {
      const w = this.weatherNodes();
      if (!w || !this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      this.wetHissBp = this.ctx.createBiquadFilter();
      this.wetHissBp.type = 'bandpass';
      this.wetHissBp.frequency.value = 2400;
      this.wetHissBp.Q.value = 0.6;
      this.wetHissGain = this.ctx.createGain();
      this.wetHissGain.gain.value = 0;
      src.connect(this.wetHissBp);
      this.wetHissBp.connect(this.wetHissGain);
      this.wetHissGain.connect(w.bus);
      src.start();
      w.srcs.push(src);
    }
  }

  /** Fade every weather sound out and free it (standard conditions, leaving a run, the menu). */
  public weatherOff(): void {
    this.rainLevel = 0;
    this.windLevel = 0;
    this.wetGround = 0;
    const w = this.weather;
    if (!w || !this.ctx) return;
    const now = this.ctx.currentTime;
    w.bus.gain.cancelScheduledValues(now);
    w.bus.gain.setTargetAtTime(0, now, 0.12);
    for (const src of w.srcs) {
      try {
        src.stop(now + 1);
      } catch {
        // already stopped
      }
    }
    if (w.srcs.length) w.srcs[0].addEventListener('ended', () => w.bus.disconnect());
    this.weather = null;
    this.rain = null;
    this.gust = null;
    this.wetHissGain = null;
    this.wetHissBp = null;
    this.wxSmp = null;
    this.lastRain = null;
  }

  /** Test and debug view of the weather levels. */
  public get weatherState(): { built: boolean; rain: number; wind: number; wet: number } {
    return { built: !!this.weather, rain: this.rainLevel, wind: this.windLevel, wet: this.wetGround };
  }

  private weatherNodes(): { bus: GainNode; srcs: AudioScheduledSourceNode[] } | null {
    if (this.weather) return this.weather;
    if (!this.ctx || !this.comp) return null;
    const bus = this.ctx.createGain();
    bus.gain.value = typeof document !== 'undefined' && document.hidden ? 0 : 1;
    bus.connect(this.comp);
    this.weather = { bus, srcs: [] };
    return this.weather;
  }

  /** A hidden tab gets no frames, so nothing would update the weather: silence it until it is back. */
  private applyWeatherGate(): void {
    const w = this.weather;
    if (!w || !this.ctx) return;
    w.bus.gain.setTargetAtTime(document.hidden ? 0 : 1, this.ctx.currentTime, 0.1);
  }

  private buildRain(bus: GainNode): NonNullable<SoundEngine['rain']> | null {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer) return null;
    // Hiss: white noise, band-limited above the tyres.
    const white = ctx.createBufferSource();
    white.buffer = this.noiseBuffer;
    white.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    hp.Q.value = 0.5;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 9000;
    lp.Q.value = 0.5;
    const hiss = ctx.createGain();
    hiss.gain.value = 0;
    white.connect(hp);
    hp.connect(lp);
    lp.connect(hiss);
    hiss.connect(bus);
    // Patter: a generated 3.1 s loop of random drops (short decaying noise bursts), band-passed.
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 3.1);
    const drops = ctx.createBuffer(2, len, sr);
    let seed = 0x2b9a7;
    const rnd = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let ch = 0; ch < 2; ch++) {
      const d = drops.getChannelData(ch);
      const count = Math.floor(3.1 * 90);
      for (let n = 0; n < count; n++) {
        const at = Math.floor(rnd() * (len - sr * 0.03));
        const amp = 0.15 + rnd() * rnd() * 0.85;
        const tau = sr * (0.0015 + rnd() * 0.006);
        for (let i = 0; i < sr * 0.025; i++) d[at + i] += (rnd() * 2 - 1) * amp * Math.exp(-i / tau);
      }
    }
    const pat = ctx.createBufferSource();
    pat.buffer = drops;
    pat.loop = true;
    const patBp = ctx.createBiquadFilter();
    patBp.type = 'bandpass';
    patBp.frequency.value = 2600;
    patBp.Q.value = 0.7;
    const patter = ctx.createGain();
    patter.gain.value = 0;
    pat.connect(patBp);
    patBp.connect(patter);
    patter.connect(bus);
    white.start();
    pat.start();
    this.weather!.srcs.push(white, pat);
    this.rain = { hiss, patter, hp, lp, patBp };
    return this.rain;
  }

  private buildGust(bus: GainNode): NonNullable<SoundEngine['gust']> | null {
    const ctx = this.ctx;
    if (!ctx || !this.pinkBuffer || !this.noiseBuffer) return null;
    const pink = ctx.createBufferSource();
    pink.buffer = this.pinkBuffer;
    pink.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 300;
    lp.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    pink.connect(lp);
    lp.connect(gain);
    gain.connect(bus);
    const white = ctx.createBufferSource();
    white.buffer = this.noiseBuffer;
    white.loop = true;
    const whistleBp = ctx.createBiquadFilter();
    whistleBp.type = 'bandpass';
    whistleBp.frequency.value = 1200;
    whistleBp.Q.value = 7;
    const whistle = ctx.createGain();
    whistle.gain.value = 0;
    white.connect(whistleBp);
    whistleBp.connect(whistle);
    whistle.connect(bus);
    // Start the two noises at different points so they never line up.
    pink.start(0, 0.7);
    white.start(0, 1.3);
    this.weather!.srcs.push(pink, white);
    this.gust = { gain, lp, whistle, whistleBp };
    return this.gust;
  }

  public updateContinuous(state: BikePhysicsState, pedaling: boolean): void {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const spd = Number.isFinite(state.speed) ? Math.abs(state.speed) : 0;
    const normSpd = Math.min(1, spd / 24);
    const alive = !state.crashed;
    const rolling = state.grounded && alive && spd > 0.4;
    const slide = state.grounded && alive ? Math.max(state.skidding ? 1 : 0, clamp01(state.sliding ?? 0)) : 0;

    // Shared drive values for both versions of the riding sounds
    const airFactor = state.grounded ? 1 : 1.45;
    const windVol = Math.pow(Math.max(0, normSpd - 0.08), 1.5) * 0.3 * airFactor;
    const brake = clamp01(state.brakeInput);
    const braking = rolling && brake > 0.05 && spd > 1 ? brake * Math.min(1, spd / 9) * (1 - 0.6 * slide) : 0;
    const coasting = !pedaling && spd > 1.4 && alive;
    const cad = clamp01(state.pedalCadence);
    const dt = Math.min(0.1, Math.max(0, now - this.lastTick));
    this.lastTick = now;

    if (this.smp) {
      this.updateSampleLayers(state, now, dt, { spd, normSpd, rolling, slide, alive, windVol, braking, coasting, pedaling, cad });
    } else {
      this.updateSynthLayers(state, now, { spd, normSpd, rolling, slide, alive, windVol, braking, coasting, pedaling, cad });
    }

    // Wet tyres: a spray on wet ground, rising in pitch and level with speed; silent in the air
    const spray = this.wxSmp?.spray;
    if (spray) {
      spray.gain.gain.setTargetAtTime(rolling && this.wetGround > 0 ? MIX.spray * this.wetGround * Math.pow(normSpd, 0.8) : 0, now, 0.06);
      spray.src.playbackRate.setTargetAtTime(0.8 + 0.45 * normSpd, now, 0.08);
      this.wetHissGain?.gain.setTargetAtTime(0, now, 0.06);
    } else if (this.wetHissGain && this.wetHissBp) {
      const hiss = rolling && this.wetGround > 0 ? 0.1 * this.wetGround * Math.pow(normSpd, 0.8) : 0;
      this.wetHissBp.frequency.setTargetAtTime(1800 + 2600 * normSpd, now, 0.08);
      this.wetHissGain.gain.setTargetAtTime(hiss, now, 0.06);
    }

    // Take-off whoosh once per flight, after the wheels have clearly left the ground
    if (state.grounded || !alive) {
      this.airWhooshed = false;
    } else if (!this.airWhooshed && (state.airTime ?? 0) > 0.1) {
      this.airWhooshed = true;
      if (spd > 3.5 && now - this.lastWhoosh > 0.5) this.playTakeoff(0.35 + normSpd * 0.65);
    }
  }

  /** The recorded riding loops: tyres by surface, freehub, chain, brakes, skids and wind. */
  private updateSampleLayers(state: BikePhysicsState, now: number, dt: number, d: RideDrive): void {
    const S = this.smp!;
    const { spd, normSpd, rolling, slide, alive } = d;
    // Tyres: one loop per surface, crossfaded; pitch and level follow speed (the takes were
    // recorded at about 6 m/s, playback rate 1).
    const key: TyreKey = this.snowy && (state.surface === 'dirt' || state.surface === 'grass') ? 'snow' : state.surface;
    const rate = Math.max(0.6, Math.min(1.5, 0.55 + 0.45 * Math.pow(spd / 6, 0.6)));
    const roll = Math.min(1.2, Math.pow(spd / 12, 0.8));
    for (const [k, v] of Object.entries(S.tyres) as Array<[TyreKey, LoopVoice]>) {
      v.gain.gain.setTargetAtTime(rolling && k === (S.tyres[key] ? key : 'dirt') ? MIX.tyre[k] * roll : 0, now, 0.06);
      v.src.playbackRate.setTargetAtTime(rate, now, 0.08);
    }

    // Freehub: real pawl clicks laid out as trains at fixed rates. About 36 clicks per wheel turn
    // (2.2 m); the two trains either side of that rate are crossfaded, each rate-shifted onto it.
    const hubs = S.hubs;
    const want = Math.max(4, spd * 16.4);
    let lo = 0;
    while (lo < hubs.length - 2 && (hubs[lo + 1].seg.rate ?? 0) <= want) lo++;
    const rLo = hubs[lo]?.seg.rate ?? 1;
    const rHi = hubs[lo + 1]?.seg.rate ?? rLo;
    const f = rHi > rLo ? Math.max(0, Math.min(1, Math.log(want / rLo) / Math.log(rHi / rLo))) : 0;
    const hubLevel = d.coasting ? MIX.hub * Math.min(1, 0.35 + spd / 14) : 0;
    hubs.forEach((v, i) => {
      const r = v.seg.rate ?? 1;
      const g = i === lo ? Math.cos((f * Math.PI) / 2) : i === lo + 1 ? Math.sin((f * Math.PI) / 2) : 0;
      v.gain.gain.setTargetAtTime(hubLevel * g, now, 0.03);
      if (g > 0) v.src.playbackRate.setTargetAtTime(Math.max(0.5, Math.min(1.7, want / r)), now, 0.03);
    });

    // Chain with cadence
    if (S.chain) {
      S.chain.gain.gain.setTargetAtTime(d.pedaling && alive ? MIX.chain * (0.5 + 0.5 * d.cad) : 0, now, 0.06);
      S.chain.src.playbackRate.setTargetAtTime(0.75 + 0.5 * d.cad, now, 0.1);
    }

    // Brake drag, and a skid per surface family
    if (S.brake) {
      S.brake.gain.gain.setTargetAtTime(MIX.brake * d.braking, now, 0.05);
      S.brake.src.playbackRate.setTargetAtTime(0.85 + 0.3 * normSpd, now, 0.08);
    }
    const s = state.surface;
    const fam: SkidKey = s === 'mud' || (this.wetGround > 0.5 && !this.snowy && (s === 'dirt' || s === 'grass')) ? 'wet' : this.snowy && (s === 'dirt' || s === 'grass') ? 'snow' : s === 'dirt' || s === 'grass' ? 'loose' : 'hard';
    const skidLevel = slide > 0.05 ? MIX.skid * slide * Math.min(1, spd / 8) : 0;
    for (const [k, v] of Object.entries(S.skids) as Array<[SkidKey, LoopVoice]>) {
      v.gain.gain.setTargetAtTime(k === fam ? skidLevel : 0, now, 0.04);
      v.src.playbackRate.setTargetAtTime(0.85 + 0.35 * normSpd, now, 0.08);
    }

    // Wind in the ears: opens up with speed
    if (S.wind) {
      S.wind.gain.gain.setTargetAtTime(alive ? d.windVol * (MIX.wind / 0.3) : 0, now, 0.08);
      S.wind.src.playbackRate.setTargetAtTime(0.85 + 0.3 * normSpd, now, 0.1);
      S.windLp.frequency.setTargetAtTime(500 + 4500 * normSpd, now, 0.1);
    } else {
      this.windFilter?.frequency.setTargetAtTime(300 + normSpd * 900, now, 0.08);
      this.windGain?.gain.setTargetAtTime(alive ? d.windVol : 0, now, 0.08);
    }

    // Rocky ground shakes the chain against the stays now and then.
    if (rolling && spd > 3 && s === 'rock' && now - this.lastRattle > 0.18 && Math.random() < dt * (0.3 + spd * 0.09)) {
      this.lastRattle = now;
      this.playSeg(S.sprite, 'chain_slap', MIX.slap * (0.25 + Math.random() * 0.35) * Math.min(1, spd / 10), 0.9 + Math.random() * 0.25);
    }
  }

  /** The synthesized riding sounds (until the bike set has decoded, or if it cannot). */
  private updateSynthLayers(state: BikePhysicsState, now: number, d: RideDrive): void {
    const { spd, normSpd, rolling, slide, alive } = d;
    const prof = SURFACES[state.surface] ?? SURFACES.dirt;
    // Tyre roll: band, grit and rumble levels plus an amplitude texture per surface
    if (state.surface !== this.lastSurface) {
      this.lastSurface = state.surface;
      if (this.surfLfo) this.surfLfo.type = prof.modShape;
      this.tireFilter?.Q.setTargetAtTime(prof.q, now, 0.05);
      this.skidFilter?.frequency.setTargetAtTime(prof.skid, now, 0.05);
    }
    if (rolling) {
      const roll = Math.pow(normSpd, 0.7);
      this.tireFilter?.frequency.setTargetAtTime(prof.freq + normSpd * prof.sweep, now, 0.06);
      this.tireGain?.gain.setTargetAtTime(prof.gain * roll, now, 0.05);
      this.gritGain?.gain.setTargetAtTime(prof.grit * normSpd + 0.04 * slide, now, 0.05);
      this.rumbleGain?.gain.setTargetAtTime(prof.rumble * roll, now, 0.05);
      this.surfLfo?.frequency.setTargetAtTime(Math.max(0.5, Math.min(46, prof.modBase + spd * prof.modPerSpeed)), now, 0.05);
      this.surfDepth?.gain.setTargetAtTime(prof.modDepth, now, 0.08);
      this.surfSquelch?.gain.setTargetAtTime(prof.squelch, now, 0.08);
    } else {
      this.tireGain?.gain.setTargetAtTime(0, now, 0.05);
      this.gritGain?.gain.setTargetAtTime(0, now, 0.05);
      this.rumbleGain?.gain.setTargetAtTime(0, now, 0.05);
      this.surfSquelch?.gain.setTargetAtTime(0, now, 0.08);
    }

    // Wind rush: grows faster than linearly with speed, louder in the air
    this.windFilter?.frequency.setTargetAtTime(300 + normSpd * 900, now, 0.08);
    this.windGain?.gain.setTargetAtTime(alive ? d.windVol : 0, now, 0.08);

    // Freehub clicks when coasting: about 36 engagements per wheel turn (2.2 m)
    if (d.coasting) {
      this.hubOsc?.frequency.setTargetAtTime(Math.max(10, Math.min(400, spd * 16.4)), now, 0.04);
      this.hubGain?.gain.setTargetAtTime(0.05 * Math.min(1, 0.35 + spd / 14), now, 0.05);
    } else {
      this.hubGain?.gain.setTargetAtTime(0, now, 0.04);
    }

    // Chain whirr and pedal-stroke pulse
    if (d.pedaling && alive) {
      this.chainOsc?.frequency.setTargetAtTime(22 + d.cad * 30, now, 0.08);
      this.chainLfo?.frequency.setTargetAtTime(1.8 + d.cad * 1.6, now, 0.1);
      this.chainGain?.gain.setTargetAtTime(0.022 * (0.5 + 0.5 * d.cad), now, 0.06);
    } else {
      this.chainGain?.gain.setTargetAtTime(0, now, 0.05);
    }

    // Skid / drift, and brake pads when slowing without a skid
    this.skidGain?.gain.setTargetAtTime(slide > 0.05 ? 0.15 * slide * Math.min(1, spd / 8) : 0, now, 0.04);
    this.brakeGain?.gain.setTargetAtTime(0.07 * d.braking, now, 0.05);
  }

  // ======================================================================
  // Event helpers
  // ======================================================================

  private ready(): boolean {
    return this.initialized && !!this.ctx && !!this.fxBus && this.voices < MAX_EVENT_VOICES;
  }

  /**
   * Play one variation of a recorded one-shot (never the same one twice running). False when the
   * segment is not available, so the caller can fall back to the synth.
   */
  private playSeg(spr: SfxSprite | null | undefined, name: string, gain: number, rate = 1, delay = 0, dest?: AudioNode | null): boolean {
    const ctx = this.ctx;
    const vars = spr?.segs[name];
    if (!ctx || !spr || !vars || vars.length === 0) return false;
    const out = dest ?? this.fxBus;
    if (!out || this.voices >= MAX_EVENT_VOICES || !(gain > 0)) return true;
    let i = Math.floor(Math.random() * vars.length);
    if (vars.length > 1 && i === this.lastVariation[name]) i = (i + 1 + Math.floor(Math.random() * (vars.length - 1))) % vars.length;
    this.lastVariation[name] = i;
    const seg = vars[i];
    const src = ctx.createBufferSource();
    src.buffer = spr.buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    g.connect(out);
    this.track(src);
    src.start(ctx.currentTime + delay, segStart(seg), segDur(seg));
    return true;
  }

  private track(node: AudioScheduledSourceNode): void {
    this.voices++;
    node.onended = () => {
      this.voices = Math.max(0, this.voices - 1);
    };
  }

  private tone(o: ToneOpts): void {
    const ctx = this.ctx;
    const dest = o.dest ?? this.fxBus;
    if (!ctx || !dest || this.voices >= MAX_EVENT_VOICES || !(o.peak > 0)) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const attack = Math.min(o.attack ?? 0.004, o.dur * 0.5);
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.f), o.t);
    if (o.f2 !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), o.t + (o.glide ?? o.dur));
    g.gain.setValueAtTime(SILENT, o.t);
    g.gain.linearRampToValueAtTime(o.peak, o.t + attack);
    g.gain.exponentialRampToValueAtTime(SILENT, o.t + o.dur);
    osc.connect(g);
    g.connect(dest);
    this.track(osc);
    osc.start(o.t);
    osc.stop(o.t + o.dur + 0.02);
  }

  private noise(o: NoiseOpts): void {
    const ctx = this.ctx;
    const dest = o.dest ?? this.fxBus;
    const buffer = o.pink ? this.pinkBuffer : this.noiseBuffer;
    if (!ctx || !dest || !buffer || this.voices >= MAX_EVENT_VOICES || !(o.peak > 0)) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = o.filter ?? 'bandpass';
    flt.frequency.setValueAtTime(Math.max(30, o.f), o.t);
    if (o.f2 !== undefined) flt.frequency.exponentialRampToValueAtTime(Math.max(30, o.f2), o.t + o.dur);
    flt.Q.value = o.q ?? 0.8;
    const g = ctx.createGain();
    const attack = Math.min(o.attack ?? 0.003, o.dur * 0.5);
    g.gain.setValueAtTime(SILENT, o.t);
    g.gain.linearRampToValueAtTime(o.peak, o.t + attack);
    g.gain.exponentialRampToValueAtTime(SILENT, o.t + o.dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    this.track(src);
    src.start(o.t, Math.random() * (buffer.duration - 0.1));
    src.stop(o.t + o.dur + 0.02);
  }

  /** One strike of a small steel bell: inharmonic partials, the high ones dying first, plus the clapper tick. */
  private bellStrike(t: number, level: number, base: number, dest: AudioNode | null, lite = false): void {
    const d = dest ?? undefined;
    const partials: Array<[number, number, number, OscillatorType]> = [
      [1, 1, 0.42, 'triangle'],
      [1.504, 0.8, 0.34, 'triangle'],
      [2.02, 0.42, 0.24, 'sine'],
      [2.71, 0.34, 0.17, 'sine'],
      [3.56, 0.2, 0.11, 'sine'],
      [4.18, 0.12, 0.08, 'sine'],
    ];
    const count = lite ? 4 : partials.length;
    for (let i = 0; i < count; i++) {
      const [ratio, amp, decay, type] = partials[i];
      this.tone({ t, dur: decay, f: base * ratio, f2: base * ratio * 0.994, peak: level * amp * 0.34, attack: 0.002, type, dest: d });
    }
    this.noise({ t, dur: 0.018, peak: level * 0.22, f: 3200, q: 1.2, attack: 0.001, dest: d });
  }

  // ======================================================================
  // Events
  // ======================================================================

  public playHop(): void {
    if (!this.ready() || !this.ctx) return;
    // Recorded: the tyres unloading (a soft rush) and the chain lifting off the stays.
    if (this.smp && this.playSeg(this.smp.sprite, 'takeoff', MIX.takeoff * 0.35, 1.15 + Math.random() * 0.1)) {
      this.playSeg(this.smp.sprite, 'chain_slap', MIX.slap * 0.35, 1.05 + Math.random() * 0.1, 0.02);
      return;
    }
    const t = this.ctx.currentTime;
    this.tone({ t, dur: 0.13, f: 110, f2: 260, glide: 0.11, peak: 0.16, type: 'triangle' });
    this.noise({ t, dur: 0.09, peak: 0.06, f: 500, f2: 1400, q: 1 }); // tyres unloading
  }

  /** Rush of air as the bike leaves a lip. Fired automatically by `updateContinuous`; can also be called directly. */
  public playTakeoff(intensity = 0.6): void {
    if (!this.ready() || !this.ctx) return;
    const c = clamp01(intensity);
    if (c <= 0) return;
    const t = this.ctx.currentTime;
    this.lastWhoosh = t;
    if (this.smp && this.playSeg(this.smp.sprite, 'takeoff', MIX.takeoff * c, 0.92 + 0.1 * c + Math.random() * 0.08)) return;
    this.noise({ t, dur: 0.42, peak: 0.34 * c, attack: 0.14, f: 380, f2: 1500 + 700 * c, q: 1.1, pink: true });
  }

  public playLanding(intensity: number, surface: SurfaceType): void {
    if (!this.ready() || !this.ctx) return;
    const t = this.ctx.currentTime;
    const c = Math.max(0.15, clamp01(intensity));
    const prof = SURFACES[surface] ?? SURFACES.dirt;
    if (c > 0.5) this.duck(0.25 * c, 0.15);
    if (this.smp && this.landingSample(c, surface)) return;

    // Suspension / tyre thump: deeper and longer the harder the hit
    this.tone({ t, dur: 0.15 + 0.09 * c, f: prof.thump, f2: 36, glide: 0.15, peak: 0.27 * c });

    switch (surface) {
      case 'mud':
        // Splat: a wet band sliding downwards, then a bubble
        this.noise({ t, dur: 0.3, peak: 0.17 * c, f: 700, f2: 170, q: 1.6, attack: 0.012 });
        this.tone({ t: t + 0.07, dur: 0.11, f: 310, f2: 120, peak: 0.05 * c, attack: 0.015 });
        break;
      case 'grass':
        // Muffled, no click at all
        this.noise({ t, dur: 0.18, peak: 0.1 * c, filter: 'lowpass', f: 520, q: 0.5, attack: 0.01, pink: true });
        break;
      case 'rock':
        // Hard click and scattering grit
        this.noise({ t, dur: 0.045, peak: 0.13 * c, f: 2400, q: 2 });
        this.noise({ t: t + 0.01, dur: 0.16, peak: 0.05 * c, filter: 'highpass', f: 3200, q: 0.5 });
        break;
      case 'wood':
        // Hollow plank knock, front wheel then rear
        for (let i = 0; i < 2; i++) {
          const tt = t + i * 0.075;
          const k = (i === 0 ? 1 : 0.55) * c;
          this.tone({ t: tt, dur: 0.17, f: 196, f2: 186, peak: 0.13 * k, type: 'triangle' });
          this.tone({ t: tt, dur: 0.1, f: 421, peak: 0.06 * k });
          this.noise({ t: tt, dur: 0.05, peak: 0.08 * k, f: 900, q: 3 });
        }
        break;
      case 'metal':
        // Dull clang
        this.tone({ t, dur: 0.32, f: 520, peak: 0.05 * c, type: 'triangle' });
        this.tone({ t, dur: 0.24, f: 770, peak: 0.035 * c });
        this.tone({ t, dur: 0.15, f: 1404, peak: 0.02 * c });
        this.noise({ t, dur: 0.04, peak: 0.08 * c, f: 2800, q: 1.5 });
        break;
      case 'concrete':
        // Tight slap
        this.noise({ t, dur: 0.06, peak: 0.13 * c, f: 1500, q: 1 });
        break;
      default:
        // Dirt: soft thud with a little kicked-up gravel
        this.noise({ t, dur: 0.13, peak: 0.11 * c, filter: 'lowpass', f: 900, q: 0.5 });
        this.noise({ t: t + 0.015, dur: 0.07, peak: 0.03 * c, filter: 'highpass', f: 3000, q: 0.5 });
    }

    // Fork damper hiss on the bigger hits
    if (c > 0.45) this.noise({ t: t + 0.02, dur: 0.16, peak: 0.05 * c, f: 1900, f2: 900, q: 1.2, attack: 0.02 });
  }

  /**
   * A recorded landing: the take by surface (dirt and grass by how hard), a small random pitch and
   * level so no two sound alike, plus chain slap and the fork bottoming out on the big ones.
   */
  private landingSample(c: number, surface: SurfaceType): boolean {
    const spr = this.smp?.sprite;
    if (!spr) return false;
    const soft = surface === 'dirt' || surface === 'grass';
    let name: string;
    if (this.snowy && soft) name = 'land_snow';
    else if (surface === 'mud') name = 'land_mud';
    else if (surface === 'wood') name = 'land_wood';
    else if (surface === 'rock' || surface === 'metal' || surface === 'concrete') name = c > 0.75 && Math.random() < 0.5 ? 'land_hard' : 'land_rock';
    else name = c + (Math.random() - 0.5) * 0.2 > 0.5 ? 'land_hard' : 'land_soft';
    const level = MIX.land * (0.3 + 0.7 * c) * (0.88 + Math.random() * 0.24) * (surface === 'grass' ? 0.8 : 1);
    const rate = (0.94 + Math.random() * 0.12) * (1.05 - 0.1 * c);
    if (!this.playSeg(spr, name, level, rate)) return false;
    if (c > 0.55) this.playSeg(spr, 'chain_slap', MIX.slap * (c - 0.3), 0.95 + Math.random() * 0.1, 0.02 + Math.random() * 0.02);
    if (c > 0.82) this.playSeg(spr, 'susp_clunk', MIX.clunk * c, 0.95 + Math.random() * 0.1, 0.01);
    return true;
  }

  public playPumpBoost(): void {
    if (!this.ready() || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone({ t, dur: 0.17, f: 220, f2: 440, glide: 0.14, peak: 0.1, attack: 0.01 });
    this.noise({ t, dur: 0.22, peak: 0.16, attack: 0.07, f: 420, f2: 1300, q: 1.2, pink: true });
  }

  /** Short bright stinger for a landed trick. */
  public playTrick(): void {
    if (!this.ready() || !this.ctx) return;
    const t = this.ctx.currentTime;
    const k = this.keyRatio(STINGER_A);
    // E5 A5 C#6 (C6 in a minor key; A6 when the key's third is uncertain)
    const notes = [659.25 * k, 880 * k, (this.noThirds ? 1760 : this.musicMinor ? 1046.5 : 1108.73) * k];
    notes.forEach((f, i) => {
      const tt = t + i * 0.042;
      this.tone({ t: tt, dur: 0.18 + i * 0.05, f, peak: 0.085, type: 'triangle' });
      this.tone({ t: tt, dur: 0.1, f: f * 2, peak: 0.02 });
    });
    this.noise({ t, dur: 0.12, peak: 0.02, filter: 'highpass', f: 6000, q: 0.5, attack: 0.02 });
  }

  /** Checkpoint split. `ahead === false` plays the falling version for a slower split. */
  public playCheckpoint(ahead?: boolean): void {
    if (!this.ready() || !this.ctx) return;
    const t = this.ctx.currentTime;
    const k = this.keyRatio(STINGER_A);
    const notes = (ahead === false ? [880, 659.25] : [659.25, 880, 1318.51]).map((f) => f * k);
    this.duck(0.2, 0.3);
    notes.forEach((f, i) => {
      const tt = t + i * 0.07;
      const last = i === notes.length - 1;
      this.tone({ t: tt, dur: last ? 0.42 : 0.2, f, peak: 0.11 });
      this.tone({ t: tt, dur: last ? 0.2 : 0.1, f: f * 2.76, peak: 0.018 }); // glassy bell partial
    });
  }

  /** A collected cowbell: a hand-rung bell with a clapper bounce. */
  public playCargoTag(): void {
    this.playCowbell(1);
  }

  public playCowbell(intensity = 1): void {
    if (!this.ready() || !this.ctx) return;
    const c = Math.max(0.2, clamp01(intensity));
    const t = this.ctx.currentTime;
    const base = 610 * (0.97 + Math.random() * 0.06);
    this.bellStrike(t, 0.5 * c, base, this.fxBus);
    this.bellStrike(t + 0.115, 0.3 * c, base * 1.004, this.fxBus, true);
  }

  /** Task / challenge complete: a rising four-note chime. */
  public playChallengeComplete(): void {
    if (!this.ready() || !this.ctx) return;
    const t = this.ctx.currentTime;
    const k = this.keyRatio(STINGER_C);
    const notes = (this.noThirds ? [523.25, 783.99, 1046.5, 1567.98] : [523.25, this.musicMinor ? 622.25 : 659.25, 783.99, 1046.5]).map((f) => f * k);
    this.duck(0.25, 0.5);
    notes.forEach((f, i) => {
      const tt = t + i * 0.075;
      const last = i === notes.length - 1;
      this.tone({ t: tt, dur: last ? 0.55 : 0.28, f, peak: 0.1, type: 'triangle' });
      this.tone({ t: tt, dur: last ? 0.3 : 0.15, f: f * 2, peak: 0.022 });
    });
  }

  /** Finish-line fanfare: three pickup notes into a held major chord. */
  public playFinish(): void {
    if (!this.ready() || !this.ctx || !this.fxBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // The music resolves to a major tonic at the finish, so the fanfare stays major in every key.
    const k = this.keyRatio(STINGER_C);
    this.duck(0.35, 1.2);
    // Brass colour: saw + triangle through a shared low-pass
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1500, t);
    lp.frequency.linearRampToValueAtTime(2600, t + 0.45);
    lp.Q.value = 0.6;
    lp.connect(this.fxBus);
    const brass = (tt: number, dur: number, f0: number, peak: number): void => {
      const f = f0 * k;
      this.tone({ t: tt, dur, f, peak: peak * 0.55, type: 'sawtooth', attack: 0.018, dest: lp });
      this.tone({ t: tt, dur, f: f * 1.003, peak, type: 'triangle', attack: 0.018, dest: lp });
    };
    brass(t, 0.14, 392.0, 0.075); // G4
    brass(t + 0.13, 0.14, 523.25, 0.075); // C5
    brass(t + 0.26, 0.14, 659.25, 0.075); // E5
    const hold = t + 0.39;
    brass(hold, 1.1, 523.25, 0.05);
    brass(hold, 1.1, 659.25, 0.045);
    brass(hold, 1.1, 783.99, 0.05);
    brass(hold, 1.2, 1046.5, 0.04);
    this.tone({ t: hold, dur: 0.5, f: 130.81 * k, peak: 0.07, attack: 0.02 }); // floor under the chord
  }

  /**
   * A small trailside crowd: a swell of voices, a few whoops, scattered claps and a cowbell rattle.
   * `intensity` 0..1 scales loudness, length and how many people join in.
   */
  public playCheer(intensity: number): void {
    if (!this.ready() || !this.ctx || !this.fxBus) return;
    const c = Math.max(0.15, clamp01(intensity));
    const t = this.ctx.currentTime;
    const len = 0.9 + 1.5 * c;
    this.duck(0.25 * c, len * 0.6);

    // Crowd body: two vowel-ish bands swelling and fading
    this.noise({ t, dur: len, peak: 0.38 * c, attack: 0.22, f: 780, f2: 1050, q: 1.3, pink: true });
    this.noise({ t: t + 0.05, dur: len * 0.9, peak: 0.3 * c, attack: 0.28, f: 1500, f2: 1900, q: 1.6, pink: true });

    // Whoops: narrow noise bands gliding upwards
    const whoops = 2 + Math.round(c * 4);
    for (let i = 0; i < whoops; i++) {
      const tt = t + 0.05 + Math.random() * len * 0.55;
      const f = 620 + Math.random() * 500;
      const dest = this.panned(this.fxBus, 0.7) ?? this.fxBus;
      this.noise({ t: tt, dur: 0.3 + Math.random() * 0.25, peak: 0.27 * c, attack: 0.07, f, f2: f * (1.5 + Math.random() * 0.5), q: 11, dest });
    }

    // Claps: two long-lived noise voices, each gated by a train of short pulses
    const claps = Math.round(4 + c * 9);
    for (let v = 0; v < 2; v++) {
      const times: number[] = [];
      for (let i = 0; i < claps; i++) times.push(t + 0.08 + Math.random() * len * 0.8);
      times.sort((a, b) => a - b);
      this.pulseTrain(this.noiseBuffer, v === 0 ? 1500 : 2300, 1.3, times, 0.1 * c, 0.006, this.fxBus);
    }

    // Somebody shaking a cowbell: four partials re-struck on one set of oscillators
    const rings = 3 + Math.round(c * 5);
    const base = 560 + Math.random() * 120;
    const bellDest = this.panned(this.fxBus, 0.6) ?? this.fxBus;
    const strikes: number[] = [];
    let bt = t + 0.12;
    for (let i = 0; i < rings; i++) {
      strikes.push(bt);
      bt += 0.11 + Math.random() * 0.07;
    }
    const partials: Array<[number, number, number]> = [
      [1, 1, 0.07],
      [1.504, 0.8, 0.06],
      [2.02, 0.42, 0.04],
      [2.71, 0.34, 0.03],
    ];
    for (const [ratio, amp, tau] of partials) {
      this.pulseTrain(null, base * ratio, 0, strikes, 0.09 * c * amp, tau, bellDest);
    }
  }

  /**
   * One source (band-passed noise, or a triangle oscillator when `buffer` is null) gated by a
   * series of percussive pulses at `times` (ascending). Costs one voice however many pulses.
   */
  private pulseTrain(buffer: AudioBuffer | null, freq: number, q: number, times: number[], peak: number, tau: number, dest: AudioNode | null): void {
    const ctx = this.ctx;
    if (!ctx || !dest || times.length === 0 || this.voices >= MAX_EVENT_VOICES || !(peak > 0)) return;
    const g = ctx.createGain();
    g.gain.value = 0;
    for (const tt of times) {
      g.gain.setTargetAtTime(peak * (0.6 + Math.random() * 0.4), tt, 0.0012);
      g.gain.setTargetAtTime(0, tt + 0.005, tau);
    }
    const end = times[times.length - 1] + 0.005 + tau * 7;
    let src: AudioScheduledSourceNode;
    if (buffer) {
      const n = ctx.createBufferSource();
      n.buffer = buffer;
      n.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = freq;
      flt.Q.value = q;
      n.connect(flt);
      flt.connect(g);
      src = n;
    } else {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq;
      o.connect(g);
      src = o;
    }
    g.connect(dest);
    this.track(src);
    src.start(times[0] - 0.01 > ctx.currentTime ? times[0] - 0.01 : ctx.currentTime);
    src.stop(end);
  }

  public playCrash(): void {
    if (!this.ready() || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.duck(0.45, 0.6);
    if (this.smp && this.playSeg(this.smp.sprite, 'crash', MIX.crash * (0.9 + Math.random() * 0.2), 0.95 + Math.random() * 0.1)) return;
    // Body hitting the ground
    this.tone({ t, dur: 0.34, f: 125, f2: 32, peak: 0.3 });
    this.noise({ t, dur: 0.3, peak: 0.24, filter: 'lowpass', f: 650, q: 0.5 });
    // Bike clattering: a few bright ticks and a frame ping
    for (let i = 0; i < 5; i++) {
      const tt = t + 0.05 + Math.random() * 0.42;
      this.noise({ t: tt, dur: 0.035, peak: 0.07 * (1 - i * 0.1), f: 1500 + Math.random() * 2500, q: 5 });
    }
    this.tone({ t: t + 0.06, dur: 0.2, f: 1180, peak: 0.022 });
    this.tone({ t: t + 0.06, dur: 0.14, f: 1845, peak: 0.014 });
    // Sliding to a stop
    this.noise({ t: t + 0.1, dur: 0.55, peak: 0.06, attack: 0.05, f: 900, f2: 400, q: 0.8 });
  }
}
