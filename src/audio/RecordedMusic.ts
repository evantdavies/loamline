/**
 * The recorded soundtrack: loops prepared by tools/music/prepare.mjs (public/music/), played as up
 * to four sample-locked layers (drums, bass, harmony, lead) or as one full mix, and driven by the
 * same game state as the generated score.
 *
 * It wraps a MusicEngine. Over a recording that engine runs in `ornamentsOnly` mode, retuned to the
 * track's measured tempo and key and aligned to its bars, so the landing hits, split stingers, trick
 * ornaments, line flourish, riser and finish cadence still play, in key and on the beat. For a theme
 * the manifest lacks, or whose files fail to load or decode, the engine plays the full generated score
 * instead, silently.
 *
 *   take sources ─> take gain ─> role level (bar-quantised) ─> role air ─> track gain ─┐
 *   mix ─> air high-pass ─> low-pass (intro, intensity, crash, pause) ─> state gain ─> volume ─> out
 *
 * Memory: decoded audio is 32-bit float. Four stereo stems of 40 s at 48 kHz is ~60 MB, so phones and
 * low-memory devices load only the `full` file, desktop decodes stems only within STEM_BUDGET, and at
 * most two decoded tracks are kept (the menu's and the current trail's).
 */
import { MusicEngine, MusicFeed, MusicPhase, MusicPlayer, MusicStats } from './MusicEngine';
import type { ModeName, MusicStyle } from './MusicScore';

type Role = 'drums' | 'bass' | 'harmony' | 'lead';
const ROLES: Role[] = ['drums', 'bass', 'harmony', 'lead'];
/** Intensity at which each recorded layer enters (harmony is always there). */
const ENTER: Record<Role, number> = { harmony: 0, bass: 0.16, drums: 0.45, lead: 0.7 };
const HYST = 0.08;
const THEMES = ['meadow', 'mesa', 'forest', 'quarry', 'autumn', 'night', 'alpine', 'coast', 'winter', 'menu', 'garage'];
/** Most decoded bytes one track's stems may take on desktop; beyond it, the full file. */
export const STEM_BUDGET = 96 * 1024 * 1024;
const KEEP_TRACKS = 2;

export interface ThemeEntry {
  version: number;
  bpm: number;
  bars: number;
  key: { root: number; mode: 'major' | 'minor'; overlays: 'full' | 'fifths' | 'none' };
  /** Files are periodic extensions of the loop: decoder start offsets cannot break the seam. */
  periodic: boolean;
  loop: { start: number; end: number; seconds: number };
  fileSeconds: number;
  codec: string;
  gain: number;
  files: { full: string } & Partial<Record<Role, string>>;
}

export interface RecordedOptions {
  /** URL of the music folder, ending in '/'. */
  base: string;
  /** Phones and low-memory devices: never decode stems. */
  lowMemory: boolean;
  /** Called with the key the chimes should use (pitch class 0-11, minor?, which notes are safe). */
  onKey?: (pitchClass: number, minor: boolean, overlays: 'full' | 'fifths' | 'none') => void;
  /** How long a piece waits for its recording before falling back to the generated score (s). */
  waitSeconds?: number;
  /** Fetch override (tests). */
  fetchBytes?: (url: string) => Promise<ArrayBuffer>;
}

interface Track {
  theme: string;
  entry: ThemeEntry;
  layered: boolean;
  buffers: Partial<Record<Role | 'full', AudioBuffer>>;
  bytes: number;
  /** Seconds of encoder priming found at the start of the decoded audio. */
  pad: number;
}

interface Chain {
  track: Track;
  trackGain: GainNode;
  level: Partial<Record<Role | 'full', GainNode>>;
  air: Partial<Record<Role | 'full', GainNode>>;
  take: { gains: GainNode[]; srcs: AudioBufferSourceNode[] } | null;
  /** Audio time at which the loop start was (or would have been) at bar 1: the grid origin. */
  alignT: number;
}

const okPath = (p: unknown): p is string => typeof p === 'string' && /^[a-z]+\/[A-Za-z0-9_.-]+$/.test(p) && !p.includes('..');
const num = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

