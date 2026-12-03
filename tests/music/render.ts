/**
 * Offline renders of the adaptive soundtrack, for checking it without ears.
 * Loaded by tests/music/render.html (served by the Vite dev server) and driven by render.mjs.
 *
 * `renderRide` plays a scripted 60-second ride through the real MusicEngine into the real master
 * limiter inside an OfflineAudioContext, calling update()/tick() on a virtual 30 fps clock exactly
 * as the game's frame and timer would, and returns measurements (and optionally a WAV).
 */
import { MusicEngine, MusicFeed } from '../../src/audio/MusicEngine';
import { GARAGE_STYLE, MENU_STYLE, MusicStyle, hashString, styleForTheme } from '../../src/audio/MusicScore';
import { createLimiter } from '../../src/audio/SoundEngine';
import { getZoneDesign } from '../../src/world/Zones';
import type { ZoneId } from '../../src/types';

interface RideOpts {
  zone?: string;
  piece?: 'menu' | 'garage';
  seconds?: number;
  /** Freeze the scheduler (no update/tick calls) for 2 s starting here. */
  stallAt?: number;
  variation?: number;
  wav?: boolean;
  /** Master volume after the limiter, as in SoundEngine (worst case 1). */
  master?: number;
  musicVolume?: number;
  /** Start with a 3 s multiplayer countdown (tension) instead of the held intro. */
  countdown?: boolean;
  /** Multiplayer start with GO held for loads: no race clock for 6 s, then GO set 3.5 s ahead (GO at 9.5 s). */
  heldCountdown?: boolean;
}

const SR = 44100;
const FPS = 30;

/** The scripted ride: speed, air and events over time. */
function script(t: number): { speed: number; grounded: boolean; airTime: number; crashed: boolean; combo: number } {
  let speed = 0;
  if (t < 3) speed = 0;
  else if (t < 20) speed = 2 + (14 * (t - 3)) / 17;
  else if (t < 38) speed = 16 + Math.sin(t * 0.7) * 1.5;
  else if (t < 41) speed = 0;
  else if (t < 50) speed = 7.5 + ((t - 41) / 9) * 8;
  else if (t < 54) speed = 15.5;
  else speed = Math.max(0, 15.5 - (t - 54) * 4);
  let grounded = true;
  let airTime = 0;
  let combo = 0;
  if (t >= 22 && t < 23.4) {
    grounded = false;
    airTime = t - 22;
    combo = t >= 22.5 ? 1 : 0;
    if (t >= 22.9) combo = 2;
  }
  if (t >= 30 && t < 30.8) {
    grounded = false;
    airTime = t - 30;
  }
  const crashed = t >= 38 && t < 41;
  return { speed, grounded, airTime, crashed, combo };
}

interface Ev {
  t: number;
  fn: (me: MusicEngine, now: number) => void;
}

const EVENTS: Ev[] = [
  { t: 3, fn: (me, n) => me.go(n) },
  { t: 22.55, fn: (me, n) => me.trick('BARSPIN', n) },
  { t: 22.95, fn: (me, n) => me.trick('WHIP', n) },
  { t: 23.4, fn: (me, n) => me.landing('stomped', 420, 1.4, n) },
  { t: 26, fn: (me, n) => me.checkpoint(true, n) },
  { t: 33, fn: (me, n) => me.lineFlourish(250, n) },
  { t: 30.8, fn: (me, n) => me.landing('clean', 0, 0.8, n) },
  { t: 38, fn: (me, n) => me.crash(n) },
  { t: 41, fn: (me, n) => me.recover(n) },
  { t: 44, fn: (me, n) => me.setPaused(true, n) },
  { t: 45.5, fn: (me, n) => me.setPaused(false, n) },
  { t: 47, fn: (me, n) => me.checkpoint(false, n) },
  { t: 54, fn: (me, n) => me.finish(true, n) },
];

