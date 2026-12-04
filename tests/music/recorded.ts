/**
 * Offline tests of the recorded soundtrack player (src/audio/RecordedMusic.ts) against prepared
 * assets served over HTTP. Driven by recorded.mjs; the page origin serves the music folders.
 */
import { RecordedSoundtrack } from '../../src/audio/RecordedMusic';
import { MusicFeed } from '../../src/audio/MusicEngine';
import { GARAGE_STYLE, MENU_STYLE, THEME_STYLES, hashString } from '../../src/audio/MusicScore';

const styleOf = (theme: string) => THEME_STYLES[theme] ?? (theme === 'menu' ? MENU_STYLE : GARAGE_STYLE);
import { createLimiter } from '../../src/audio/SoundEngine';

const FPS = 30;
const db = (x: number): number => Math.round(20 * Math.log10(Math.max(1e-9, x)) * 10) / 10;

interface Opts {
  base: string;
  theme: string;
  seconds: number;
  sampleRate?: number;
  /** 'ride' (the scripted 60 s ride), or 'steady' (straight to play at full intensity). */
  script: 'ride' | 'steady';
  lowMemory?: boolean;
  /** Skip waiting for the load before starting (tests the pending / fallback path). */
  noPreload?: boolean;
  /** Debug: only these ride events (by name), default all. */
  only?: string[];
  /** Return the render as a WAV (base64). */
  wav?: boolean;
}

function ride(t: number): { speed: number; grounded: boolean; airTime: number; crashed: boolean; combo: number } {
  let speed = 0;
  if (t < 3) speed = 0;
  else if (t < 20) speed = 2 + (14 * (t - 3)) / 17;
  else if (t < 38) speed = 16;
  else if (t < 41) speed = 0;
  else if (t < 54) speed = 12;
  else speed = 4;
  const air = t >= 22 && t < 23.4 ? t - 22 : t >= 30 && t < 30.8 ? t - 30 : -1;
  return { speed, grounded: air < 0, airTime: Math.max(0, air), crashed: t >= 38 && t < 41, combo: t >= 22.5 && t < 23.4 ? 1 : 0 };
}

