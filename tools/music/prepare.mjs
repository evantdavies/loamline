#!/usr/bin/env node
// Turn a folder of Suno WAVs (one folder per theme) into the game's recorded soundtrack assets:
// a seamless loop of whole phrases, cut identically from the full mix and every stem, stems grouped
// into up to four roles, tempo / bars / key / loudness measured, a manifest, compressed files.
//
//   node tools/music/prepare.mjs <input-folder> [--out public/music] [--themes meadow,night]
//        [--format auto|mp3|aac|wav] [--ffmpeg /path/to/ffmpeg] [--nominal nominal.json] [--keep-wav]
//
// <input-folder>/<theme>/*.wav, theme one of: meadow mesa forest quarry autumn night alpine coast
// winter menu garage. Either one full mix, or a full mix plus stems (Suno's names, or Demucs's
// drums / bass / other / vocals), or stems only (summed for the full file). Pure Node (18+), no
// dependencies; runs on macOS and Linux. Encodes with ffmpeg (MP3) when found, else macOS afconvert
// (AAC), else leaves WAV.
//
// How it works, in order:
//  - Tempo: onset envelope (from the drums stem if there is one), candidate tempos at simple ratios
//    (1, 2, 1/2, 3/2, 2/3, 4/3, 3/4) of the autocorrelation peak, each scored by a windowed comb that
//    tolerates slow drift, then a prior towards the nominal tempo (nominal.json) that decides between
//    related candidates but cannot overrule a clear audio preference.
//  - Bars: a dynamic-programming beat tracker follows the actual (possibly drifting) beat; beat times
//    are smoothed by a local linear fit; downbeats from kick onsets plus chord changes; the phrase
//    grid (4 / 8 bars) from where bar-to-bar novelty peaks.
//  - Loop: whole bars, 20-60 s, preferring 8 or 16 bars then other multiples of 4, starting on a
//    phrase boundary, where the bars around the jump match (chroma and level per bar), the rhythm and
//    waveform line up and the tempo inside the loop is steady. Short crossfade at the seam.
//  - Files are periodic: PRE_S of the loop's end before the loop start, POST_S of its start after the
//    loop end, so a decoder that adds or trims a constant amount at the start of a file only moves
//    the wrap point, never makes the seam audible, and moves every stem together.
//  - Key: root from the bass stem (pitch-class energy weighted to downbeats), major or minor third
//    from the harmony stem relative to that root; margins decide whether the game may play thirds
//    over the track ('full'), only root and fifth ('fifths'), or no pitched overlays ('none').

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, rmSync, existsSync, unlinkSync, openSync, readSync, closeSync } from 'fs';
import { join, basename, extname, resolve, dirname } from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

// ----------------------------------------------------------------------------------- settings

const HERE = dirname(fileURLToPath(import.meta.url));
/** Nominal tempo and requested key per theme (the generated score's). Overridable with --nominal. */
function loadNominal(path) {
  try {
    const m = JSON.parse(readFileSync(path, 'utf8'));
    return m && typeof m === 'object' ? m : {};
  } catch {
    return {};
  }
}
let NOMINAL = loadNominal(join(HERE, 'nominal.json'));
const KNOWN_THEMES = ['meadow', 'mesa', 'forest', 'quarry', 'autumn', 'night', 'alpine', 'coast', 'winter', 'menu', 'garage'];
const LOOP_MIN_S = 20;
const LOOP_MAX_S = 60;
/** Periodic padding: loop end before the loop start, loop start after the loop end. */
const PRE_S = 0.3;
const POST_S = 0.6;
const XFADE_S = 0.012;
/**
 * Loudness target (RMS of the loop, dBFS) at manifest gain 1. The generated score, rendered at its
 * default volume through the limiter, measures about -26.7 dB RMS at full intensity with an output
 * gain of 0.375; the recorded player applies the same output gain, so the loop itself should sit at
 * -26.7 - 20*log10(0.375) = -18.2 dB.
 */
const TARGET_RMS_DB = -18.2;
const FORMAT_VERSION = 2;
const ROLES = ['drums', 'bass', 'harmony', 'lead'];
const PC_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

// ----------------------------------------------------------------------------------- CLI

function parseArgs(argv) {
  const a = { input: null, out: 'public/music', themes: null, format: 'auto', ffmpeg: null, keepWav: false, nominal: null };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--out') a.out = argv[++i];
    else if (v === '--themes') a.themes = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (v === '--format' || v === '--encoder') a.format = argv[++i];
    else if (v === '--ffmpeg') a.ffmpeg = argv[++i];
    else if (v === '--nominal') a.nominal = argv[++i];
    else if (v === '--keep-wav') a.keepWav = true;
    else if (v === '-h' || v === '--help') a.help = true;
    else if (!a.input) a.input = v;
    else throw new Error('unexpected argument ' + v);
  }
  return a;
}

// ----------------------------------------------------------------------------------- WAV

function readWavHeader(buf, name) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') throw new Error(`${name}: not a RIFF/WAVE file`);
  let off = 12;
  let fmt = null;
  let data = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    let size = buf.readUInt32LE(off + 4);
    const body = off + 8;
    if (id === 'fmt ') {
      let format = buf.readUInt16LE(body);
      const channels = buf.readUInt16LE(body + 2);
      const sampleRate = buf.readUInt32LE(body + 4);
      const bits = buf.readUInt16LE(body + 14);
      if (format === 0xfffe && size >= 26) format = buf.readUInt16LE(body + 24);
      fmt = { format, channels, sampleRate, bits };
    } else if (id === 'data') {
      // 0xffffffff: streamed with no length. The caller clips to the real file size.
      data = { offset: body, size };
      break;
    }
    off = body + size + (size & 1);
  }
  if (!fmt || !data) throw new Error(`${name}: missing fmt or data chunk`);
  if (!((fmt.format === 1 && [8, 16, 24, 32].includes(fmt.bits)) || (fmt.format === 3 && [32, 64].includes(fmt.bits)))) {
    throw new Error(`${name}: unsupported WAV encoding (format ${fmt.format}, ${fmt.bits} bit)`);
  }
  const bytes = fmt.bits / 8;
  return { ...fmt, bytes, dataOffset: data.offset, dataSize: data.size, frames: Math.floor(data.size / (bytes * fmt.channels)) };
}

/**
 * A WAV file read on demand: only the header up front, then just the byte ranges asked for, so a
 * dozen four-minute 32-bit stems never sit in memory together.
 */
function openWav(path) {
  const fd = openSync(path, 'r');
  const size = statSync(path).size;
  let headLen = Math.min(size, 1 << 20);
  let h;
  for (;;) {
    const head = Buffer.alloc(headLen);
    readSync(fd, head, 0, headLen, 0);
    try {
      h = readWavHeader(head, basename(path));
      break;
    } catch (err) {
      if (headLen >= size) throw err;
      headLen = size; // the data chunk starts past the first MB (large metadata): read the lot
    }
  }
  // The data chunk's declared length, clipped to what the file really holds (streamed or truncated files).
  h.frames = Math.floor(Math.min(h.dataSize, size - h.dataOffset) / (h.bytes * h.channels));
  return {
    h,
    /** Raw bytes of frames [start, start+count), clipped to the file; returns { buf, first, n }. */
    frames(start, count) {
      const a = Math.max(0, start);
      const b = Math.min(h.frames, start + count);
      if (b <= a) return { buf: Buffer.alloc(0), first: a, n: 0 };
      const fb = h.bytes * h.channels;
      const buf = Buffer.alloc((b - a) * fb);
      readSync(fd, buf, 0, buf.length, h.dataOffset + a * fb);
      return { buf, first: a, n: b - a };
    },
    close() {
      closeSync(fd);
    },
  };
}

