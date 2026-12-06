/**
 * Browser side of tests/audio/run.mjs: decodes every sound bundle, checks every loop seam as the
 * browser itself loops it, and renders the real SoundEngine offline through a scripted ride, with
 * the recorded sounds and (fetch blocked) with the synthesized fallback.
 */
import { SoundEngine } from '../../src/audio/SoundEngine';
import { SFX_RATE, SFX_SETS } from '../../src/audio/sfxSprites';
import type { BikePhysicsState, SurfaceType } from '../../src/types';

const db = (x: number): number => Math.round(20 * Math.log10(Math.max(1e-9, x)) * 10) / 10;

async function fetchBytes(file: string): Promise<ArrayBuffer> {
  const r = await fetch(file);
  if (!r.ok) throw new Error(`${file}: ${r.status}`);
  return r.arrayBuffer();
}

/** Decode each set at the given context rate; report duration, channels and sample sanity. */
async function decodeAll(rate: number): Promise<Array<{ set: string; ok: boolean; secs: number; expect: number; ch: number; bad: number; peak: number; err?: string }>> {
  const out = [];
  for (const [set, def] of Object.entries(SFX_SETS)) {
    let expect = 0;
    for (const segs of Object.values(def.segs)) for (const g of segs) expect = Math.max(expect, (g.at + g.len) / SFX_RATE);
    try {
      const ctx = new OfflineAudioContext(2, rate, rate);
      const buf = await ctx.decodeAudioData(await fetchBytes(def.file));
      let bad = 0;
      let peak = 0;
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < d.length; i++) {
          if (!Number.isFinite(d[i])) bad++;
          else peak = Math.max(peak, Math.abs(d[i]));
        }
      }
      out.push({ set, ok: true, secs: +buf.duration.toFixed(3), expect: +expect.toFixed(3), ch: buf.numberOfChannels, bad, peak: +peak.toFixed(3) });
    } catch (e) {
      out.push({ set, ok: false, secs: 0, expect, ch: 0, bad: 0, peak: 0, err: String(e) });
    }
  }
  return out;
}

/**
 * Every loop region played as AudioBufferSourceNode loops it (three or more passes), at `rate`.
 * At each wrap: the high-frequency jump (first difference, 2 ms window) and the level step
 * (50 ms either side), each against the same measures everywhere else in the render.
 */
async function seams(rate: number): Promise<Array<{ set: string; name: string; wrap: number; p99: number; step: number; stepP99: number }>> {
  const out = [];
  for (const [set, def] of Object.entries(SFX_SETS)) {
    const dec = new OfflineAudioContext(2, rate, rate);
    const buf = await dec.decodeAudioData(await fetchBytes(def.file));
    for (const [name, segs] of Object.entries(def.segs)) {
      for (const seg of segs) {
        if (!seg.loop) continue;
        const ls = seg.at / SFX_RATE;
        const L = seg.len / SFX_RATE;
        const reps = Math.max(3, Math.ceil(2 / L));
        const n = Math.ceil((L * reps + 0.02) * rate);
        const oc = new OfflineAudioContext(1, n, rate);
        const src = oc.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.loopStart = ls;
        src.loopEnd = ls + L;
        src.connect(oc.destination);
        src.start(0, ls);
        const x = (await oc.startRendering()).getChannelData(0);
        const w = Math.round(rate * 0.002);
        const hf = (c: number): number => {
          let s = 0;
          for (let i = c - w; i < c + w; i++) s += (x[i + 1] - x[i]) ** 2;
          return Math.sqrt(s / (2 * w));
        };
        const lw = Math.round(rate * 0.05);
        const lvl = (a: number, b: number): number => {
          let s = 0;
          for (let i = a; i < b; i++) s += x[i] * x[i];
          return Math.sqrt(s / Math.max(1, b - a));
        };
        const step = (c: number): number => Math.abs(db(lvl(c, c + lw)) - db(lvl(c - lw, c)));
        const wraps: number[] = [];
        for (let k = 1; k < reps; k++) wraps.push(Math.round(k * L * rate));
        const near = (c: number): boolean => wraps.some((p) => Math.abs(p - c) < lw * 2);
        const hfs: number[] = [];
        const steps: number[] = [];
        for (let c = lw + w; c < n - lw - w - 2; c += 41) {
          if (near(c)) continue;
          hfs.push(hf(c));
          steps.push(step(c));
        }
        hfs.sort((a, b) => a - b);
        steps.sort((a, b) => a - b);
        const med = hfs[hfs.length >> 1] || 1e-9;
        let wr = 0;
        let ws = 0;
        for (const p of wraps) {
          for (let d = -2; d <= 2; d++) wr = Math.max(wr, hf(p + d));
          ws = Math.max(ws, step(p));
        }
        out.push({
          set,
          name: name + (seg.rate ? `@${Math.round(seg.rate)}` : ''),
          wrap: +(wr / med).toFixed(2),
          p99: +(hfs[Math.floor(hfs.length * 0.99)] / med).toFixed(2),
          step: +ws.toFixed(1),
          stepP99: +steps[Math.floor(steps.length * 0.99)].toFixed(1),
        });
      }
    }
  }
  return out;
}

