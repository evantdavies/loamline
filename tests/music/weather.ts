/**
 * Offline renders of the weather sound (SoundEngine.setRain / setWind / setWetGround) through the
 * real SoundEngine chain, driven like the game: an OfflineAudioContext is suspended every frame,
 * the engine's own methods are called at that audio time, then rendering resumes. Wind levels come
 * from a real WindField sampled at the rider, twice a second, as src/effects/Weather.ts does.
 * Driven by weather.mjs.
 */
import { SoundEngine } from '../../src/audio/SoundEngine';
import { MusicEngine } from '../../src/audio/MusicEngine';
import { THEME_STYLES, hashString } from '../../src/audio/MusicScore';
import { WindField, conditionOf } from '../../src/world/Conditions';
import type { BikePhysicsState } from '../../src/types';

const SR = 44100;
const FPS = 20;
const db = (x: number): number => Math.round(20 * Math.log10(Math.max(1e-9, x)) * 10) / 10;

interface Opts {
  seconds: number;
  wet: number; // 0..1 ground wetness (tyre hiss)
  rain: number; // 0..1 rain level while live
  windCode: string | null; // condition code for the wind field, null = no wind
  night?: boolean;
  trees?: boolean;
  snow?: boolean;
  music?: boolean;
  effects?: boolean;
  /** Ride the bike (speed script, jumps, crash): tyres and hiss. */
  ride?: boolean;
  pauseAt?: number;
  pauseFor?: number;
  offAt?: number;
  standard?: boolean;
}

function rideAt(t: number): { speed: number; grounded: boolean; airTime: number; crashed: boolean } {
  let speed = t < 2 ? 0 : t < 18 ? ((t - 2) / 16) * 16 : t < 38 ? 16 : t < 41 ? 0 : 12;
  const air = t >= 22 && t < 23.4 ? t - 22 : t >= 30 && t < 30.8 ? t - 30 : -1;
  if (t >= 38 && t < 41) speed = 0;
  return { speed, grounded: air < 0, airTime: Math.max(0, air), crashed: t >= 38 && t < 41 };
}

function stateFor(t: number): BikePhysicsState {
  const r = rideAt(t);
  return {
    speed: r.speed,
    grounded: r.grounded,
    airTime: r.airTime,
    crashed: r.crashed,
    surface: 'dirt',
    sliding: 0,
    skidding: false,
    brakeInput: 0,
    pedalCadence: 0,
  } as unknown as BikePhysicsState;
}

/** Seeded Math.random, so two renders that differ in one setting differ only by that sound. */
function seedRandom(seed: number): () => void {
  const orig = Math.random;
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => (Math.random = orig);
}

async function render(o: Opts): Promise<Record<string, unknown>> {
  const out = await renderRaw(o);
  return out.summary;
}

/** The wet-tyre hiss alone: the same ride rendered wet and dry with identical noise, subtracted. */
async function hissDiff(seconds: number): Promise<number[]> {
  const a = await renderRaw({ seconds, wet: 1, rain: 0, windCode: null, ride: true });
  const b = await renderRaw({ seconds, wet: 0, rain: 0, windCode: null, ride: true });
  const out: number[] = [];
  const W = SR / 2;
  for (let w = 0; (w + 1) * W <= a.L.length; w++) {
    let s = 0;
    for (let i = w * W; i < (w + 1) * W; i++) s += ((a.L[i] - b.L[i] + a.R[i] - b.R[i]) / 2) ** 2;
    out.push(db(Math.sqrt(s / W)));
  }
  return out;
}