function styleFor(opts: RideOpts): { style: MusicStyle; seed: number } {
  if (opts.piece === 'menu') return { style: MENU_STYLE, seed: 7 };
  if (opts.piece === 'garage') return { style: GARAGE_STYLE, seed: 11 };
  const zone = (opts.zone ?? 'honey_run') as ZoneId;
  return { style: styleForTheme(getZoneDesign(zone).theme), seed: hashString(zone) };
}

async function renderRide(opts: RideOpts): Promise<Record<string, unknown>> {
  const seconds = opts.seconds ?? 60;
  const ctx = new OfflineAudioContext(2, SR * seconds, SR);
  const lim = createLimiter(ctx);
  const master = ctx.createGain();
  master.gain.value = opts.master ?? 1;
  lim.output.connect(master);
  master.connect(ctx.destination);
  const me = new MusicEngine(ctx, lim.input);
  me.noteLog = [];
  me.stepLog = [];
  me.setVolume((opts.musicVolume ?? 0.5) * 0.75, 0);
  const { style, seed } = styleFor(opts);
  const ride = !opts.piece;
  me.setPiece(style, seed, opts.variation ?? 1, ride ? (opts.countdown || opts.heldCountdown ? 'countdown' : 'intro') : 'play', 0);
  const held = !!opts.heldCountdown;
  let heldGo = false;

  const layerTimeline: Array<{ t: number; layers: string; intensity: number; phase: string }> = [];
  const tickLog: Array<{ t: number; stepsBefore: number; stepsAfter: number }> = [];
  let ei = 0;
  const dt = 1 / FPS;
  const t0 = performance.now();
  for (let f = 0; f <= seconds * FPS; f++) {
    const t = f * dt;
    if (opts.stallAt !== undefined && t >= opts.stallAt && t < opts.stallAt + 2) continue;
    if (held) {
      if (!heldGo && t >= 9.5) {
        heldGo = true;
        me.go(t);
      }
    } else if (ride) {
      while (ei < EVENTS.length && EVENTS[ei].t <= t) {
        EVENTS[ei].fn(me, t);
        ei++;
      }
    }
    const sc = held ? { ...script(t < 9.5 ? 0 : t - 6.5), speed: t < 9.5 ? 0 : 6 } : script(t);
    const feed: MusicFeed = ride
      ? { speed: sc.speed, grounded: sc.grounded, airTime: sc.airTime, crashed: sc.crashed, comboCount: sc.combo, countdownLeft: held ? (t >= 6 && t < 9.5 ? 9.5 - t : null) : opts.countdown && t < 3 ? 3 - t : null, fixedIntensity: null }
      : { speed: 0, grounded: true, airTime: 0, crashed: false, comboCount: 0, countdownLeft: null, fixedIntensity: opts.piece === 'menu' ? 0.42 : 0.6 };
    me.update(t, dt, feed);
    const before = me.stepLog!.length;
    me.tick(t);
    tickLog.push({ t, stepsBefore: before, stepsAfter: me.stepLog!.length });
    if (f % FPS === 0) layerTimeline.push({ t, layers: me.layers.join('+'), intensity: Math.round(me.currentIntensity * 100) / 100, phase: me.currentPhase });
  }
  const scheduleMs = performance.now() - t0;
  const r0 = performance.now();
  const buf = await ctx.startRendering();
  const renderMs = performance.now() - r0;

  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);
  let peak = 0;
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < L.length; i++) {
    const a = Math.abs(L[i]);
    const b = Math.abs(R[i]);
    if (a > peak) peak = a;
    if (b > peak) peak = b;
    sum += L[i] + R[i];
    sumSq += L[i] * L[i] + R[i] * R[i];
  }
  const n2 = L.length * 2;
  const db = (x: number): number => Math.round(20 * Math.log10(Math.max(1e-9, x)) * 10) / 10;
  // RMS per second (mid) and a low band (< ~150 Hz) per quarter second around the jumps.
  const rmsPerSec: number[] = [];
  for (let s = 0; s < seconds; s++) {
    let acc = 0;
    for (let i = s * SR; i < (s + 1) * SR && i < L.length; i++) {
      const m = (L[i] + R[i]) * 0.5;
      acc += m * m;
    }
    rmsPerSec.push(db(Math.sqrt(acc / SR)));
  }
  const lowRms = (a: number, b: number): number => {
    let lp = 0;
    let acc = 0;
    let cnt = 0;
    const k = 1 - Math.exp((-2 * Math.PI * 150) / SR);
    const start = Math.max(0, Math.floor((a - 0.5) * SR));
    for (let i = start; i < Math.floor(b * SR); i++) {
      lp += ((L[i] + R[i]) * 0.5 - lp) * k;
      if (i >= a * SR) {
        acc += lp * lp;
        cnt++;
      }
    }
    return db(Math.sqrt(acc / Math.max(1, cnt)));
  };
  const fullRms = (a: number, b: number): number => {
    let acc = 0;
    let cnt = 0;
    for (let i = Math.floor(a * SR); i < Math.floor(b * SR); i++) {
      const m = (L[i] + R[i]) * 0.5;
      acc += m * m;
      cnt++;
    }
    return db(Math.sqrt(acc / Math.max(1, cnt)));
  };
  // Largest sample-to-sample jump relative to the local level: a crude click detector.
  let maxStep = 0;
  for (let i = 1; i < L.length; i++) maxStep = Math.max(maxStep, Math.abs(L[i] - L[i - 1]));
  // A fingerprint to compare renders: the first 4 s after GO, decimated.
  const fp: number[] = [];
  for (let i = Math.floor(4 * SR); i < Math.floor(12 * SR); i += 64) fp.push(L[i]);
  const fpLate: number[] = [];
  for (let i = Math.floor(24 * SR); i < Math.floor(36 * SR); i += 64) fpLate.push(L[i]);

  // Grid integrity: every step lands on its grid point; after a stall no step is scheduled late.
  const steps = me.stepLog!;
  let offGrid = 0;
  for (const [t, k, g0] of steps) if (Math.abs(t - (g0 + k * (60 / style.bpm / 4))) > 1e-6) offGrid++;
  let worstBurst = 0;
  for (const tl of tickLog) worstBurst = Math.max(worstBurst, tl.stepsAfter - tl.stepsBefore);
  let burstAfterStall = 0;
  let lateSteps = 0;
  if (opts.stallAt !== undefined) {
    const resume = tickLog.find((x) => x.t >= opts.stallAt! + 2);
    if (resume) {
      burstAfterStall = resume.stepsAfter - resume.stepsBefore;
      for (let i = resume.stepsBefore; i < resume.stepsAfter; i++) if (steps[i][0] < resume.t - 1e-6) lateSteps++;
    }
  }
  const notesLate = me.noteLog!.filter((x) => !Number.isFinite(x)).length;

  const out: Record<string, unknown> = {
    zone: opts.zone ?? opts.piece,
    style: style.id,
    key: `${style.root}/${style.mode}`,
    bpm: style.bpm,
    peak: Math.round(peak * 1000) / 1000,
    peakDb: db(peak),
    rmsDb: db(Math.sqrt(sumSq / n2)),
    dc: Math.round((sum / n2) * 1e6) / 1e6,
    maxSampleStep: Math.round(maxStep * 1000) / 1000,
    rmsPerSec,
    windows: ride
      ? {
          intro_0_3: fullRms(0.5, 3),
          intro_0_1: fullRms(0.3, 1.3),
          intro_2_3: fullRms(2, 2.95),
          held_1_5: held ? fullRms(1, 5.5) : undefined,
          held_8_5_9_4: held ? fullRms(8.5, 9.45) : undefined,
          held_after_go_9_6_11: held ? fullRms(9.6, 11) : undefined,
          ramp_4_8: fullRms(4, 8),
          ramp_12_16: fullRms(12, 16),
          cruise_18_21: fullRms(18, 21),
          low_preJump_20_22: lowRms(20.5, 22),
          low_inAir_22_7_23_3: lowRms(22.7, 23.35),
          low_afterLanding_23_5_25: lowRms(23.5, 25),
          full_preJump: fullRms(20.5, 22),
          full_inAir: fullRms(22.7, 23.35),
          crash_38_5_40_5: fullRms(38.5, 40.5),
          preCrash_35_37: fullRms(35, 37.5),
          paused_44_2_45_4: fullRms(44.2, 45.4),
          cadence_54_58: fullRms(54.3, 58),
        }
      : undefined,
    layerTimeline,
    stats: { ...me.stats },
    notes: me.noteLog!.length,
    notesNonFinite: notesLate,
    steps: steps.length,
    offGrid,
    worstStepsPerTick: worstBurst,
    burstAfterStall,
    lateSteps,
    scheduleMs: Math.round(scheduleMs),
    renderMs: Math.round(renderMs),
    realtimeFactor: Math.round((seconds * 1000) / Math.max(1, renderMs) * 10) / 10,
    fingerprint: fp,
    fingerprintLate: fpLate,
  };
  if (opts.wav) out.wav = wavBase64(L, R);
  return out;
}