function sampleReader(buf, h) {
  const { format, bits } = h;
  if (format === 3) return bits === 32 ? (o) => buf.readFloatLE(o) : (o) => buf.readDoubleLE(o);
  if (bits === 8) return (o) => (buf[o] - 128) / 128;
  if (bits === 16) return (o) => buf.readInt16LE(o) / 32768;
  if (bits === 24) return (o) => buf.readIntLE(o, 3) / 8388608;
  return (o) => buf.readInt32LE(o) / 2147483648;
}

/** Frames [start, start+count) as [left, right] Float32Arrays (mono duplicated; zero outside the file). */
function readStereo(src, start, count) {
  const h = src.h;
  const L = new Float32Array(count);
  const R = new Float32Array(count);
  const { buf, first, n } = src.frames(start, count);
  const rd = sampleReader(buf, h);
  const fb = h.bytes * h.channels;
  for (let j = 0; j < n; j++) {
    const i = first + j - start;
    const o = j * fb;
    L[i] = rd(o);
    R[i] = h.channels > 1 ? rd(o + h.bytes) : L[i];
  }
  return [L, R];
}

/** The whole file as mono, read in blocks. */
function readMono(src) {
  const h = src.h;
  const out = new Float32Array(h.frames);
  const nc = Math.min(2, h.channels);
  const fb = h.bytes * h.channels;
  const block = 1 << 18;
  for (let start = 0; start < h.frames; start += block) {
    const { buf, n } = src.frames(start, block);
    const rd = sampleReader(buf, h);
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let c = 0; c < nc; c++) s += rd(j * fb + c * h.bytes);
      out[start + j] = s / nc;
    }
  }
  return out;
}

function writeWav16(path, L, R, sampleRate) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(n * 4, 40);
  let o = 44;
  let seed = 12345;
  const dither = () => {
    // TPDF dither, deterministic
    seed = (seed * 1103515245 + 12345) >>> 0;
    const a = seed / 4294967296;
    seed = (seed * 1103515245 + 12345) >>> 0;
    return (a + seed / 4294967296 - 1) / 32768;
  };
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round((L[i] + dither()) * 32767))), o);
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round((R[i] + dither()) * 32767))), o + 2);
    o += 4;
  }
  writeFileSync(path, buf);
  return buf.length;
}

// ----------------------------------------------------------------------------------- FFT

const fftCache = new Map();
function fftTables(n) {
  let t = fftCache.get(n);
  if (t) return t;
  const rev = new Uint32Array(n);
  const bitsN = Math.log2(n);
  for (let i = 0; i < n; i++) {
    let r = 0;
    for (let b = 0; b < bitsN; b++) r = (r << 1) | ((i >> b) & 1);
    rev[i] = r;
  }
  const cos = new Float64Array(n / 2);
  const sin = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i++) {
    cos[i] = Math.cos((2 * Math.PI * i) / n);
    sin[i] = -Math.sin((2 * Math.PI * i) / n);
  }
  const win = new Float64Array(n);
  for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
  t = { rev, cos, sin, win };
  fftCache.set(n, t);
  return t;
}