async function renderRaw(o: Opts): Promise<{ L: Float32Array; R: Float32Array; summary: Record<string, unknown> }> {
  const restore = seedRandom(1234);
  const ctx = new OfflineAudioContext(2, SR * o.seconds, SR);
  const snd = new SoundEngine();
  snd.unlock(ctx);
  snd.setVolume(1); // worst case for clipping
  snd.setAmbience(0, 400, 0, false);
  let music: MusicEngine | null = null;
  if (o.music) {
    const port = snd.getMusicPort()!;
    music = new MusicEngine(ctx, port.input);
    music.setVolume(0.5 * 0.75, 0);
    music.setPiece(THEME_STYLES.mesa, hashString('red_mesa'), 1, 'intro', 0);
  }
  // A straight 1.2 km trail for the wind field (open country unless trees).
  const trail = { length: 1200, poseAt: (s: number) => ({ x: 0, y: 0, z: s, rx: 1, rz: 0 }) };
  const wind = o.windCode ? new WindField(trail as never, o.trees ? 'forest' : 'mesa', null, conditionOf(o.windCode), 99) : null;
  const windSeries: Array<[number, number]> = [];
  const hissSeries: number[] = [];
  let pos = 0;
  let soundClock = 1;
  let paused = false;
  const dt = 1 / FPS;
  const frame = (k: number): void => {
    const t = k * dt;
    if (o.offAt !== undefined && Math.abs(t - o.offAt) < dt / 2) snd.weatherOff();
    if (o.offAt !== undefined && t >= o.offAt) return;
    if (k === 0 && !o.standard) snd.setWetGround(o.wet);
    const wasPaused = paused;
    paused = o.pauseAt !== undefined && t >= o.pauseAt && t < o.pauseAt + (o.pauseFor ?? 0);
    if (paused && !wasPaused) snd.silenceContinuous();
    const st = stateFor(t);
    pos += st.speed * dt;
    if (o.ride && !paused) snd.updateContinuous(st, st.speed > 0 && st.speed < 15);
    // The weather, as Weather.ts drives it: twice a second, or at once when live changes.
    soundClock += dt;
    if (!o.standard && (soundClock >= 0.5 || paused !== wasPaused)) {
      soundClock = 0;
      snd.setRain(paused ? 0 : o.rain, { night: o.night, trees: o.trees, snow: o.snow });
      let lv = 0;
      if (wind && !paused) {
        wind.t = t;
        wind.sample(0, pos, pos);
        lv = Math.min(1, Math.hypot(wind.wx, wind.wz) / 10);
      }
      snd.setWind(lv);
      windSeries.push([+t.toFixed(3), +lv.toFixed(3)]);
    }
    if (k % FPS === 0) hissSeries.push(st.grounded && !st.crashed ? st.speed : -1);
    if (o.effects) {
      if (Math.abs(t - 23.4) < dt / 2) snd.playLanding(0.9, 'dirt');
      if (Math.abs(t - 30.8) < dt / 2) snd.playLanding(0.6, 'dirt');
      if (Math.abs(t - 38) < dt / 2) snd.playCrash();
      if (Math.abs(t - 26) < dt / 2) snd.playCheckpoint(true);
    }
    if (music) {
      if (Math.abs(t - 2) < dt / 2) music.go(t);
      if (Math.abs(t - 38) < dt / 2) music.crash(t);
      if (Math.abs(t - 41) < dt / 2) music.recover(t);
      music.update(t, dt, { speed: st.speed, grounded: st.grounded, airTime: st.airTime, crashed: st.crashed, comboCount: 0, countdownLeft: null, fixedIntensity: null });
      music.tick(t);
    }
  };
  const total = Math.floor(o.seconds * FPS);
  for (let k = 0; k < total; k++) {
    ctx.suspend(k * dt).then(() => {
      frame(k);
      void ctx.resume();
    });
  }
  // Frames run during rendering (suspend callbacks): keep the seeded random until it is done.
  const buf = await ctx.startRendering();
  restore();
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const win = (a: number, b: number): number => {
    let s = 0;
    let n = 0;
    for (let i = Math.floor(a * SR); i < Math.floor(b * SR) && i < L.length; i++) {
      s += ((L[i] + R[i]) / 2) ** 2;
      n++;
    }
    return db(Math.sqrt(s / Math.max(1, n)));
  };
  // Half-second RMS envelope, and a high band (> 2.5 kHz, one-pole) for the hiss.
  const env: number[] = [];
  const hi: number[] = [];
  let hp = 0;
  let prev = 0;
  const a = Math.exp((-2 * Math.PI * 2500) / SR);
  let acc = 0;
  let accHi = 0;
  let n = 0;
  for (let i = 0; i < L.length; i++) {
    const x = (L[i] + R[i]) / 2;
    hp = a * (hp + x - prev);
    prev = x;
    acc += x * x;
    accHi += hp * hp;
    if (++n === SR / 2) {
      env.push(db(Math.sqrt(acc / n)));
      hi.push(db(Math.sqrt(accHi / n)));
      acc = accHi = n = 0;
    }
  }
  // Spectral centroid of the first 4 s (rain colour: open vs trees).
  let num = 0;
  let den = 0;
  const N = 4096;
  for (let start = SR * 2; start + N < Math.min(L.length, SR * 6); start += N * 6) {
    for (let k = 1; k < N / 2; k += 4) {
      let re = 0;
      let im = 0;
      for (let j = 0; j < N; j += 2) {
        const ph = (2 * Math.PI * k * j) / N;
        re += L[start + j] * Math.cos(ph);
        im -= L[start + j] * Math.sin(ph);
      }
      const m = Math.hypot(re, im);
      num += m * ((k * SR) / N);
      den += m;
    }
  }
  const summary = { peak: +peak.toFixed(3), env, hi, windSeries, hissSpeed: hissSeries, win: { a: win(3, 8), b: win(12, 17) }, state: snd.weatherState, allZero: peak === 0 };
  void num;
  void den;
  return { L, R, summary };
}

(window as unknown as { wxTest: unknown }).wxTest = { render, hissDiff };
(window as unknown as { wxReady: boolean }).wxReady = true;