/** Validate one manifest entry (the manifest is a static file, but never trust a fetched file). */
export function validEntry(e: unknown): ThemeEntry | null {
  if (!e || typeof e !== 'object') return null;
  const o = e as Record<string, unknown>;
  const loop = o.loop as Record<string, unknown> | undefined;
  const key = o.key as Record<string, unknown> | undefined;
  const files = o.files as Record<string, unknown> | undefined;
  if (!num(o.bpm, 30, 250) || !num(o.bars, 1, 256) || !loop || !key || !files) return null;
  if (!num(loop.start, 0, 30) || !num(loop.end, 1, 600) || (loop.end as number) - (loop.start as number) < 2) return null;
  if (!num(o.fileSeconds, loop.end as number, 700)) return null;
  if (!num(key.root, 0, 11) || (key.mode !== 'major' && key.mode !== 'minor')) return null;
  if (!okPath(files.full)) return null;
  const out: ThemeEntry = {
    version: num(o.version, 0, 1e9) ? Math.floor(o.version as number) : 0,
    bpm: o.bpm as number,
    bars: Math.round(o.bars as number),
    key: {
      root: Math.round(key.root as number),
      mode: key.mode as 'major' | 'minor',
      // An entry without the field predates the check: the root and fifth are the safe choice.
      overlays: key.overlays === 'full' || key.overlays === 'none' ? key.overlays : 'fifths',
    },
    periodic: o.periodic === true,
    loop: { start: loop.start as number, end: loop.end as number, seconds: (loop.end as number) - (loop.start as number) },
    fileSeconds: o.fileSeconds as number,
    codec: typeof o.codec === 'string' ? o.codec : 'wav',
    gain: num(o.gain, 0, 8) ? (o.gain as number) : 1,
    files: { full: files.full as string },
  };
  for (const r of ROLES) if (okPath(files[r])) out.files[r] = files[r] as string;
  return out;
}

export class RecordedSoundtrack implements MusicPlayer {
  private readonly ctx: BaseAudioContext;
  private readonly gen: MusicEngine;
  private readonly opts: RecordedOptions;
  private readonly out: GainNode;
  private readonly stateGain: GainNode;
  private readonly lp: BiquadFilterNode;
  private readonly hp: BiquadFilterNode;
  private readonly mix: GainNode;

  private manifest: Promise<Record<string, ThemeEntry>> | null = null;
  private manifestState: 'none' | 'loading' | 'ok' | 'failed' = 'none';
  private entries: Record<string, ThemeEntry> = {};
  private tracks = new Map<string, Promise<Track>>();
  private resolved = new Map<string, Track>();
  private chain: Chain | null = null;
  private want: { style: MusicStyle; seed: number; variation: number; token: number } | null = null;
  private token = 0;
  private pending: { token: number; deadline: number; ready: Track | null; failed: boolean } | null = null;
  private src: 'generated' | 'recorded-stems' | 'recorded-full' | 'loading' = 'generated';
  private roles = new Set<Role>(['harmony']);
  private nextBarT = 0;
  private crashed = false;
  private paused = false;
  private suspended = false;
  private volume = 0.5;
  private lastNow = 0;
  private sent = new Map<AudioParam, number>();
  private fullLevel = 1;
  private disposed = false;
  /** Decoded bytes currently held (memory check). */
  public decodedBytes = 0;
  public peakDecodedBytes = 0;
  /** Why the last piece fell back to the generated score, if it did. */
  public lastFallback = '';

  constructor(ctx: BaseAudioContext, destination: AudioNode, opts: RecordedOptions) {
    this.ctx = ctx;
    this.opts = opts;
    this.gen = new MusicEngine(ctx, destination);
    this.out = ctx.createGain();
    this.out.gain.value = this.volume;
    this.out.connect(destination);
    this.stateGain = ctx.createGain();
    this.lp = ctx.createBiquadFilter();
    this.lp.type = 'lowpass';
    this.lp.frequency.value = 18000;
    this.lp.Q.value = 0.5;
    this.hp = ctx.createBiquadFilter();
    this.hp.type = 'highpass';
    this.hp.frequency.value = 25;
    this.hp.Q.value = 0.6;
    this.mix = ctx.createGain();
    this.mix.connect(this.hp);
    this.hp.connect(this.lp);
    this.lp.connect(this.stateGain);
    this.stateGain.connect(this.out);
  }

