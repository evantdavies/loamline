/**
 * Integer-only hashing and random numbers for generated trails. Everything here is exact 32-bit
 * integer arithmetic (Math.imul, shifts), so the same seed gives the same sequence on every device,
 * browser and time zone. Never use Math.random in the generator.
 */

/** FNV-1a over the UTF-16 code units of `s`, finished with a murmur3-style avalanche. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return mix32(h);
}

/** Avalanche a 32-bit integer (murmur3 finaliser). */
export function mix32(x: number): number {
  let h = x | 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32). */
export class Rng {
  private a: number;

  constructor(seed: number) {
    this.a = seed >>> 0;
  }

  /** Next raw 32-bit unsigned integer. */
  public u32(): number {
    this.a = (this.a + 0x6d2b79f5) | 0;
    let t = this.a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  /** Integer in [lo, hi] inclusive. */
  public int(lo: number, hi: number): number {
    if (hi <= lo) return lo;
    return lo + (this.u32() % (hi - lo + 1));
  }

  /** True with probability `num / den` (integers, so it is exact). */
  public chance(num: number, den: number): boolean {
    return this.u32() % den < num;
  }

  public pick<T>(items: readonly T[]): T {
    return items[this.u32() % items.length];
  }

  /** Pick a key by integer weight. Zero-weight entries are never chosen. */
  public weighted<T extends string>(weights: Partial<Record<T, number>>): T {
    const keys = (Object.keys(weights) as T[]).filter((k) => (weights[k] ?? 0) > 0);
    let total = 0;
    for (const k of keys) total += weights[k] ?? 0;
    if (total <= 0) return keys[0];
    let r = this.u32() % total;
    for (const k of keys) {
      const w = weights[k] ?? 0;
      if (r < w) return k;
      r -= w;
    }
    return keys[keys.length - 1];
  }
}