interface Phase {
  name: string;
  from: number;
  to: number;
}

/** The scripted ride: what the engine would report each frame. */
function stateAt(t: number): { s: Partial<BikePhysicsState>; pedaling: boolean } {
  const base = { grounded: true, airTime: 0, crashed: false, surface: 'dirt' as SurfaceType, sliding: 0, skidding: false, brakeInput: 0, pedalCadence: 0, speed: 0 };
  if (t < 1) return { s: base, pedaling: false };
  if (t < 4) return { s: { ...base, speed: 6, pedalCadence: 0.7 }, pedaling: true };
  if (t < 7) return { s: { ...base, speed: 12 }, pedaling: false };
  if (t < 8) return { s: { ...base, speed: 10, brakeInput: 0.8 }, pedaling: false };
  if (t < 9) return { s: { ...base, speed: 8, sliding: 1, skidding: true }, pedaling: false };
  if (t < 10) return { s: { ...base, speed: 11, grounded: false, airTime: t - 9 }, pedaling: false };
  if (t < 12) return { s: { ...base, speed: 9, surface: 'rock' }, pedaling: false };
  return { s: { ...base, speed: 0, crashed: true }, pedaling: false };
}

const PHASES: Phase[] = [
  { name: 'ambience', from: 0.2, to: 0.95 },
  { name: 'pedal 6 m/s', from: 1.6, to: 3.9 },
  { name: 'coast 12 m/s', from: 4.6, to: 6.9 },
  { name: 'brake', from: 7.3, to: 7.95 },
  { name: 'skid', from: 8.3, to: 8.95 },
  { name: 'air', from: 9.3, to: 9.95 },
  { name: 'landing', from: 10, to: 10.6 },
  { name: 'rock 9 m/s', from: 10.8, to: 11.95 },
  { name: 'crash', from: 12, to: 13.5 },
];

async function render(opts: { recorded: boolean; theme?: string }): Promise<{ phases: Record<string, { rms: number; peak: number }>; peak: number; finite: boolean; recorded: boolean; scape: string | null; errors: string[] }> {
  const errors: string[] = [];
  const SR = 44100;
  const secs = 14;
  const realFetch = window.fetch;
  if (!opts.recorded) window.fetch = () => Promise.reject(new Error('blocked for the synth render'));
  // Seeded Math.random: the two renders differ only by the recordings.
  const origRandom = Math.random;
  let seed = 1234567;
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  try {
    const ctx = new OfflineAudioContext(2, SR * secs, SR);
    const sound = new SoundEngine();
    sound.setVolume(1);
    sound.unlock(ctx);
    sound.setAmbience(0.45, 420, 1.6, false, opts.theme ?? 'meadow');
    // Wait for the bike set and the soundscape (the game never waits: it starts on the synth).
    const t0 = performance.now();
    while (opts.recorded && performance.now() - t0 < 15000) {
      const st = sound.soundscapeState;
      if (st.bike && st.playing === (opts.theme ?? 'meadow')) break;
      await new Promise((r) => setTimeout(r, 30));
    }
    const st = sound.soundscapeState;
    const FPS = 30;
    let landed = false;
    let crashed = false;
    for (let f = 1; f < secs * FPS; f++) {
      const t = f / FPS;
      void ctx.suspend(t).then(() => {
        try {
          const { s, pedaling } = stateAt(t);
          sound.updateContinuous(s as BikePhysicsState, pedaling);
          if (!landed && t >= 10) {
            landed = true;
            sound.playLanding(0.9, 'dirt');
          }
          if (!crashed && t >= 12) {
            crashed = true;
            sound.playCrash();
          }
        } catch (e) {
          errors.push(String(e));
        }
        void ctx.resume();
      });
    }
    const out = await ctx.startRendering();
    const L = out.getChannelData(0);
    const R = out.getChannelData(1);
    let finite = true;
    let peak = 0;
    for (let i = 0; i < L.length; i++) {
      if (!Number.isFinite(L[i]) || !Number.isFinite(R[i])) finite = false;
      peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    }
    const phases: Record<string, { rms: number; peak: number }> = {};
    for (const p of PHASES) {
      let s = 0;
      let pk = 0;
      const a = Math.floor(p.from * SR);
      const b = Math.floor(p.to * SR);
      for (let i = a; i < b; i++) {
        s += L[i] * L[i] + R[i] * R[i];
        pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
      }
      phases[p.name] = { rms: db(Math.sqrt(s / (2 * (b - a)))), peak: db(pk) };
    }
    return { phases, peak: +peak.toFixed(3), finite, recorded: st.bike, scape: st.playing, errors };
  } finally {
    window.fetch = realFetch;
    Math.random = origRandom;
  }
}

