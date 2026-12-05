/**
 * A small synchronous deflate-raw (RFC 1951) compressor: LZ77 over a 32 KB window, one block with
 * the fixed Huffman codes. A run's proof has to be ready the moment the rider crosses the line (the
 * finish card asks for it straight away), and `CompressionStream` only answers asynchronously; the
 * output is ordinary deflate-raw, inflated with `DecompressionStream('deflate-raw')` anywhere.
 * Pure: no DOM.
 */

const WSIZE = 32768;
const HBITS = 15;
const HSIZE = 1 << HBITS;
const MAX_CHAIN = 48;
const MIN_MATCH = 3;
const MAX_MATCH = 258;

const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DEXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];

const reverse = (code: number, len: number): number => {
  let r = 0;
  for (let i = 0; i < len; i++) r = (r << 1) | ((code >> i) & 1);
  return r;
};

/** Fixed literal / length codes, bit-reversed for the LSB-first stream, and their lengths. */
const LIT_CODE = new Uint16Array(288);
const LIT_LEN = new Uint8Array(288);
for (let i = 0; i < 288; i++) {
  let code: number;
  let len: number;
  if (i < 144) [code, len] = [0x30 + i, 8];
  else if (i < 256) [code, len] = [0x190 + i - 144, 9];
  else if (i < 280) [code, len] = [i - 256, 7];
  else [code, len] = [0xc0 + i - 280, 8];
  LIT_CODE[i] = reverse(code, len);
  LIT_LEN[i] = len;
}
const DIST_CODE = new Uint8Array(30);
for (let i = 0; i < 30; i++) DIST_CODE[i] = reverse(i, 5);
/** Length (3..258) -> length code index (0..28). */
const LEN_INDEX = new Uint8Array(MAX_MATCH + 1);
for (let k = 0; k < LBASE.length; k++) {
  const end = k + 1 < LBASE.length ? LBASE[k + 1] : MAX_MATCH + 1;
  for (let l = LBASE[k]; l < end && l <= MAX_MATCH; l++) LEN_INDEX[l] = k;
}
LEN_INDEX[MAX_MATCH] = 28;
/** Distance (1..32768) -> distance code (0..29). */
const DIST_INDEX = new Uint8Array(WSIZE + 1);
for (let k = 0; k < DBASE.length; k++) {
  const end = k + 1 < DBASE.length ? DBASE[k + 1] : WSIZE + 1;
  for (let d = DBASE[k]; d < end; d++) DIST_INDEX[d] = k;
}

class BitWriter {
  public buf: Uint8Array;
  public pos = 0;
  private acc = 0;
  private n = 0;
  constructor(size: number) {
    this.buf = new Uint8Array(Math.max(64, size));
  }
  /** Write the low `len` bits of `v`, least significant first. */
  bits(v: number, len: number): void {
    this.acc |= v << this.n;
    this.n += len;
    while (this.n >= 8) {
      if (this.pos >= this.buf.length) this.grow();
      this.buf[this.pos++] = this.acc & 255;
      this.acc >>>= 8;
      this.n -= 8;
    }
  }
  finish(): Uint8Array {
    if (this.n > 0) {
      if (this.pos >= this.buf.length) this.grow();
      this.buf[this.pos++] = this.acc & 255;
      this.acc = 0;
      this.n = 0;
    }
    return this.buf.slice(0, this.pos);
  }
  private grow(): void {
    const b = new Uint8Array(this.buf.length * 2);
    b.set(this.buf);
    this.buf = b;
  }
}

/** Compress `data` as deflate-raw (one fixed-Huffman block). */
export function deflateRawSync(data: Uint8Array): Uint8Array {
  const n = data.length;
  const out = new BitWriter((n >> 1) + 64);
  out.bits(1, 1); // BFINAL
  out.bits(1, 2); // BTYPE 01: fixed Huffman
  const head = new Int32Array(HSIZE).fill(-1);
  const prev = new Int32Array(WSIZE);
  const hash = (p: number): number => ((data[p] << 10) ^ (data[p + 1] << 5) ^ data[p + 2]) & (HSIZE - 1);
  const insert = (p: number): void => {
    if (p + 2 >= n) return;
    const h = hash(p);
    prev[p & (WSIZE - 1)] = head[h];
    head[h] = p;
  };
  const literal = (b: number): void => out.bits(LIT_CODE[b], LIT_LEN[b]);
  let i = 0;
  while (i < n) {
    let bestLen = 0;
    let bestDist = 0;
    if (i + 2 < n) {
      const maxLen = Math.min(MAX_MATCH, n - i);
      let cand = head[hash(i)];
      let chain = MAX_CHAIN;
      while (cand >= 0 && i - cand <= WSIZE && chain-- > 0) {
        if (data[cand + bestLen] === data[i + bestLen] && data[cand] === data[i]) {
          let l = 0;
          while (l < maxLen && data[cand + l] === data[i + l]) l++;
          if (l > bestLen) {
            bestLen = l;
            bestDist = i - cand;
            if (l === maxLen) break;
          }
        }
        cand = prev[cand & (WSIZE - 1)];
      }
    }
    if (bestLen >= MIN_MATCH) {
      const li = LEN_INDEX[bestLen];
      const sym = 257 + li;
      out.bits(LIT_CODE[sym], LIT_LEN[sym]);
      if (LEXTRA[li]) out.bits(bestLen - LBASE[li], LEXTRA[li]);
      const di = DIST_INDEX[bestDist];
      out.bits(DIST_CODE[di], 5);
      if (DEXTRA[di]) out.bits(bestDist - DBASE[di], DEXTRA[di]);
      for (let k = 0; k < bestLen; k++) insert(i + k);
      i += bestLen;
    } else {
      literal(data[i]);
      insert(i);
      i++;
    }
  }
  out.bits(LIT_CODE[256], LIT_LEN[256]); // end of block
  return out.finish();
}