function wavBase64(L: Float32Array, R: Float32Array): string {
  const n = L.length;
  const buf = new ArrayBuffer(44 + n * 4);
  const v = new DataView(buf);
  const str = (o: number, s: string): void => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 4, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, SR, true);
  v.setUint32(28, SR * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    v.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true);
    v.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true);
    o += 4;
  }
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/**
 * The real-time path: a live AudioContext, the 25 ms timer, and a 2 s busy-wait on the main thread.
 * Reports how many steps the first tick after the freeze scheduled and whether any were in the past.
 */
async function liveStall(): Promise<Record<string, unknown>> {
  const ctx = new AudioContext();
  await ctx.resume();
  const lim = createLimiter(ctx);
  lim.output.connect(ctx.destination);
  const me = new MusicEngine(ctx, lim.input);
  me.stepLog = [];
  me.setVolume(0.3, ctx.currentTime);
  me.setPiece(styleForTheme('autumn'), 5, 0, 'play', ctx.currentTime);
  const ticks: Array<{ now: number; added: number; late: number }> = [];
  const timer = setInterval(() => {
    const now = ctx.currentTime;
    const before = me.stepLog!.length;
    me.update(now, 0.025, { speed: 14, grounded: true, airTime: 0, crashed: false, comboCount: 0, countdownLeft: null, fixedIntensity: null });
    me.tick(now);
    let late = 0;
    for (let i = before; i < me.stepLog!.length; i++) if (me.stepLog![i][0] < now - 1e-6) late++;
    ticks.push({ now, added: me.stepLog!.length - before, late });
  }, 25);
  await new Promise((r) => setTimeout(r, 1500));
  const stallStart = ctx.currentTime;
  const end = performance.now() + 2000;
  while (performance.now() < end) {
    // frozen main thread
  }
  const stallEnd = ctx.currentTime;
  await new Promise((r) => setTimeout(r, 1500));
  clearInterval(timer);
  const after = ticks.filter((t) => t.now >= stallEnd - 0.001);
  const firstAfter = after[0];
  me.dispose(ctx.currentTime);
  await new Promise((r) => setTimeout(r, 700));
  await ctx.close();
  return {
    contextState: 'ran',
    audioClockDuringFreeze: Math.round((stallEnd - stallStart) * 1000) / 1000,
    ticks: ticks.length,
    stalls: me.stats.stalls,
    firstTickAfterFreeze: firstAfter,
    maxStepsPerTickAfter: Math.max(...after.map((t) => t.added)),
    lateStepsTotal: ticks.reduce((a, t) => a + t.late, 0),
  };
}

(window as unknown as { musicTest: unknown }).musicTest = { renderRide, liveStall };
(window as unknown as { musicTestReady: boolean }).musicTestReady = true;
