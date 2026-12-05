/** Shared mocks for the world-board unit tests. */

export const PLAYER = '0123456789abcdef0123456789abcdef';

/** A localStorage stand-in with an optional quota (key + value characters, like a browser's). */
export class MemStore {
  public data = new Map<string, string>();
  constructor(public quota = Infinity) {}
  get used(): number {
    let n = 0;
    for (const [k, v] of this.data) n += k.length + v.length;
    return n;
  }
  getItem(k: string): string | null {
    return this.data.has(k) ? this.data.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    const before = this.data.get(k);
    const next = this.used - (before !== undefined ? k.length + before.length : 0) + k.length + v.length;
    if (next > this.quota) {
      const e = new Error('QuotaExceededError');
      e.name = 'QuotaExceededError';
      throw e;
    }
    this.data.set(k, String(v));
  }
  removeItem(k: string): void {
    this.data.delete(k);
  }
}

export interface Call {
  url: string;
  init: RequestInit;
}

/** A fetch that records every call and answers with `handler`. */
export function mockFetch(handler: (url: string, init: RequestInit) => Promise<Response>): { fetch: typeof fetch; calls: Call[] } {
  const calls: Call[] = [];
  const fn = (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
    const url = String(input);
    calls.push({ url, init });
    return handler(url, init);
  };
  return { fetch: fn as typeof fetch, calls };
}

export function reply(status: number, body: unknown): Promise<Response> {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));
}