/** Magnitude spectrum (bins 0..n/2) of a Hann-windowed frame of `x` starting at `start`. */
function magSpectrum(x, start, n, re, im, mag) {
  const { rev, cos, sin, win } = fftTables(n);
  for (let i = 0; i < n; i++) {
    const s = start + i;
    re[rev[i]] = s >= 0 && s < x.length ? x[s] * win[i] : 0;
    im[rev[i]] = 0;
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0; j < half; j++) {
        const k = j * step;
        const a = i + j;
        const b = a + half;
        const tr = re[b] * cos[k] - im[b] * sin[k];
        const ti = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
  for (let k = 0; k <= n / 2; k++) mag[k] = Math.hypot(re[k], im[k]);
}

// ----------------------------------------------------------------------------------- analysis

/** Spectral-flux onset envelopes (all bands, and lows for the kick) at 512-sample hops. */
function onsets(x, sr) {
  const n = 2048;
  const hop = 512;
  const frames = Math.max(1, Math.floor((x.length - n) / hop) + 1);
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  const mag = new Float64Array(n / 2 + 1);
  const prev = new Float64Array(n / 2 + 1);
  const top = Math.min(n / 2, Math.round((8000 * n) / sr));
  const lowTop = Math.max(2, Math.round((160 * n) / sr));
  const all = new Float64Array(frames);
  const low = new Float64Array(frames);
  for (let f = 0; f < frames; f++) {
    magSpectrum(x, f * hop, n, re, im, mag);
    let sa = 0;
    let sl = 0;
    for (let k = 1; k <= top; k++) {
      const v = Math.log1p(100 * mag[k]);
      const d = v - prev[k];
      if (d > 0) {
        sa += d;
        if (k <= lowTop) sl += d;
      }
      prev[k] = v;
    }
    all[f] = sa;
    low[f] = sl;
  }
  const norm = (e) => {
    // subtract a moving average (~0.4 s), keep the positive part, scale to 1
    const w = Math.round((0.4 * sr) / hop);
    const out = new Float64Array(e.length);
    let acc = 0;
    for (let i = 0; i < e.length; i++) {
      acc += e[i];
      if (i >= w) acc -= e[i - w];
      out[i] = Math.max(0, e[i] - acc / Math.min(i + 1, w));
    }
    let mx = 0;
    for (const v of out) mx = Math.max(mx, v);
    if (mx > 0) for (let i = 0; i < out.length; i++) out[i] /= mx;
    return out;
  };
  return { all: norm(all), low: norm(low), fps: sr / hop, offset: n / 2 / sr, hop };
}

const interp = (a, p) => {
  if (p < 0 || p >= a.length - 1) return 0;
  const i = Math.floor(p);
  const f = p - i;
  return a[i] * (1 - f) + a[i + 1] * f;
};

/** Best phase-aligned comb response at `bpm` over frames [a, b). */
function combAt(o, a, b, bpm, fps) {
  const p = (60 * fps) / bpm;
  let best = 0;
  for (let ph = 0; ph < p; ph += 0.5) {
    let s = 0;
    let n = 0;
    for (let t = a + ph; t < b; t += p) {
      s += interp(o, t);
      n++;
    }
    if (n && s / n > best) best = s / n;
  }
  return best;
}

/**
 * Beat strength of a tempo, tolerant of slow drift: in 24 s windows, the best comb response within
 * ±2 % of `bpm`, relative to the window's mean onset level; averaged over the windows.
 */
function windowedStrength(o, f0, f1, bpm, fps) {
  const win = Math.round(24 * fps);
  const starts = [];
  if (f1 - f0 <= win) starts.push(f0);
  else for (let w0 = f0; w0 + win <= f1; w0 += Math.round(12 * fps)) starts.push(w0);
  let total = 0;
  const local = [];
  for (const w0 of starts) {
    const w1 = Math.min(f1, w0 + win);
    let m = 0;
    for (let i = w0; i < w1; i++) m += o[i];
    m /= Math.max(1, w1 - w0);
    let best = 0;
    let bestB = bpm;
    for (let b = bpm * 0.98; b <= bpm * 1.02; b += bpm * 0.002) {
      const c = combAt(o, w0, w1, b, fps);
      if (c > best) {
        best = c;
        bestB = b;
      }
    }
    total += m > 0 ? best / m : 0;
    local.push(bestB);
  }
  return { strength: total / starts.length, local };
}

/**
 * Tempo. The autocorrelation peak gives a family of related candidates; each is scored by its
 * windowed comb strength, times a prior towards the nominal tempo that ranges 0.45 (far) to 1 (near),
 * so the nominal decides between related readings but a clearly stronger beat still wins.
 */
function chooseTempo(on, f0, f1, nominal) {
  const o = on.all;
  const fps = on.fps;
  const seg = o.subarray(f0, f1);
  const lagMax = Math.ceil((60 * fps) / 50) * 4 + 2;
  const acf = new Float64Array(lagMax + 1);
  for (let lag = 1; lag <= lagMax; lag++) {
    let s = 0;
    for (let i = 0; i + lag < seg.length; i++) s += seg[i] * seg[i + lag];
    acf[lag] = s / (seg.length - lag);
  }
  const score = (bpm) => {
    const L = (60 * fps) / bpm;
    return interp(acf, L) + 0.5 * interp(acf, 2 * L) + 0.25 * interp(acf, 4 * L);
  };
  let b0 = 120;
  let s0 = -1;
  for (let b = 55; b <= 200; b += 0.1) {
    const s = score(b);
    if (s > s0) {
      s0 = s;
      b0 = b;
    }
  }
  const ratios = [1, 2, 0.5, 1.5, 2 / 3, 4 / 3, 0.75];
  const cands = [];
  for (const r of ratios) {
    const c = b0 * r;
    if (c < 55 || c > 200) continue;
    // the autocorrelation peak near the related tempo
    let bc = c;
    let sc = -1;
    for (let b = c * 0.98; b <= c * 1.02; b += 0.02) {
      const s = score(b);
      if (s > sc) {
        sc = s;
        bc = b;
      }
    }
    const { strength } = windowedStrength(o, f0, f1, bc, fps);
    const prior = nominal ? 0.45 + 0.55 * Math.exp(-((Math.log(bc / nominal) / 0.06) ** 2)) : 1;
    cands.push({ bpm: bc, ratio: r, strength, prior, total: strength * prior });
  }
  cands.sort((a, b) => b.total - a.total);
  const best = cands[0];
  const second = cands[1];
  return { bpm: best.bpm, strength: best.strength, sure: second ? best.total / second.total : 9, candidates: cands };
}

/**
 * Beats by dynamic programming (after Ellis 2007): each beat is placed on a strong onset about one
 * period after the last, with a penalty growing with the log of the period mismatch, so the tracker
 * follows a slowly drifting tempo. Beat times are then smoothed with a local linear fit.
 */
function trackBeats(on, f0, f1, bpm) {
  const o = on.all;
  const fps = on.fps;
  const p = (60 * fps) / bpm;
  const N = f1 - f0;
  let mean = 0;
  for (let i = f0; i < f1; i++) mean += o[i];
  mean /= N;
  let sd = 0;
  for (let i = f0; i < f1; i++) sd += (o[i] - mean) ** 2;
  sd = Math.sqrt(sd / N) || 1;
  const z = new Float64Array(N);
  for (let i = 0; i < N; i++) z[i] = o[f0 + i] / sd;
  const C = new Float64Array(N);
  const P = new Int32Array(N).fill(-1);
  // Tight: real drift in these songs is slow (under 0.05 % per beat), while a loose tracker latches
  // onto syncopation for a few bars.
  const lo = Math.floor(p * 0.85);
  const hi = Math.ceil(p * 1.18);
  const alpha = 1000;
  for (let t = 0; t < N; t++) {
    let best = -Infinity;
    let arg = -1;
    for (let tau = t - hi; tau <= t - lo; tau++) {
      if (tau < 0) continue;
      const v = C[tau] - alpha * Math.log((t - tau) / p) ** 2;
      if (v > best) {
        best = v;
        arg = tau;
      }
    }
    C[t] = z[t] + (arg >= 0 ? Math.max(0, best) : 0);
    P[t] = arg >= 0 && best > 0 ? arg : -1;
  }
  let t = N - 1;
  let mx = -Infinity;
  for (let i = Math.max(0, N - Math.round(p)); i < N; i++) if (C[i] > mx) {
    mx = C[i];
    t = i;
  }
  const frames = [];
  while (t >= 0) {
    frames.push(t);
    t = P[t];
  }
  frames.reverse();
  // sub-frame peak, then a local linear fit over ±6 beats
  const raw = frames.map((f) => {
    const i = f0 + f;
    const a = o[i - 1] ?? 0;
    const b = o[i];
    const c = o[i + 1] ?? 0;
    const d = a - 2 * b + c;
    const off = d < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / d)) : 0;
    return (i + off) / fps + on.offset;
  });
  const sm = raw.map((_, k) => {
    const a = Math.max(0, k - 6);
    const b = Math.min(raw.length - 1, k + 6);
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let sxy = 0;
    const n = b - a + 1;
    for (let j = a; j <= b; j++) {
      sx += j;
      sy += raw[j];
      sxx += j * j;
      sxy += j * raw[j];
    }
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1);
    return (sy - slope * sx) / n + slope * k;
  });
  return sm;
}

/** Pitch-class energy per analysis frame of a band of a signal. */
function chromaFrames(x, sr, fmin, fmax, n, hop) {
  const frames = Math.max(1, Math.floor((x.length - n) / hop) + 1);
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  const mag = new Float64Array(n / 2 + 1);
  const map = [];
  for (let k = 1; k <= n / 2; k++) {
    const f = (k * sr) / n;
    if (f < fmin || f > fmax) continue;
    const midi = 69 + 12 * Math.log2(f / 440);
    const dist = Math.abs(midi - Math.round(midi));
    if (dist > 0.4) continue; // between two notes: ambiguous
    map.push([k, ((Math.round(midi) % 12) + 12) % 12, 1 - dist]);
  }
  const out = [];
  for (let fr = 0; fr < frames; fr++) {
    magSpectrum(x, fr * hop, n, re, im, mag);
    const c = new Float64Array(12);
    for (const [k, pc, w] of map) c[pc] += mag[k] * w;
    out.push(c);
  }
  return { frames: out, fps: sr / hop, offset: n / 2 / sr };
}

const cos12 = (a, b) => {
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < 12; i++) {
    ab += a[i] * b[i];
    aa += a[i] * a[i];
    bb += b[i] * b[i];
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
};

/** Mean chroma of frames in [t0, t1) seconds. */
function chromaBetween(ch, t0, t1) {
  const c = new Float64Array(12);
  const a = Math.max(0, Math.floor((t0 - ch.offset) * ch.fps));
  const b = Math.min(ch.frames.length, Math.max(a + 1, Math.floor((t1 - ch.offset) * ch.fps)));
  for (let i = a; i < b; i++) for (let k = 0; k < 12; k++) c[k] += ch.frames[i][k];
  return c;
}