  // =============================================================================================
  // MusicPlayer

  public get lookahead(): number {
    return this.gen.lookahead;
  }
  public set lookahead(v: number) {
    this.gen.lookahead = v;
  }
  public get stats(): MusicStats {
    return this.gen.stats;
  }
  public get currentPhase(): MusicPhase {
    return this.gen.currentPhase;
  }
  public get currentStyle(): MusicStyle | null {
    return this.gen.currentStyle;
  }
  public get currentIntensity(): number {
    return this.gen.currentIntensity;
  }
  public get layers(): string[] {
    if (!this.chain) return this.gen.layers;
    return this.chain.track.layered ? ROLES.filter((r) => this.roles.has(r)) : ['full'];
  }
  public get source(): string {
    return this.src;
  }

  public setVolume(v: number, now: number): void {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
    this.gen.setVolume(this.volume, now);
    if (!this.suspended) this.out.gain.setTargetAtTime(this.volume, now, 0.08);
  }

  /** Fetch and decode a theme's recording ahead of time (tests; warming the next trail). */
  public async preload(theme: string): Promise<boolean> {
    try {
      await this.loadTrack(theme);
      return true;
    } catch {
      return false;
    }
  }

  public setPiece(style: MusicStyle, seed: number, variation: number, phase: MusicPhase, now: number): void {
    this.lastNow = now;
    const token = ++this.token;
    this.want = { style, seed, variation, token };
    this.crashed = false;
    const theme = style.id;
    if (!THEMES.includes(theme) || this.manifestState === 'failed' || (this.manifestState === 'ok' && !this.entries[theme])) {
      this.useGenerated(phase, now, this.manifestState === 'failed' ? 'no manifest' : 'theme not in manifest');
      return;
    }
    const ready = this.resolved.get(theme);
    if (ready) {
      this.pending = null;
      this.startRecorded(ready, phase, now);
      return;
    }
    // Wait (silently, ornaments only) for the recording; fall back if it fails or takes too long.
    this.fadeChain(now);
    this.gen.ornamentsOnly = true;
    this.gen.setPiece(style, seed, variation, phase, now);
    this.src = 'loading';
    const p = { token, deadline: now + (this.opts.waitSeconds ?? 3), ready: null as Track | null, failed: false };
    this.pending = p;
    this.loadTrack(theme).then(
      (t) => {
        if (this.pending === p) p.ready = t;
      },
      (err) => {
        if (this.pending === p) p.failed = true;
        this.lastFallback = String(err instanceof Error ? err.message : err);
      },
    );
  }

  public go(now: number): void {
    this.gen.go(now);
    this.crashed = false;
    const c = this.chain;
    if (!c) return;
    const T = this.gen.gridOrigin;
    c.alignT = T;
    this.startTake(c, T, 0);
    this.nextBarT = T;
    this.decideRoles(T, true);
  }

  public setPaused(p: boolean, now: number): void {
    this.paused = p;
    this.gen.setPaused(p, now);
  }

  public crash(now: number): void {
    this.gen.crash(now);
    const c = this.chain;
    if (!c || this.crashed) return;
    this.crashed = true;
    // The stumble: the recording sags in pitch like a slowing tape, drums and lead drop out.
    for (const s of c.take?.srcs ?? []) {
      s.playbackRate.cancelScheduledValues(now);
      s.playbackRate.setValueAtTime(1, now);
      s.playbackRate.setTargetAtTime(0.86, now, 0.25);
    }
    if (c.track.layered) {
      this.setRole(c, 'drums', 0, now, 0.12);
      this.setRole(c, 'lead', 0, now, 0.12);
      this.setRole(c, 'bass', 0, now + 0.5, 0.3);
      this.roles = new Set<Role>(['harmony']);
    }
  }

