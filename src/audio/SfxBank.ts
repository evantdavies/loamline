import { SFX_RATE, SFX_SETS, SfxSeg } from './sfxSprites';

export type { SfxSeg } from './sfxSprites';

/** A decoded sprite and its segments. */
export interface SfxSprite {
  buf: AudioBuffer;
  segs: Record<string, SfxSeg[]>;
}

/**
 * Loads the recorded sound bundles (tools/sfx/build.mjs packs each set into one MP3 sprite). Every
 * set is fetched and decoded at most once; a failure (offline and not cached, or a browser that
 * cannot decode it) resolves to null and the caller keeps its synthesized fallback. Loading never
 * blocks anything: callers start with the synth and switch when the promise resolves.
 */
export class SfxBank {
  private loads = new Map<string, Promise<SfxSprite | null>>();
  private ready = new Map<string, SfxSprite>();
  /** How many network fetches were started, per set (tests check each file is fetched once). */
  public readonly fetches: Record<string, number> = {};

  constructor(
    private readonly ctx: BaseAudioContext,
    private readonly fetchBytes: (url: string) => Promise<ArrayBuffer> = defaultFetch
  ) {}

  public has(set: string): boolean {
    return set in SFX_SETS;
  }

  /** The decoded set if it is ready now. */
  public get(set: string): SfxSprite | null {
    return this.ready.get(set) ?? null;
  }

  public load(set: string): Promise<SfxSprite | null> {
    const known = this.loads.get(set);
    if (known) return known;
    const def = SFX_SETS[set];
    if (!def) return Promise.resolve(null);
    this.fetches[set] = (this.fetches[set] ?? 0) + 1;
    const p = this.fetchBytes(def.file)
      .then((bytes) => decode(this.ctx, bytes))
      .then((buf) => {
        const sprite = { buf, segs: def.segs };
        this.ready.set(set, sprite);
        return sprite;
      })
      .catch((err: unknown) => {
        // Offline before the file was ever cached is expected: stay on the synth quietly. Anything
        // else is worth a note, but never an error that stops a ride.
        if (typeof navigator === 'undefined' || navigator.onLine !== false) console.warn(`sfx ${set}: ${err instanceof Error ? err.message : String(err)}`);
        return null;
      });
    this.loads.set(set, p);
    return p;
  }
}

/** Seconds of a segment: loop region or one-shot bounds in the decoded buffer. */
export function segStart(seg: SfxSeg): number {
  return seg.at / SFX_RATE;
}

export function segDur(seg: SfxSeg): number {
  return seg.len / SFX_RATE;
}

function defaultFetch(url: string): Promise<ArrayBuffer> {
  // File names carry a content hash, so the HTTP cache (and the service worker) may answer freely.
  return fetch(url).then((r) => {
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.arrayBuffer();
  });
}

/** decodeAudioData, promise form where available and the callback form for older Safari. */
function decode(ctx: BaseAudioContext, bytes: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise<AudioBuffer>((resolve, reject) => {
    let settled = false;
    const ok = (b: AudioBuffer): void => {
      if (!settled) {
        settled = true;
        resolve(b);
      }
    };
    const fail = (e: unknown): void => {
      if (!settled) {
        settled = true;
        reject(e instanceof Error ? e : new Error('decode failed'));
      }
    };
    try {
      const p = ctx.decodeAudioData(bytes, ok, fail) as Promise<AudioBuffer> | undefined;
      if (p && typeof p.then === 'function') p.then(ok, fail);
    } catch (e) {
      fail(e);
    }
  });
}