function rmsDb(x, a, b) {
  let s = 0;
  const lo = Math.max(0, Math.floor(a));
  const hi = Math.min(x.length, Math.floor(b));
  for (let i = lo; i < hi; i++) s += x[i] * x[i];
  return 10 * Math.log10(s / Math.max(1, hi - lo) + 1e-12);
}

/** Body of the song: past the intro, before the ending (where the level is near the song's typical level). */
function findBody(x, sr) {
  const win = Math.round(sr * 0.5);
  const n = Math.floor(x.length / win);
  const rms = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = i * win; j < (i + 1) * win; j++) s += x[j] * x[j];
    rms[i] = Math.sqrt(s / win);
  }
  const sorted = [...rms].sort((a, b) => a - b);
  const median = sorted[Math.floor(n * 0.6)] || 0;
  const ok = (i) => {
    for (let j = i; j < Math.min(n, i + 4); j++) if (rms[j] < median * 0.55) return false;
    return true;
  };
  let a = Math.ceil(n * 0.06);
  while (a < n && !ok(a)) a++;
  let b = Math.floor(n * 0.95) - 4;
  while (b > a && !ok(b)) b--;
  const dur = x.length / sr;
  return { start: Math.max(a * 0.5 + 0.5, dur * 0.06), end: Math.min((b + 4) * 0.5 - 0.5, dur * 0.95) };
}

function ncc(x, a, b, w) {
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = -w; i < w; i++) {
    const u = x[a + i] || 0;
    const v = x[b + i] || 0;
    ab += u * v;
    aa += u * u;
    bb += v * v;
  }
  return aa > 1e-12 && bb > 1e-12 ? ab / Math.sqrt(aa * bb) : 0;
}

function envCorr(o, fa, fb, len) {
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < len; i++) {
    const u = interp(o, fa - len + i);
    const v = interp(o, fb - len + i);
    ab += u * v;
    aa += u * u;
    bb += v * v;
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
}

/**
 * Bars from beats: the downbeat is the beat phase (of four) with the most low-end onset (kick) and
 * the most chord change. Returns bar start times and per-bar features for loop matching.
 */
function findBars(beats, on, harmCh, levels) {
  const nov = beats.map((t, k) => (k === 0 ? 0 : 1 - cos12(chromaBetween(harmCh, beats[k - 1], t), chromaBetween(harmCh, t, beats[k + 1] ?? t + (t - beats[k - 1])))));
  const low = beats.map((t) => interp(on.low, (t - on.offset) * on.fps));
  const zs = (a) => {
    const m = a.reduce((p, v) => p + v, 0) / a.length;
    const sd = Math.sqrt(a.reduce((p, v) => p + (v - m) ** 2, 0) / a.length) || 1;
    return a.map((v) => (v - m) / sd);
  };
  const zn = zs(nov);
  const zl = zs(low);
  const sc = [0, 0, 0, 0];
  const cnt = [0, 0, 0, 0];
  beats.forEach((_, k) => {
    sc[k % 4] += zl[k] + zn[k];
    cnt[k % 4]++;
  });
  const means = sc.map((v, j) => v / cnt[j]);
  let j = 0;
  for (let q = 1; q < 4; q++) if (means[q] > means[j]) j = q;
  const sortedM = [...means].sort((a, b) => b - a);
  const bars = [];
  for (let k = j; k + 4 < beats.length; k += 4) bars.push({ t: beats[k], beat: k });
  bars.push({ t: beats[bars[bars.length - 1].beat + 4] ?? bars[bars.length - 1].t, beat: bars[bars.length - 1].beat + 4 });
  // features per bar: chroma of the harmony, level of each stem (dB)
  for (let i = 0; i + 1 < bars.length; i++) {
    const a = bars[i].t;
    const b = bars[i + 1].t;
    bars[i].chroma = chromaBetween(harmCh, a, b);
    bars[i].db = levels.map((lv) => lv(a, b));
    bars[i].bpm = 240 / (b - a);
  }
  bars.pop();
  return { bars, downbeatClarity: sortedM[0] - sortedM[1] };
}

function barSim(a, b) {
  if (!a || !b) return 0;
  let d = 0;
  for (let i = 0; i < a.db.length; i++) d += Math.abs(a.db[i] - b.db[i]);
  d /= a.db.length;
  return 0.6 * cos12(a.chroma, b.chroma) + 0.4 * Math.exp(-d / 3);
}

/** Phrase grid: which bar (mod 8) the arrangement changes on most. */
function phraseGrid(bars) {
  const nov = bars.map((b, i) => (i === 0 ? 0 : 1 - barSim(b, bars[i - 1])));
  const sc = new Array(8).fill(0);
  const cnt = new Array(8).fill(0);
  nov.forEach((v, i) => {
    if (i === 0) return;
    sc[i % 8] += v;
    cnt[i % 8]++;
  });
  const m8 = sc.map((v, i) => v / Math.max(1, cnt[i]));
  let q8 = 0;
  for (let i = 1; i < 8; i++) if (m8[i] > m8[q8]) q8 = i;
  const m4 = [0, 1, 2, 3].map((r) => (m8[r] + m8[r + 4]) / 2);
  let q4 = 0;
  for (let i = 1; i < 4; i++) if (m4[i] > m4[q4]) q4 = i;
  return { q8, q4, contrast8: m8[q8] / (m8.reduce((a, b) => a + b, 0) / 8 || 1) };
}

/**
 * Rhythm match, beat-synchronous: the onset envelope sampled at 12 points per beat over the `k` bars
 * before bar `a` and before bar `b`, correlated. Following the tracked beats makes it immune to
 * tempo drift (a plain time-domain comparison loses sharp onsets to a 1 % tempo change).
 */