async function run(o: Opts): Promise<Record<string, unknown>> {
  const sr = o.sampleRate ?? 44100;
  const ctx = new OfflineAudioContext(2, Math.round(sr * o.seconds), sr);
  const lim = createLimiter(ctx);
  lim.output.connect(ctx.destination);
  let key: [number, boolean, string] | null = null;
  const fetched: string[] = [];
  const rs = new RecordedSoundtrack(ctx, lim.input, {
    base: o.base,
    lowMemory: !!o.lowMemory,
    onKey: (pc, minor, overlays) => (key = [pc, minor, overlays]),
    fetchBytes: (url) => {
      fetched.push(url.replace(location.origin, ''));
      return fetch(url).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      });
    },
  });
  rs.setVolume(0.5 * 0.75, 0);
  const t0 = performance.now();
  const preloaded = o.noPreload ? null : await rs.preload(o.theme);
  const loadMs = performance.now() - t0;
  const style = styleOf(o.theme);
  const steady = o.script === 'steady';
  rs.setPiece(style, hashString(o.theme), 1, steady ? 'play' : 'intro', 0);
  if (o.noPreload) {
    // Let the fetches settle, as real time would while the intro waits.
    await rs.preload(o.theme);
    await new Promise((r) => setTimeout(r, 50));
  }
  const gen = (rs as unknown as { gen: { gridOrigin: number } }).gen;
  const timeline: Array<{ t: number; layers: string; i: number; phase: string; source: string }> = [];
  let origin = gen.gridOrigin;
  const dt = 1 / FPS;
  for (let f = 0; f <= o.seconds * FPS; f++) {
    const t = f * dt;
    const on = (n: string): boolean => !o.only || o.only.includes(n);
    if (!steady) {
      if (on('go') && Math.abs(t - 3) < dt / 2) {
        rs.go(t);
        origin = gen.gridOrigin;
      }
      if (on('trick') && Math.abs(t - 22.55) < dt / 2) rs.trick('BARSPIN', t);
      if (on('landing') && Math.abs(t - 23.4) < dt / 2) rs.landing('stomped', 300, 1.4, t);
      if (on('checkpoint') && Math.abs(t - 26) < dt / 2) rs.checkpoint(true, t);
      if (on('landing2') && Math.abs(t - 30.8) < dt / 2) rs.landing('clean', 0, 0.8, t);
      if (on('line') && Math.abs(t - 33) < dt / 2) rs.lineFlourish(200, t);
      if (on('crash') && Math.abs(t - 38) < dt / 2) rs.crash(t);
      if (on('recover') && Math.abs(t - 41) < dt / 2) rs.recover(t);
      if (on('pause') && Math.abs(t - 44) < dt / 2) rs.setPaused(true, t);
      if (on('unpause') && Math.abs(t - 45.5) < dt / 2) rs.setPaused(false, t);
      if (on('finish') && Math.abs(t - 54) < dt / 2) rs.finish(true, t);
    }
    const sc = ride(t);
    const feed: MusicFeed = steady
      ? { speed: 0, grounded: true, airTime: 0, crashed: false, comboCount: 0, countdownLeft: null, fixedIntensity: 1 }
      : { speed: sc.speed, grounded: sc.grounded, airTime: sc.airTime, crashed: sc.crashed, comboCount: sc.combo, countdownLeft: null, fixedIntensity: null };
    rs.update(t, dt, feed);
    rs.tick(t);
    if (f % FPS === 0) timeline.push({ t, layers: rs.layers.join('+'), i: Math.round(rs.currentIntensity * 100) / 100, phase: rs.currentPhase, source: rs.source });
  }
  const buf = await ctx.startRendering();
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);
  const rmsWin = (a: number, b: number): number => {
    let s = 0;
    let n = 0;
    for (let i = Math.floor(a * sr); i < Math.floor(b * sr) && i < L.length; i++) {
      s += ((L[i] + R[i]) / 2) ** 2;
      n++;
    }
    return db(Math.sqrt(s / Math.max(1, n)));
  };
  const lowWin = (a: number, b: number): number => {
    let lp = 0;
    let s = 0;
    let n = 0;
    const k = 1 - Math.exp((-2 * Math.PI * 150) / sr);
    for (let i = Math.max(0, Math.floor((a - 0.5) * sr)); i < Math.floor(b * sr); i++) {
      lp += ((L[i] + R[i]) / 2 - lp) * k;
      if (i >= a * sr) {
        s += lp * lp;
        n++;
      }
    }
    return db(Math.sqrt(s / Math.max(1, n)));
  };
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const perSec: number[] = [];
  for (let s = 0; s < o.seconds; s++) perSec.push(rmsWin(s, s + 1));

  // Seams: where the loop wraps. Click metric = max second difference within ±3 ms of the seam,
  // relative to the 99.9th percentile of the second difference over the whole steady section.
  const rec = (rs as unknown as { resolved: Map<string, { entry: { loop: { seconds: number }; bars: number } }> }).resolved.get(o.theme);
  const loopLen = rec?.entry.loop.seconds ?? 0;
  const barLen = rec ? loopLen / rec.entry.bars : 0;
  const seams: Array<{ t: number; clickRatio: number; gapDb: number }> = [];
  let p999 = 0;
  if (steady && loopLen > 0) {
    const d2: number[] = [];
    for (let i = Math.floor(sr * 2); i < L.length; i += 7) d2.push(Math.abs(L[i] - 2 * L[i - 1] + L[i - 2]));
    d2.sort((a, b) => a - b);
    p999 = d2[Math.floor(d2.length * 0.999)];
    for (let k = 1; origin + k * loopLen < o.seconds - 0.1; k++) {
      const ts = origin + k * loopLen;
      const c = Math.round(ts * sr);
      let mx = 0;
      for (let i = c - Math.round(sr * 0.003); i < c + Math.round(sr * 0.003); i++) {
        for (const ch of [L, R]) mx = Math.max(mx, Math.abs(ch[i] - 2 * ch[i - 1] + ch[i - 2]));
      }
      // Gap: level in the 20 ms across the seam vs the median of the same window across the loop's
      // other bar lines (a downbeat has its own shape; a gap would sit well below it).
      const refs: number[] = [];
      for (let b = 1; b < (rec?.entry.bars ?? 0); b++) {
        const tb = origin + (k - 1) * loopLen + b * barLen;
        if (tb > 0.5 && tb < o.seconds - 0.1) refs.push(rmsWin(tb - 0.01, tb + 0.01));
      }
      refs.sort((x, y) => x - y);
      const gap = rmsWin(ts - 0.01, ts + 0.01) - (refs[Math.floor(refs.length / 2)] ?? 0);
      seams.push({ t: Math.round(ts * 1000) / 1000, clickRatio: Math.round((mx / p999) * 100) / 100, gapDb: Math.round(gap * 10) / 10 });
    }
  }
  return {
    theme: o.theme,
    base: o.base,
    sampleRate: sr,
    preloaded,
    loadMs: Math.round(loadMs),
    source: rs.source,
    fallback: rs.lastFallback,
    key,
    style: rs.currentStyle ? { id: rs.currentStyle.id, bpm: rs.currentStyle.bpm, root: rs.currentStyle.root, mode: rs.currentStyle.mode } : null,
    decodedMB: Math.round((rs.decodedBytes / 1048576) * 10) / 10,
    peakDecodedMB: Math.round((rs.peakDecodedBytes / 1048576) * 10) / 10,
    fetched,
    peak: Math.round(peak * 1000) / 1000,
    perSec,
    windows: steady
      ? { steady_5_25: rmsWin(5, 25) }
      : {
          intro: rmsWin(0.5, 2.9),
          ramp_4_8: rmsWin(4, 8),
          ramp_12_16: rmsWin(12, 16),
          cruise_18_21: rmsWin(18, 21),
          low_pre: lowWin(20.5, 22),
          low_air: lowWin(22.7, 23.35),
          low_after: lowWin(23.5, 25),
          pre_crash: rmsWin(35, 37.5),
          crash: rmsWin(38.5, 40.5),
          after_rewind: rmsWin(41.5, 43.5),
          paused: rmsWin(44.2, 45.4),
          cadence: rmsWin(54.3, 58),
        },
    timeline,
    loopSeconds: loopLen,
    seams,
    p999: Math.round(p999 * 10000) / 10000,
    notes: rs.stats.notes,
    overlayMode: (rs as unknown as { gen: { overlayMode: string } }).gen.overlayMode,
    wav: o.wav ? wavBase64(L, R, sr) : undefined,
  };
}