  public recover(now: number): void {
    this.gen.recover(now);
    const c = this.chain;
    if (!c || !this.crashed) return;
    this.crashed = false;
    // Back on the beat the music would have reached had nothing happened.
    const beat = 60 / c.track.entry.bpm;
    const T = c.alignT + Math.ceil((now + 0.03 - c.alignT) / beat) * beat;
    const loopLen = c.track.entry.loop.seconds;
    const offset = (((T - c.alignT) % loopLen) + loopLen) % loopLen;
    this.startTake(c, T, offset);
    this.decideRoles(T, true);
    const bar = beat * 4;
    this.nextBarT = c.alignT + Math.ceil((T + 0.001 - c.alignT) / bar) * bar;
  }

  public landing(quality: 'stomped' | 'clean' | 'sketchy', banked: number, airTime: number, now: number): void {
    this.gen.landing(quality, banked, airTime, now);
  }
  public trick(name: string, now: number): void {
    this.gen.trick(name, now);
  }
  public lineFlourish(points: number, now: number): void {
    this.gen.lineFlourish(points, now);
  }
  public checkpoint(ahead: boolean | null, now: number): void {
    this.gen.checkpoint(ahead, now);
  }

  /** The cadence is the engine's; the recording bows out under its dominant chord. */
  public finish(medal: boolean, now: number): void {
    this.gen.finish(medal, now);
    if (this.chain) this.fadeChain(now, 0.09);
  }

  public update(now: number, dt: number, feed: MusicFeed): void {
    this.lastNow = now;
    this.gen.update(now, dt, feed);
    const c = this.chain;
    if (!c) return;
    const phase = this.gen.currentPhase;
    const I = this.gen.currentIntensity;
    const a = this.gen.currentAir;
    const layered = c.track.layered;
    // Air: bass and drums drop away and the low end opens up, as in the generated score.
    if (layered) {
      this.setParam(c.air.bass!.gain, 1 - 0.92 * a, now, 0.06, 0.01);
      this.setParam(c.air.drums!.gain, 1 - 0.6 * a, now, 0.06, 0.01);
      this.setParam(c.air.harmony!.gain, 1 + 0.15 * a, now, 0.06, 0.01);
    }
    this.setParam(this.hp.frequency, 25 + (layered ? 340 : 420) * a, now, 0.06, 4);
    let lp = 18000;
    let gain = 1;
    if (phase === 'intro') lp = layered ? 900 : 700;
    else if (phase === 'countdown') {
      const k = feed.countdownLeft === null ? 0 : 1 - Math.max(0, Math.min(1, feed.countdownLeft / 4));
      lp = 1200 + 4800 * k * k;
    } else if (!layered) {
      // One full mix: the layers become a filter and a level.
      lp = 500 * Math.pow(36, Math.max(0, Math.min(1, I)));
      this.fullLevel = 0.62 + 0.38 * I;
    }
    if (this.crashed) {
      lp = Math.min(lp, 420);
      gain = 0.5;
    }
    if (this.paused) {
      lp = Math.min(lp, 650);
      gain = Math.min(gain, 0.38);
    }
    if (!layered && c.level.full) this.setParam(c.level.full.gain, phase === 'play' ? this.fullLevel : 0.7, now, 0.2, 0.01);
    this.setParam(this.lp.frequency, lp, now, this.crashed || this.paused ? 0.15 : 0.12, 20);
    this.setParam(this.stateGain.gain, gain, now, 0.15, 0.01);
  }

  public tick(now: number): void {
    this.lastNow = now;
    this.gen.tick(now);
    const p = this.pending;
    if (p && this.want && p.token === this.want.token) {
      if (p.ready) {
        this.pending = null;
        this.startRecorded(p.ready, this.gen.currentPhase, now);
      } else if (p.failed || now > p.deadline) {
        this.pending = null;
        this.useGenerated(this.gen.currentPhase, now, p.failed ? this.lastFallback || 'load failed' : 'load timed out');
      }
    }
    const c = this.chain;
    if (!c || this.gen.currentPhase !== 'play') return;
    const bar = (240 / c.track.entry.bpm);
    let guard = 0;
    while (this.nextBarT < now + Math.max(0.2, this.gen.lookahead) && guard++ < 8) {
      if (this.nextBarT >= now - 0.05) this.decideRoles(this.nextBarT, false);
      this.nextBarT += bar;
    }
  }