function rhythmSim(o, on, bars, a, b, k = 4) {
  const va = [];
  const vb = [];
  for (const [start, out] of [[a, va], [b, vb]]) {
    for (let bar = start - k; bar < start; bar++) {
      if (bar < 0 || bar + 1 >= bars.length + 1) return 0;
      const t0 = bars[bar].t;
      const t1 = bar + 1 < bars.length ? bars[bar + 1].t : t0 + 240 / bars[bar].bpm;
      for (let j = 0; j < 48; j++) out.push(interp(o, (t0 + ((t1 - t0) * j) / 48 - on.offset) * on.fps));
    }
  }
  let ab = 0;
  let aa = 0;
  let bb = 0;
  const ma = va.reduce((p, v) => p + v, 0) / va.length;
  const mb = vb.reduce((p, v) => p + v, 0) / vb.length;
  for (let i = 0; i < va.length; i++) {
    ab += (va[i] - ma) * (vb[i] - mb);
    aa += (va[i] - ma) ** 2;
    bb += (vb[i] - mb) ** 2;
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
}

/** Preference for a loop of N bars: 8 or 16 first, then 12 / 24 / 32, other multiples of 4, then anything. */
function barsBonus(N) {
  if (N === 8 || N === 16) return 0.16;
  if (N === 12 || N === 24 || N === 32) return 0.11;
  if (N % 4 === 0) return 0.07;
  return 0;
}

/**
 * Choose the loop. Candidates start on a bar, are 20-60 s of whole bars, and stay in the body. The
 * score adds how well the bars around the jump match (the bar after the loop end against the bar at
 * the loop start, and the bars before each), the rhythm and waveform match at the seam, and penalises
 * a tempo change inside the loop and a level jump; then the bar-count and phrase-start preferences.
 * A loop that is not a multiple of four bars is taken only if no multiple-of-four loop has an
 * acceptable seam.
 */
function findLoop(x, sr, on, bars, phrase, body) {
  const W = Math.round(sr * 0.046);
  const search = Math.round(sr * 0.02);
  const cands = [];
  for (let i = 1; i < bars.length; i++) {
    if (bars[i].t < body.start + PRE_S) continue;
    for (let N = 4; i + N < bars.length; N++) {
      const dur = bars[i + N].t - bars[i].t;
      if (dur < LOOP_MIN_S) continue;
      if (dur > LOOP_MAX_S || bars[i + N].t > body.end) break;
      const cAfter = barSim(bars[i + N], bars[i]);
      const cBefore = barSim(bars[i + N - 1], bars[i - 1]);
      let lo = Infinity;
      let hi = 0;
      for (let k = i; k < i + N; k++) {
        lo = Math.min(lo, bars[k].bpm);
        hi = Math.max(hi, bars[k].bpm);
      }
      const drift = (hi - lo) / ((hi + lo) / 2);
      const si = Math.round(bars[i].t * sr);
      const e0 = Math.round(bars[i + N].t * sr);
      const rhythm = rhythmSim(on.all, on, bars, i, i + N);
      const lev = Math.abs(rmsDb(x, si - sr * 2, si) - rmsDb(x, e0 - sr * 2, e0));
      const phraseStart = (i - phrase.q8) % 8 === 0 ? 0.08 : (i - phrase.q4) % 4 === 0 ? 0.04 : 0;
      const seamPart = 0.3 * cAfter + 0.2 * cBefore + 0.2 * rhythm - 2 * drift - 0.02 * lev;
      cands.push({ i, N, si, e0, cAfter, cBefore, rhythm, drift, lev, phraseStart, seamPart, pre: seamPart + barsBonus(N) + phraseStart });
    }
  }
  if (!cands.length) throw new Error(`no loop of ${LOOP_MIN_S}-${LOOP_MAX_S} s fits in the body (${body.start.toFixed(1)}-${body.end.toFixed(1)} s)`);
  cands.sort((a, b) => b.pre - a.pre);
  // Waveform alignment for the most promising few: refine the end by ±20 ms.
  const top = cands.slice(0, 60);
  for (const c of top) {
    let bw = -2;
    let bo = 0;
    for (let off = -search; off <= search; off += 4) {
      const v = ncc(x, c.si, c.e0 + off, W);
      if (v > bw) {
        bw = v;
        bo = off;
      }
    }
    for (let off = bo - 4; off <= bo + 4; off++) {
      const v = ncc(x, c.si, c.e0 + off, W);
      if (v > bw) {
        bw = v;
        bo = off;
      }
    }
    c.wave = bw;
    c.ei = c.e0 + bo;
    c.seam = c.seamPart + 0.1 * bw;
    c.score = c.pre + 0.1 * bw;
  }
  const by = (a, b) => b.score - a.score;
  const four = top.filter((c) => c.N % 4 === 0).sort(by);
  const ACCEPTABLE = 0.45;
  const pick = four.length && four[0].seam >= ACCEPTABLE ? four[0] : [...top].sort(by)[0];
  if (process.env.PREPARE_DEBUG) {
    for (const c of [...top].sort(by).slice(0, 10)) {
      console.log(`   cand bar ${c.i} N ${c.N} t ${(c.si / sr).toFixed(1)} score ${c.score.toFixed(3)} seam ${c.seam.toFixed(3)} after ${c.cAfter.toFixed(2)} before ${c.cBefore.toFixed(2)} rhythm ${c.rhythm.toFixed(2)} wave ${c.wave.toFixed(2)} drift ${(c.drift * 100).toFixed(1)}% lev ${c.lev.toFixed(1)} phrase ${c.phraseStart}`);
    }
  }
  return { ...pick, s: pick.si / sr, e: pick.ei / sr, acceptable: pick.seam >= ACCEPTABLE };
}

/**
 * The bass line as one note per analysis frame (it is monophonic): for each frame, the MIDI note
 * (E1..G3) whose first four harmonics carry the most energy. Frames well below the stem's loudest
 * are skipped (rests).
 */
function bassNotes(x, sr) {
  const n = 16384;
  const hop = 2048;
  const frames = Math.max(0, Math.floor((x.length - n) / hop));
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  const mag = new Float64Array(n / 2 + 1);
  const at = (f) => {
    const k = (f * n) / sr;
    const i = Math.floor(k);
    const fr = k - i;
    return i + 1 < mag.length ? mag[i] * (1 - fr) + mag[i + 1] * fr : 0;
  };
  const energy = [];
  let maxE = 0;
  for (let f = 0; f < frames; f++) {
    let e = 0;
    for (let i = f * hop; i < f * hop + n; i += 8) e += x[i] * x[i];
    energy.push(e);
    maxE = Math.max(maxE, e);
  }
  const notes = [];
  for (let f = 0; f < frames; f++) {
    if (energy[f] < maxE * 1e-3) {
      notes.push(-1);
      continue;
    }
    magSpectrum(x, f * hop, n, re, im, mag);
    let best = -1;
    let bn = -1;
    for (let m = 28; m <= 55; m++) {
      const f0 = 440 * 2 ** ((m - 69) / 12);
      const sal = at(f0) + 0.6 * at(2 * f0) + 0.4 * at(3 * f0) + 0.3 * at(4 * f0);
      if (sal > best) {
        best = sal;
        bn = m;
      }
    }
    notes.push(bn);
  }
  return { notes, fps: sr / hop, offset: n / 2 / sr };
}

const DIATONIC = [0, 2, 4, 5, 7, 9, 11];
const MODE_OFFSET = { major: 0, ionian: 0, dorian: 2, phrygian: 4, lydian: 5, mixolydian: 7, minor: 9, aeolian: 9 };

/**
 * Key, in three steps, reporting candidates and margins at each:
 *  1. Scale (which seven notes): pitch-class weight of the harmony (chroma per bar) plus the bass note
 *     histogram, against the twelve diatonic sets. Sets whose outside-the-scale weight is within 15 %
 *     of the best are "plausible": notes the game plays must be in all of them.
 *  2. Tonic within the scale: the bass note histogram (duration-weighted, downbeats counted double),
 *     with the harmony's weight on the note and its fifth; the requested key is a 10 % prior.
 *  3. Third: the harmony's major against minor third above that tonic.
 * Overlays: 'full' (thirds too) when tonic and third are clear and the third is in every plausible
 * scale; 'fifths' (root and fifth only) when those two notes are in every plausible scale; else 'none'.
 */
function detectKey(bassNt, bars, requested, body) {
  const hist = new Float64Array(12);
  const downs = bars.map((b) => [b.t, b.t + 60 / b.bpm]);
  let di = 0;
  bassNt.notes.forEach((note, f) => {
    if (note < 0) return;
    const t = f / bassNt.fps + bassNt.offset;
    if (t < body.start || t > body.end) return;
    while (di < downs.length - 1 && downs[di][1] < t) di++;
    const down = downs.length && t >= downs[di][0] && t < downs[di][1];
    hist[note % 12] += down ? 2 : 1;
  });
  const hs = hist.reduce((a, b) => a + b, 0) || 1;
  const hc = new Float64Array(12);
  for (const b of bars) for (let k = 0; k < 12; k++) hc[k] += b.chroma[k];
  const hcs = hc.reduce((a, b) => a + b, 0) || 1;
  const pcw = Array.from(hc, (v, k) => v / hcs + (0.5 * hist[k]) / hs);
  const tot = pcw.reduce((a, b) => a + b, 0);
  const scales = [];
  for (let r = 0; r < 12; r++) {
    let inside = 0;
    for (const d of DIATONIC) inside += pcw[(r + d) % 12];
    scales.push({ r, outside: 1 - inside / tot });
  }
  scales.sort((a, b) => a.outside - b.outside);
  const plausible = scales.filter((x) => x.outside <= scales[0].outside * 1.15 + 0.005);
  const inAll = (pc) => plausible.every((x) => DIATONIC.includes((pc - x.r + 12) % 12));
  const req = parseKey(requested);
  const sc = scales[0];
  const tonics = DIATONIC.map((d) => {
    const t = (sc.r + d) % 12;
    const s = hist[t] / hs + (0.3 * hc[t]) / hcs + (0.2 * hc[(t + 7) % 12]) / hcs;
    return { t, s: s * (req && req.root === t ? 1.1 : 1) };
  }).sort((a, b) => b.s - a.s);
  const r = tonics[0].t;
  const tonicMargin = (tonics[0].s - tonics[1].s) / tonics[0].s;
  const M3 = hc[(r + 4) % 12];
  const m3 = hc[(r + 3) % 12];
  const mode = M3 >= m3 ? 'major' : 'minor';
  const thirdMargin = Math.abs(M3 - m3) / (M3 + m3 || 1);
  const thirdPc = (r + (mode === 'major' ? 4 : 3)) % 12;
  const fifthsSafe = inAll(r) && inAll((r + 7) % 12);
  const overlays = fifthsSafe && tonicMargin >= 0.15 && thirdMargin >= 0.3 && inAll(thirdPc) ? 'full' : fifthsSafe ? 'fifths' : 'none';
  const pct = (v) => +v.toFixed(3);
  return {
    root: r,
    mode,
    name: `${PC_NAMES[r]} ${mode}`,
    overlays,
    tonicMargin: pct(tonicMargin),
    thirdMargin: pct(thirdMargin),
    tonicCandidates: tonics.slice(0, 3).map((x) => ({ root: PC_NAMES[x.t], score: pct(x.s) })),
    thirdCandidates: { major: pct(M3 / (M3 + m3 || 1)), minor: pct(m3 / (M3 + m3 || 1)) },
    scale: { notesOf: `${PC_NAMES[sc.r]} major`, plausible: plausible.map((x) => `${PC_NAMES[x.r]} major`), certainty: pct(scales[1].outside / (sc.outside || 1e-9)) },
    bassShare: Object.fromEntries([...hist.keys()].sort((a, b) => hist[b] - hist[a]).slice(0, 4).map((k) => [PC_NAMES[k], pct(hist[k] / hs)])),
    requested: requested ?? null,
  };
}

function parseKey(s) {
  if (typeof s !== 'string') return null;
  const m = /^([A-G])(#|b)?\s*(\w+)?/.exec(s.trim());
  if (!m) return null;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  return { root: (base + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, mode: m[3] ?? 'major' };
}

// ----------------------------------------------------------------------------------- roles

const STEM_WORDS = {
  drums: ['drum', 'drums', 'percussion', 'perc', 'beat', 'beats', 'kit', 'hihat', 'hihats', 'hat', 'hats', 'kick', 'snare', 'cymbal', 'cymbals', 'clap', 'claps', 'shaker', 'tambourine'],
  bass: ['bass', 'sub', 'subbass', '808', 'bassline'],
  lead: ['lead', 'leads', 'melody', 'melodies', 'vocal', 'vocals', 'vox', 'voice', 'solo', 'whistle', 'flute', 'topline'],
  harmony: ['keys', 'key', 'piano', 'synth', 'synths', 'pad', 'pads', 'guitar', 'guitars', 'strings', 'string', 'organ', 'other', 'others', 'fx', 'sfx', 'backing', 'choir', 'brass', 'horns', 'chords', 'instrument', 'instruments', 'accompaniment', 'arp', 'pluck', 'plucks', 'bells', 'mallets', 'marimba', 'celesta'],
};
const FULL_WORDS = ['full', 'mix', 'master', 'instrumental', 'original', 'song', 'stereo'];

function words(name) {
  return basename(name, extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(Boolean);
}

/** Role of a file from its name: 'full', a stem role, or 'unknown'. */
function classify(name, onlyFile) {
  if (onlyFile) return 'full';
  const w = words(name);
  for (const role of ['drums', 'bass', 'lead', 'harmony']) if (w.some((x) => STEM_WORDS[role].includes(x))) return role;
  if (w.some((x) => FULL_WORDS.includes(x))) return 'full';
  return 'unknown';
}

// ----------------------------------------------------------------------------------- cutting

/**
 * One source's loop as a periodic file [L, R]: PRE of the loop's end, the loop, POST of its start.
 * The loop's last XFADE_S is crossfaded into the audio just before the loop start, so the wrap is
 * smooth; with the periodic padding, every point of the file is followed by what the loop plays next.
 */
function cutLoop(src, si, ei, shape) {
  const h = src.h;
  const pre = Math.round(PRE_S * h.sampleRate);
  const post = Math.round(POST_S * h.sampleRate);
  const F = Math.round(XFADE_S * h.sampleRate);
  const len = ei - si;
  const [L, R] = readStereo(src, si, len);
  const [pL, pR] = readStereo(src, si - F, F);
  for (let i = 0; i < F; i++) {
    const t = (i + 0.5) / F;
    const a = shape === 'linear' ? 1 - t : Math.cos((t * Math.PI) / 2);
    const b = shape === 'linear' ? t : Math.sin((t * Math.PI) / 2);
    const j = len - F + i;
    L[j] = L[j] * a + pL[i] * b;
    R[j] = R[j] * a + pR[i] * b;
  }
  const outL = new Float32Array(pre + len + post);
  const outR = new Float32Array(pre + len + post);
  for (let i = 0; i < outL.length; i++) {
    const k = (((i - pre) % len) + len) % len;
    outL[i] = L[k];
    outR[i] = R[k];
  }
  return [outL, outR];
}

/**
 * What the seam adds. `heard` is the wrap as played (end of the loop, then its start); `orig` is the
 * original, continuous audio at the loop start. Returns the largest change in second difference the
 * seam introduces (relative to the music's own 99th percentile; under 1 = inside the music's normal
 * sample-to-sample motion) and the level of the difference over the crossfade (dB below the music).
 */
function seamAdded(loopL, loopR, pre, len, src, si) {
  const F = Math.round(XFADE_S * src.h.sampleRate);
  const W = F + 64;
  const [oL, oR] = readStereo(src, si - W, 2 * W);
  const d2 = (x, i) => x[i] - 2 * x[i - 1] + x[i - 2];
  let worst = 0;
  let diff = 0;
  let ref = 0;
  for (const [loop, orig] of [[loopL, oL], [loopR, oR]]) {
    const heard = new Float32Array(2 * W);
    for (let i = 0; i < 2 * W; i++) heard[i] = loop[pre + ((((i - W) % len) + len) % len)];
    for (let i = 2; i < 2 * W; i++) worst = Math.max(worst, Math.abs(d2(heard, i) - d2(orig, i)));
    for (let i = W - F; i < W; i++) diff += (heard[i] - orig[i]) ** 2;
    for (let i = W - F; i < W + F; i++) ref += orig[i] ** 2;
  }
  const d2s = [];
  for (const ch of [loopL, loopR]) for (let i = pre + 2; i < pre + len; i += 7) d2s.push(Math.abs(d2(ch, i)));
  d2s.sort((a, b) => a - b);
  const p99 = d2s[Math.floor(d2s.length * 0.99)] || 1e-9;
  return { click: worst / p99, xfadeDiffDb: 10 * Math.log10((diff + 1e-12) / (ref / 2 + 1e-12)) };
}

// ----------------------------------------------------------------------------------- encoding

function runs(cmd, args) {
  try {
    const r = spawnSync(cmd, args, { stdio: 'ignore' });
    return !r.error;
  } catch {
    return false;
  }
}

function pickEncoder(opts) {
  if (opts.format === 'wav') return null;
  const ff = opts.ffmpeg || process.env.FFMPEG || 'ffmpeg';
  const hasFf = runs(ff, ['-version']);
  if (hasFf && (opts.format === 'auto' || opts.format === 'mp3')) return { tool: 'ffmpeg', path: ff, codec: 'mp3', ext: 'mp3' };
  if (hasFf && opts.format === 'aac') return { tool: 'ffmpeg', path: ff, codec: 'aac', ext: 'm4a' };
  if ((opts.format === 'auto' || opts.format === 'aac') && process.platform === 'darwin' && runs('afconvert', ['-h'])) return { tool: 'afconvert', path: 'afconvert', codec: 'aac', ext: 'm4a' };
  return null;
}

/** Encode; stems a notch below the full mix (they are heard together, never alone). */
function encode(enc, wav, out, isFull) {
  const args =
    enc.tool === 'afconvert'
      ? ['-f', 'm4af', '-d', 'aac', '-b', isFull ? '160000' : '128000', wav, out]
      : enc.codec === 'mp3'
        ? ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-q:a', isFull ? '4' : '6', out]
        : ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', isFull ? '160k' : '128k', out];
  const r = spawnSync(enc.path, args, { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`${enc.tool} failed on ${wav}`);
}

// ----------------------------------------------------------------------------------- one theme

function prepareTheme(theme, dir, outDir, opts, prevEntry) {
  const files = readdirSync(dir).filter((f) => /\.wav$/i.test(f) && !f.startsWith('._')).sort();
  if (!files.length) throw new Error('no .wav files');
  const sources = files.map((f) => {
    const src = openWav(join(dir, f));
    return { file: f, src, h: src.h, role: classify(f, files.length === 1) };
  });
  try {
    return prepareSources(theme, sources, outDir, opts, prevEntry);
  } finally {
    for (const s of sources) s.src.close();
  }
}

function prepareSources(theme, sources, outDir, opts, prevEntry) {
  const sr = sources[0].h.sampleRate;
  for (const s of sources) if (s.h.sampleRate !== sr) throw new Error(`${s.file}: sample rate ${s.h.sampleRate} differs from ${sr}`);
  let full = sources.find((s) => s.role === 'full') ?? null;
  for (const s of sources) {
    if (s.role === 'unknown') {
      if (!full) {
        full = s;
        s.role = 'full';
      } else s.role = 'harmony';
    } else if (s.role === 'full' && s !== full) s.role = 'harmony';
  }
  const stems = sources.filter((s) => s.role !== 'full');
  const monoOf = (role) => {
    const list = stems.filter((s) => s.role === role);
    if (!list.length) return null;
    const out = new Float32Array(Math.max(...list.map((s) => s.h.frames)));
    for (const s of list) {
      const m = readMono(s.src);
      for (let i = 0; i < m.length; i++) out[i] += m[i];
    }
    return out;
  };
  let mix;
  if (full) mix = readMono(full.src);
  else {
    mix = new Float32Array(Math.max(...stems.map((s) => s.h.frames)));
    for (const s of stems) {
      const m = readMono(s.src);
      for (let i = 0; i < m.length; i++) mix[i] += m[i];
    }
  }
  const drums = monoOf('drums');
  const bass = monoOf('bass');
  const harm = monoOf('harmony');
  const nom = NOMINAL[theme] ?? {};

  // Tempo, beats, bars, phrases.
  const body = findBody(mix, sr);
  const on = onsets(drums ?? mix, sr);
  const f0 = Math.max(0, Math.floor((body.start - on.offset) * on.fps));
  const f1 = Math.min(on.all.length, Math.floor((body.end - on.offset) * on.fps));
  const tempo = chooseTempo(on, f0, f1, nom.bpm);
  const beats = trackBeats(on, f0, f1, tempo.bpm);
  const harmCh = chromaFrames(harm ?? mix, sr, 60, 2000, 8192, 2048);
  const levels = [drums, bass, harm, mix].filter(Boolean).map((sig) => (a, b) => rmsDb(sig, a * sr, b * sr));
  const { bars, downbeatClarity } = findBars(beats, on, harmCh, levels);
  const phrase = phraseGrid(bars);
  const loop = findLoop(mix, sr, onsets(mix, sr), bars, phrase, body);
  const loopLen = loop.ei - loop.si;
  const loopSec = loopLen / sr;
  const bpm = (240 * loop.N) / loopSec;
  const shape = loop.wave > 0.7 ? 'linear' : 'equal-power';
  // Key over the whole body.
  const key = detectKey(bassNotes(bass ?? mix, sr), bars, nom.key, body);

  // Cut every source at the same samples, sum stems that share a role, drop silent ones.
  const roleData = {};
  const roleNames = {};
  for (const s of stems) {
    const [L, R] = cutLoop(s.src, loop.si, loop.ei, shape);
    let peak = 0;
    for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    if (peak < 1e-4) continue;
    if (!roleData[s.role]) {
      roleData[s.role] = [L, R];
      roleNames[s.role] = [s.file];
    } else {
      const [aL, aR] = roleData[s.role];
      for (let i = 0; i < L.length; i++) {
        aL[i] += L[i];
        aR[i] += R[i];
      }
      roleNames[s.role].push(s.file);
    }
  }
  let fullData;
  if (full) fullData = cutLoop(full.src, loop.si, loop.ei, shape);
  else {
    const n = Object.values(roleData)[0][0].length;
    fullData = [new Float32Array(n), new Float32Array(n)];
    for (const [L, R] of Object.values(roleData)) {
      for (let i = 0; i < n; i++) {
        fullData[0][i] += L[i];
        fullData[1][i] += R[i];
      }
    }
  }
  const roles = ROLES.filter((r) => roleData[r]);
  const layered = roles.length >= 2;
  let peak = 0;
  for (const [L, R] of [fullData, ...(layered ? roles.map((r) => roleData[r]) : [])]) {
    for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const norm = peak > 0.97 ? 0.97 / peak : 1;
  if (norm !== 1) for (const [L, R] of [fullData, ...roles.map((r) => roleData[r])]) for (let i = 0; i < L.length; i++) {
    L[i] *= norm;
    R[i] *= norm;
  }
  const pre = Math.round(PRE_S * sr);
  let acc = 0;
  for (let i = pre; i < pre + loopLen; i++) acc += (fullData[0][i] ** 2 + fullData[1][i] ** 2) / 2;
  const loudDb = 10 * Math.log10(acc / loopLen + 1e-12);
  const gain = Math.min(4, Math.pow(10, (TARGET_RMS_DB - loudDb) / 20));
  const seam = seamAdded(fullData[0], fullData[1], pre, loopLen, full ? full.src : stems[0].src, loop.si);

  // Write.
  const tdir = join(outDir, theme);
  rmSync(tdir, { recursive: true, force: true });
  mkdirSync(tdir, { recursive: true });
  const written = {};
  const write = (name, [L, R]) => {
    const p = join(tdir, name + '.wav');
    writeWav16(p, L, R, sr);
    written[name] = p;
  };
  write('full', fullData);
  if (layered) for (const r of roles) write(r, roleData[r]);
  const enc = opts.encoder;
  const fileOf = {};
  const bytes = {};
  for (const [name, p] of Object.entries(written)) {
    let out = p;
    if (enc) {
      out = p.replace(/\.wav$/, '.' + enc.ext);
      encode(enc, p, out, name === 'full');
      if (!opts.keepWav) unlinkSync(p);
    }
    fileOf[name] = `${theme}/${basename(out)}`;
    bytes[name] = statSync(out).size;
  }
  const fileSeconds = fullData[0].length / sr;
  const entry = {
    version: (prevEntry?.version ?? 0) + 1,
    title: full ? basename(full.file, extname(full.file)) : theme,
    bpm: +bpm.toFixed(4),
    beatsPerBar: 4,
    bars: loop.N,
    tempo: {
      detected: +tempo.bpm.toFixed(2),
      nominal: nom.bpm ?? null,
      sure: +tempo.sure.toFixed(2),
      strength: +tempo.strength.toFixed(2),
      candidates: tempo.candidates.slice(0, 4).map((c) => ({ bpm: +c.bpm.toFixed(2), strength: +c.strength.toFixed(2), prior: +c.prior.toFixed(2) })),
      loopDrift: +loop.drift.toFixed(4),
      downbeatClarity: +downbeatClarity.toFixed(2),
    },
    key,
    loop: { start: +(pre / sr).toFixed(6), end: +((pre + loopLen) / sr).toFixed(6), seconds: +loopSec.toFixed(6) },
    periodic: true,
    fileSeconds: +fileSeconds.toFixed(6),
    sampleRate: sr,
    codec: enc ? enc.codec : 'wav',
    gain: +gain.toFixed(4),
    loudnessDb: +loudDb.toFixed(2),
    files: { full: fileOf.full, ...(layered ? Object.fromEntries(roles.map((r) => [r, fileOf[r]])) : {}) },
    bytes,
    stems: layered ? Object.fromEntries(roles.map((r) => [r, roleNames[r]])) : {},
    source: { start: +(loop.si / sr).toFixed(3), end: +(loop.ei / sr).toFixed(3), startBar: loop.i, phraseStart: loop.phraseStart > 0 },
    seam: {
      barsAfter: +loop.cAfter.toFixed(3),
      barsBefore: +loop.cBefore.toFixed(3),
      rhythm: +loop.rhythm.toFixed(3),
      wave: +loop.wave.toFixed(3),
      levelJumpDb: +loop.lev.toFixed(2),
      click: +seam.click.toFixed(2),
      xfadeDiffDb: +seam.xfadeDiffDb.toFixed(1),
      crossfade: shape,
      acceptable: loop.acceptable,
    },
  };
  const totalKb = Object.values(bytes).reduce((a, b) => a + b, 0) / 1024;
  const summary =
    `${theme.padEnd(7)} ${bpm.toFixed(2)} bpm (nominal ${nom.bpm ?? '?'}, sure ${tempo.sure.toFixed(2)}, drift ${(loop.drift * 100).toFixed(1)}%)  ` +
    `${key.name.padEnd(9)} tonic ±${key.tonicMargin} (${key.tonicCandidates[1]?.root}) third ±${key.thirdMargin} scale ${key.scale.notesOf}${key.scale.plausible.length > 1 ? '?' : ''} overlays ${key.overlays}  ` +
    `loop ${loop.N} bars ${loopSec.toFixed(1)} s from ${(loop.si / sr).toFixed(1)} s${loop.phraseStart > 0 ? ' (phrase)' : ''}  ` +
    `seam bars ${loop.cAfter.toFixed(2)}/${loop.cBefore.toFixed(2)} rhythm ${loop.rhythm.toFixed(2)} click ${seam.click.toFixed(2)}x  ` +
    `${layered ? roles.join('+') : 'full only'}  ${entry.codec} ${totalKb.toFixed(0)} KB (full ${(bytes.full / 1024).toFixed(0)} KB)`;
  return { entry, summary };
}

// ----------------------------------------------------------------------------------- main

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    console.log('usage: node tools/music/prepare.mjs <input-folder> [--out public/music] [--themes a,b] [--format auto|mp3|aac|wav] [--ffmpeg path] [--nominal file.json] [--keep-wav]');
    process.exit(args.help ? 0 : 1);
  }
  if (args.nominal) NOMINAL = loadNominal(resolve(args.nominal));
  const input = resolve(args.input);
  const outDir = resolve(args.out);
  mkdirSync(outDir, { recursive: true });
  const manifestPath = join(outDir, 'manifest.json');
  let manifest = { version: FORMAT_VERSION, themes: {} };
  if (existsSync(manifestPath)) {
    try {
      const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
      if (m && typeof m === 'object' && m.themes && typeof m.themes === 'object') manifest = { version: FORMAT_VERSION, themes: m.themes };
    } catch {
      console.warn('existing manifest.json unreadable: starting a new one');
    }
  }
  const encoder = pickEncoder(args);
  if (!encoder && args.format !== 'wav') console.warn('no encoder found (ffmpeg, or afconvert on macOS): writing WAV files, which are large. Pass --ffmpeg <path> or install ffmpeg.');
  const themes = readdirSync(input).filter((d) => statSync(join(input, d)).isDirectory() && (!args.themes || args.themes.includes(d)));
  let failed = 0;
  for (const theme of themes) {
    if (!KNOWN_THEMES.includes(theme)) {
      console.warn(`skip ${theme}: not a known theme (${KNOWN_THEMES.join(' ')})`);
      continue;
    }
    try {
      const t0 = Date.now();
      const { entry, summary } = prepareTheme(theme, join(input, theme), outDir, { encoder, keepWav: args.keepWav }, manifest.themes[theme]);
      manifest.themes[theme] = entry;
      console.log(summary + `  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (err) {
      failed++;
      console.error(`${theme}: FAILED ${err instanceof Error ? err.stack : err}`);
    }
  }
  manifest.themes = Object.fromEntries(Object.entries(manifest.themes).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n');
  console.log(`wrote ${manifestPath} (${Object.keys(manifest.themes).length} themes)`);
  process.exit(failed ? 1 : 0);
}

// Run when invoked directly; importing (analysis scripts, tests) only loads the functions.
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) main();

export { openWav, readMono, readStereo, onsets, chooseTempo, trackBeats, findBars, phraseGrid, findBody, detectKey, bassNotes, findLoop, cutLoop, seamAdded, classify, chromaFrames, magSpectrum, writeWav16, NOMINAL };