function wavBase64(L: Float32Array, R: Float32Array, sr: number): string {
  const n = L.length;
  const b = new ArrayBuffer(44 + n * 4);
  const v = new DataView(b);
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
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 4, true);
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
  const bytes = new Uint8Array(b);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/**
 * The browser's MP3 decoder offset: decode `mp3` with decodeAudioData and find the lag that best
 * matches the WAV it was encoded from (positive = the decoded audio starts late).
 */
async function decodeLag(mp3: string, wav: string): Promise<Record<string, unknown>> {
  const ctx = new OfflineAudioContext(2, 48000, 48000);
  const [a, b] = await Promise.all([fetch(mp3).then((r) => r.arrayBuffer()), fetch(wav).then((r) => r.arrayBuffer())]);
  const da = await ctx.decodeAudioData(a);
  const db2 = await ctx.decodeAudioData(b);
  const x = da.getChannelData(0);
  const y = db2.getChannelData(0);
  const c0 = 48000;
  let best = -Infinity;
  let lag = 0;
  for (let l = -4000; l <= 4000; l++) {
    let s = 0;
    for (let i = c0; i < c0 + 16384; i += 2) s += (x[i + l] ?? 0) * y[i];
    if (s > best) {
      best = s;
      lag = l;
    }
  }
  return { mp3: mp3.replace(location.origin, ''), lagSamples: lag, decodedSeconds: +da.duration.toFixed(4), wavSeconds: +db2.duration.toFixed(4) };
}

/** The player with a fetch that fails, then a missing theme, etc.: what source does each end on. */
async function fallback(base: string, theme: string): Promise<Record<string, unknown>> {
  const ctx = new OfflineAudioContext(2, 44100, 44100);
  const rs = new RecordedSoundtrack(ctx, ctx.destination, { base, lowMemory: false });
  rs.setPiece(styleOf(theme), 1, 1, 'intro', 0);
  const pre = rs.source;
  await rs.preload(theme);
  await new Promise((r) => setTimeout(r, 100));
  rs.tick(0.05);
  return { base, theme, whileLoading: pre, after: rs.source, why: rs.lastFallback, layers: rs.layers.join('+') };
}

(window as unknown as { recTest: unknown }).recTest = { run, fallback, decodeLag };
(window as unknown as { recTestReady: boolean }).recTestReady = true;