  public suspend(now: number): void {
    this.suspended = true;
    this.gen.suspend(now);
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, 0.08);
  }

  public resume(now: number): void {
    this.suspended = false;
    this.gen.resume(now);
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(this.volume, now + 0.05, 0.15);
  }

  public dispose(now: number): void {
    this.disposed = true;
    this.gen.dispose(now);
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, 0.05);
    this.fadeChain(now, 0.03);
    this.tracks.clear();
    this.resolved.clear();
    this.decodedBytes = 0;
    setTimeout(() => {
      this.mix.disconnect();
      this.out.disconnect();
    }, 600);
  }

  // =============================================================================================
  // Loading

  private fetchBytes(url: string): Promise<ArrayBuffer> {
    if (this.opts.fetchBytes) return this.opts.fetchBytes(url);
    return fetch(url, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return r.arrayBuffer();
    });
  }

  /** The manifest, fetched once. A missing or broken manifest means generated music everywhere. */
  public loadManifest(): Promise<Record<string, ThemeEntry>> {
    if (!this.manifest) {
      this.manifestState = 'loading';
      this.manifest = this.fetchBytes(this.opts.base + 'manifest.json')
        .then((buf) => {
          const m = JSON.parse(new TextDecoder().decode(buf)) as { themes?: Record<string, unknown> };
          const out: Record<string, ThemeEntry> = {};
          if (m && typeof m === 'object' && m.themes && typeof m.themes === 'object') {
            for (const t of THEMES) {
              const e = validEntry(m.themes[t]);
              if (e) out[t] = e;
            }
          }
          this.entries = out;
          this.manifestState = 'ok';
          return out;
        })
        .catch((err) => {
          this.manifestState = 'failed';
          throw err;
        });
    }
    return this.manifest;
  }

  private loadTrack(theme: string): Promise<Track> {
    let p = this.tracks.get(theme);
    if (!p) {
      p = this.loadManifest().then((entries) => {
        const e = entries[theme];
        if (!e) throw new Error(`${theme}: not in manifest`);
        return this.decodeTrack(theme, e);
      });
      this.tracks.set(theme, p);
      p.then(
        (t) => {
          if (this.disposed) return;
          this.resolved.set(theme, t);
          this.evict(theme);
        },
        () => this.tracks.delete(theme),
      );
    }
    return p;
  }

  private async decodeTrack(theme: string, e: ThemeEntry): Promise<Track> {
    const sr = this.ctx.sampleRate;
    const stemRoles = ROLES.filter((r) => e.files[r]);
    const stemBytes = stemRoles.length * e.fileSeconds * sr * 2 * 4;
    const useStems = !this.opts.lowMemory && stemRoles.length >= 2 && stemBytes <= STEM_BUDGET;
    const decode = async (path: string): Promise<AudioBuffer> => {
      const bytes = await this.fetchBytes(`${this.opts.base}${path}?v=${e.version}`);
      const buf = await this.ctx.decodeAudioData(bytes);
      if (buf.duration < e.loop.end - 0.01) throw new Error(`${path}: decoded ${buf.duration.toFixed(2)} s, loop ends at ${e.loop.end.toFixed(2)} s`);
      return buf;
    };
    let buffers: Track['buffers'] = {};
    let layered = false;
    if (useStems) {
      try {
        const bufs = await Promise.all(stemRoles.map((r) => decode(e.files[r]!)));
        stemRoles.forEach((r, i) => (buffers[r] = bufs[i]));
        layered = true;
      } catch {
        buffers = {};
      }
    }
    if (!layered) buffers.full = await decode(e.files.full);
    const any = Object.values(buffers)[0]!;
    // Periodic files need no correction for a decoder's start offset. For older, non-periodic AAC
    // files, AAC without an edit list keeps the encoder's 2112-sample priming at the start.
    const extra = any.duration - e.fileSeconds;
    const pad = !e.periodic && e.codec === 'aac' && extra > 0.03 && extra < 0.12 ? 2112 / any.sampleRate : 0;
    let bytes = 0;
    for (const b of Object.values(buffers)) bytes += b!.length * b!.numberOfChannels * 4;
    return { theme, entry: e, layered, buffers, bytes, pad };
  }

  /** Keep the most recent KEEP_TRACKS decoded tracks (always the one playing). */
  private evict(latest: string): void {
    const keep = new Set<string>([latest]);
    if (this.chain) keep.add(this.chain.track.theme);
    const order = [...this.resolved.keys()].reverse();
    for (const t of order) if (keep.size < KEEP_TRACKS) keep.add(t);
    for (const t of [...this.resolved.keys()]) {
      if (!keep.has(t)) {
        this.resolved.delete(t);
        this.tracks.delete(t);
      }
    }
    this.decodedBytes = [...this.resolved.values()].reduce((a, t) => a + t.bytes, 0);
    this.peakDecodedBytes = Math.max(this.peakDecodedBytes, this.decodedBytes);
    // Re-insert so the map's order is least-recently-used first.
    const t = this.resolved.get(latest);
    if (t) {
      this.resolved.delete(latest);
      this.resolved.set(latest, t);
    }
  }

  // =============================================================================================
  // Playing

  private useGenerated(phase: MusicPhase, now: number, why: string): void {
    const w = this.want;
    if (!w) return;
    this.lastFallback = why;
    this.fadeChain(now);
    this.gen.ornamentsOnly = false;
    this.gen.overlayMode = 'full';
    this.gen.setPiece(w.style, w.seed, w.variation, phase === 'cadence' ? 'post' : phase, now);
    this.src = 'generated';
    const minor = w.style.mode === 'dorian' || w.style.mode === 'aeolian';
    this.opts.onKey?.(w.style.root % 12, minor, 'full');
  }

  private startRecorded(t: Track, phase: MusicPhase, now: number): void {
    const w = this.want;
    if (!w) return;
    const e = t.entry;
    const mode: ModeName = e.key.mode === 'minor' ? 'aeolian' : 'major';
    const style: MusicStyle = { ...w.style, bpm: e.bpm, root: 36 + e.key.root, mode };
    this.fadeChain(now);
    this.gen.ornamentsOnly = true;
    this.gen.overlayMode = e.key.overlays;
    const ph = phase === 'cadence' ? 'post' : phase;
    this.gen.setPiece(style, w.seed, w.variation, ph, now);
    this.src = t.layered ? 'recorded-stems' : 'recorded-full';
    this.opts.onKey?.(e.key.root, e.key.mode === 'minor', e.key.overlays);
    this.resolved.delete(t.theme);
    this.resolved.set(t.theme, t);
    if (ph === 'post') return;
    const T = this.gen.gridOrigin;
    const c = this.buildChain(t, T);
    this.chain = c;
    this.startTake(c, T, 0);
    this.roles = new Set<Role>(['harmony']);
    this.nextBarT = T;
    if (ph === 'play') this.decideRoles(T, true);
    else if (t.layered) {
      // Before the gate: the harmony alone (countdown adds the bass), filtered by update().
      for (const r of ROLES) this.setRole(c, r, r === 'harmony' || (ph === 'countdown' && r === 'bass') ? 1 : 0, T, 0.05);
      if (ph === 'countdown') this.roles.add('bass');
    }
  }

  private buildChain(t: Track, T: number): Chain {
    const ctx = this.ctx;
    const trackGain = ctx.createGain();
    trackGain.gain.value = 0;
    trackGain.gain.setValueAtTime(0, Math.max(this.lastNow, T - 0.01));
    trackGain.gain.setTargetAtTime(t.entry.gain, T, 0.06);
    trackGain.connect(this.mix);
    const level: Chain['level'] = {};
    const air: Chain['air'] = {};
    const names: Array<Role | 'full'> = t.layered ? ROLES.filter((r) => t.buffers[r]) : ['full'];
    for (const r of names) {
      const lv = ctx.createGain();
      lv.gain.value = r === 'harmony' || r === 'full' ? 1 : 0;
      const ag = ctx.createGain();
      lv.connect(ag);
      ag.connect(trackGain);
      level[r] = lv;
      air[r] = ag;
    }
    // Roles the track lacks still get (unconnected) nodes so the per-frame code stays simple.
    for (const r of ROLES) {
      if (!air[r]) air[r] = ctx.createGain();
      if (!level[r]) level[r] = ctx.createGain();
    }
    this.sent.clear();
    return { track: t, trackGain, level, air, take: null, alignT: T };
  }

  /** Start all layers together at time T, `offset` seconds into the loop; crossfade out the old take. */
  private startTake(c: Chain, T: number, offset: number): void {
    const ctx = this.ctx;
    T = Math.max(T, this.lastNow);
    const e = c.track.entry;
    const old = c.take;
    if (old) {
      for (const g of old.gains) {
        // An explicit start point: cancelAndHoldAtTime adds none when T is past every event, and the
        // ramp would then run from the take's fade-in (seconds earlier) instead of from T.
        g.gain.cancelScheduledValues(T);
        g.gain.setValueAtTime(1, T);
        g.gain.linearRampToValueAtTime(0, T + 0.015);
      }
      for (const s of old.srcs) s.stop(T + 0.05);
      if (old.srcs.length) old.srcs[0].addEventListener('ended', () => old.gains.forEach((g) => g.disconnect()));
    }
    const take = { gains: [] as GainNode[], srcs: [] as AudioBufferSourceNode[] };
    const loopStart = e.loop.start + c.track.pad;
    const loopEnd = e.loop.end + c.track.pad;
    for (const [r, buf] of Object.entries(c.track.buffers) as Array<[Role | 'full', AudioBuffer]>) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = loopStart;
      src.loopEnd = loopEnd;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setValueAtTime(0, T);
      g.gain.linearRampToValueAtTime(1, T + (old ? 0.015 : 0.005));
      src.connect(g);
      g.connect(c.level[r]!);
      src.start(T, loopStart + offset);
      take.gains.push(g);
      take.srcs.push(src);
    }
    c.take = take;
  }

  private fadeChain(now: number, tc = 0.12): void {
    const c = this.chain;
    if (!c) return;
    this.chain = null;
    const g = c.trackGain.gain;
    if (typeof g.cancelAndHoldAtTime === 'function') g.cancelAndHoldAtTime(now);
    else g.cancelScheduledValues(now);
    g.setTargetAtTime(0, now, tc);
    const srcs = c.take?.srcs ?? [];
    for (const s of srcs) {
      try {
        s.stop(now + tc * 8);
      } catch {
        // already stopped
      }
    }
    // Release the chain on the audio clock (when its sources end), never on a wall-clock timer: an
    // offline render runs far from real time.
    if (srcs.length) srcs[0].addEventListener('ended', () => c.trackGain.disconnect());
    else c.trackGain.disconnect();
  }

  private setRole(c: Chain, r: Role, v: number, t: number, tc: number): void {
    const n = c.level[r];
    if (!n) return;
    n.gain.setTargetAtTime(v, Math.max(t, this.lastNow), tc);
  }

  /** Layers in order with the intensity, decided on bar lines (or at once when `now`). */
  private decideRoles(t: number, immediate: boolean): void {
    const c = this.chain;
    if (!c || !c.track.layered || this.gen.currentPhase !== 'play') return;
    const I = this.gen.currentIntensity;
    const want = new Set<Role>(['harmony']);
    if (!this.crashed) {
      let gap = false;
      for (const r of ['bass', 'drums', 'lead'] as Role[]) {
        const on = this.roles.has(r) ? I > ENTER[r] - HYST : I >= ENTER[r];
        if (!gap && on && c.track.buffers[r]) want.add(r);
        else if (c.track.buffers[r]) gap = true;
      }
    }
    for (const r of ROLES) {
      const on = want.has(r);
      if (immediate || on !== this.roles.has(r)) this.setRole(c, r, on ? 1 : 0, t, on ? 0.03 : 0.25);
    }
    this.roles = want;
  }

  private setParam(p: AudioParam, v: number, now: number, tc: number, eps: number): void {
    const last = this.sent.get(p);
    if (last !== undefined && Math.abs(last - v) < eps) return;
    this.sent.set(p, v);
    p.setTargetAtTime(v, now, tc);
  }
}