/** RMS (dBFS) of a stretch of an offline render after `setup`, waiting for `ready` first. */
async function levelOf(secs: number, setup: (s: SoundEngine) => void, ready: (s: SoundEngine) => boolean, drive?: (s: SoundEngine) => void, block = false): Promise<{ rms: number; ready: boolean; errors: string[] }> {
  const SR = 44100;
  const errors: string[] = [];
  const realFetch = window.fetch;
  if (block) window.fetch = () => Promise.reject(new Error('blocked for the synth render'));
  try {
    const ctx = new OfflineAudioContext(2, SR * secs, SR);
    const sound = new SoundEngine();
    sound.setVolume(1);
    sound.unlock(ctx);
    setup(sound);
    const t0 = performance.now();
    while (!block && !ready(sound) && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 30));
    const ok = ready(sound);
    for (let f = 1; f < secs * 20; f++) {
      void ctx.suspend(f / 20).then(() => {
        try {
          drive?.(sound);
        } catch (e) {
          errors.push(String(e));
        }
        void ctx.resume();
      });
    }
    const out = await ctx.startRendering();
    let s = 0;
    const a = Math.floor(SR * 1.5);
    for (let c = 0; c < 2; c++) {
      const d = out.getChannelData(c);
      for (let i = a; i < d.length; i++) s += d[i] * d[i];
    }
    return { rms: db(Math.sqrt(s / (2 * (out.length - a)))), ready: ok, errors };
  } finally {
    window.fetch = realFetch;
  }
}

/** Each theme's recorded bed alone (spots are timed in seconds of wall clock, so none play here). */
async function ambience(theme: string, block = false): Promise<{ rms: number; ready: boolean; errors: string[] }> {
  // 22 s: the measured stretch covers a whole 20 s bed loop, wherever playback starts in it.
  return levelOf(22, (s) => s.setAmbience(0.5, 420, 1, theme === 'night', theme), (s) => s.soundscapeState.playing === theme, undefined, block);
}

/** Wet conditions: rain bed plus tyre spray at 10 m/s on dirt (no ambience). */
async function weather(block = false): Promise<{ rms: number; ready: boolean; errors: string[] }> {
  const st = { speed: 10, grounded: true, airTime: 0, crashed: false, surface: 'dirt', sliding: 0, skidding: false, brakeInput: 0, pedalCadence: 0 } as unknown as BikePhysicsState;
  return levelOf(
    6,
    (s) => {
      s.setRain(1, {});
      s.setWetGround(1);
    },
    (s) => s.soundscapeState.weather && s.soundscapeState.bike,
    (s) => {
      s.setRain(1, {});
      s.setWetGround(1);
      s.updateContinuous(st, false);
    },
    block
  );
}

declare global {
  interface Window {
    audioTest: { decodeAll: typeof decodeAll; seams: typeof seams; render: typeof render; ambience: typeof ambience; weather: typeof weather };
    audioReady: boolean;
  }
}
window.audioTest = { decodeAll, seams, render, ambience, weather };
window.audioReady = true;
