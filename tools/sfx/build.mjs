// Build the game's sound bundles from the picked raw takes (see tools/sfx/sounds.json).
//
//   node tools/sfx/build.mjs --raw <raw dir> [--audition <dir>]
//
// Needs ffmpeg with libmp3lame: $FFMPEG, else `ffmpeg` on the PATH, else the ffmpeg-static package.
//
// Each set ("bike", "weather", "amb_<theme>") becomes ONE sprite: public/sfx/<set>.<hash>.mp3 holding
// all of its sounds back to back, plus an offset table in src/audio/sfxSprites.ts (generated). One
// request and one decode per set, a content-hashed name (safe to cache for good), and the same loop
// handling for every sound.
//
// Loops: the body (`region` of the take, or all of it) is made seamless with an equal-power crossfade,
// unless the take's own wrap is already clean. In the sprite every loop body is preceded by its own
// last PAD samples and followed by its first PAD samples, so the decoded audio is periodic around
// the loop region even when a browser's MP3 decoder shifts the data by its priming delay. The engine
// loops between `at` and `at + len`. Every offset and length is a multiple of 147 samples, so the
// region is a whole number of samples at both 44.1 kHz and 48 kHz (decodeAudioData resamples to the
// context rate).
//
// One-shots: trimmed (from the first onset, or the main hit with `trim: "main"`), faded, peak
// normalised, separated by short silences.
//
// The freehub (`build: "clicks"`) is not used as recorded: single pawl clicks are cut from the take
// and re-laid as regular click trains at fixed rates (20 .. 320 clicks/s), which the engine
// crossfades and rate-shifts to follow wheel speed exactly.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const RATE = 44100;
const GRAIN = 147; // 44100 / 300: whole samples at 44.1 and 48 kHz
const PAD = GRAIN * 28; // 93 ms of wrap content around each loop (more than any MP3 priming delay)
const GAP = GRAIN * 15; // 50 ms of silence between segments

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
}

export function ffmpegPath() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const probe = spawnSync('ffmpeg', ['-version']);
  if (probe.status === 0) return 'ffmpeg';
  try {
    return createRequire(import.meta.url)('ffmpeg-static');
  } catch {
    throw new Error('ffmpeg not found: set FFMPEG=/path/to/ffmpeg');
  }
}

// ------------------------------------------------------------------ WAV I/O

export function readWav(file) {
  const b = fs.readFileSync(file);
  let p = 12;
  let fmt = null;
  let data = null;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4);
    let size = b.readUInt32LE(p + 4);
    if (id === 'data' && (size === 0 || size === 0xffffffff || p + 8 + size > b.length)) size = b.length - p - 8;
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), rate: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') data = b.subarray(p + 8, p + 8 + size);
    p += 8 + size + (size & 1);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error(`unsupported wav ${file}`);
  if (fmt.rate !== RATE) throw new Error(`${file}: expected ${RATE} Hz`);
  const n = Math.floor(data.length / 2 / fmt.ch);
  const chans = Array.from({ length: fmt.ch }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < fmt.ch; c++) chans[c][i] = data.readInt16LE((i * fmt.ch + c) * 2) / 32768;
  return chans;
}

function writeWav(file, chans) {
  const n = chans[0].length;
  const ch = chans.length;
  const b = Buffer.alloc(44 + n * ch * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * ch * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(ch, 22);
  b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * ch * 2, 28);
  b.writeUInt16LE(ch * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * ch * 2, 40);
  let seed = 12345;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < ch; c++) {
      const v = chans[c][i] + (rnd() - rnd()) / 32768; // TPDF dither
      b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + (i * ch + c) * 2);
    }
  }
  fs.writeFileSync(file, b);
}

// ------------------------------------------------------------------ DSP

const db = (v) => 20 * Math.log10(Math.max(1e-9, v));
const fromDb = (d) => Math.pow(10, d / 20);
const roundUp = (n) => Math.ceil(n / GRAIN) * GRAIN;
const roundDown = (n) => Math.floor(n / GRAIN) * GRAIN;

function toChannels(chans, want) {
  if (want === chans.length) return chans.map((c) => c.slice());
  if (want === 1) {
    const m = new Float32Array(chans[0].length);
    for (const c of chans) for (let i = 0; i < m.length; i++) m[i] += c[i] / chans.length;
    return [m];
  }
  return [chans[0].slice(), chans[0].slice()];
}

/** 2nd-order Butterworth high-pass, in place. */
function highpass(x, f) {
  const w = Math.tan((Math.PI * f) / RATE);
  const n = 1 / (1 + Math.SQRT2 * w + w * w);
  const b0 = n;
  const b1 = -2 * n;
  const a1 = 2 * (w * w - 1) * n;
  const a2 = (1 - Math.SQRT2 * w + w * w) * n;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
}

function rmsOf(chans, a = 0, b = chans[0].length) {
  let s = 0;
  for (const c of chans) for (let i = a; i < b; i++) s += c[i] * c[i];
  return Math.sqrt(s / Math.max(1, (b - a) * chans.length));
}

function peakOf(chans) {
  let p = 0;
  for (const c of chans) for (const v of c) p = Math.max(p, Math.abs(v));
  return p;
}

function scale(chans, g) {
  for (const c of chans) for (let i = 0; i < c.length; i++) c[i] *= g;
}

function envelope5ms(chans) {
  const hop = Math.round(RATE * 0.005);
  const out = [];
  for (let i = 0; i + hop <= chans[0].length; i += hop) out.push(db(rmsOf(chans, i, i + hop)));
  return { env: out, hop };
}

/** Wrap check: high-frequency jump at the seam against the body's median, and the level step. */
export function seamOf(x) {
  const n = x.length;
  const w = Math.round(RATE * 0.005);
  const hf = (c) => {
    let s = 0;
    for (let i = c - w; i < c + w; i++) {
      const a = x[((i % n) + n) % n];
      const b = x[(((i + 1) % n) + n) % n];
      s += (b - a) ** 2;
    }
    return Math.sqrt(s / (2 * w));
  };
  const all = [];
  for (let c = w; c < n - w; c += Math.max(1, Math.floor(n / 300))) all.push(hf(c));
  all.sort((a, b) => a - b);
  const med = all[Math.floor(all.length / 2)];
  const win = Math.round(RATE * 0.2);
  let e = 0;
  let s0 = 0;
  for (let i = n - win; i < n; i++) e += x[i] * x[i];
  for (let i = 0; i < win; i++) s0 += x[i] * x[i];
  return { hfRatio: hf(n) / Math.max(1e-9, med), step: 10 * Math.log10((s0 + 1e-12) / (e + 1e-12)) };
}

/**
 * A seamless loop of `body` samples from `chans` starting at `start`: the samples after the body
 * are crossfaded (equal power) into its first `xf` samples.
 */
function crossfadeLoop(chans, start, body, xf) {
  return chans.map((c) => {
    const out = new Float32Array(body);
    for (let i = 0; i < body; i++) out[i] = c[start + i];
    for (let i = 0; i < xf; i++) {
      const t = (i + 0.5) / xf;
      out[i] = c[start + i] * Math.sin((t * Math.PI) / 2) + c[start + body + i] * Math.cos((t * Math.PI) / 2);
    }
    return out;
  });
}

// ------------------------------------------------------------------ sound processing

/** A processed loop: { chans, loop: true }. */
export function makeLoop(take, s, channels) {
  let chans = toChannels(take, channels);
  for (const c of chans) highpass(c, 25);
  const n = chans[0].length;
  let out;
  if (s.region) {
    const start = Math.round(s.region[0] * RATE);
    const xf = Math.round((s.xfade ?? 0.25) * RATE);
    const body = roundDown(Math.min(Math.round(s.region[1] * RATE), n - start) - xf);
    out = crossfadeLoop(chans, start, body, xf);
  } else {
    // Whole take: keep its own wrap when it is clean, otherwise crossfade the end into the start.
    const sm = seamOf(chans[0]);
    if (n % GRAIN === 0 && sm.hfRatio < 2.5 && Math.abs(sm.step) < 1.5 && !s.xfade) out = chans;
    else {
      const xf = Math.round((s.xfade ?? Math.min(2, (n / RATE) * 0.1)) * RATE);
      out = crossfadeLoop(chans, 0, roundDown(n - xf), xf);
    }
  }
  // Loudness: loop bodies to -18 dBFS RMS (beds -20), never above -1 dBFS peak.
  const target = s.set.startsWith('amb_') || s.id === 'rain' ? -20 : -18;
  let g = fromDb(target - db(rmsOf(out)) + (s.gain ?? 0));
  g = Math.min(g, fromDb(-1) / Math.max(1e-6, peakOf(out)));
  scale(out, g);
  return { chans: out, loop: true };
}

/** A processed one-shot: { chans, loop: false }. */
export function makeOneShot(take, s, channels) {
  const chans = toChannels(take, channels);
  for (const c of chans) highpass(c, s.set.startsWith('amb_') ? 60 : 25);
  const { env, hop } = envelope5ms(chans);
  const peak = Math.max(...env);
  const iPeak = env.indexOf(peak);
  let iStart;
  if (s.trim === 'main') {
    // The main hit: back from the loudest frame to the last quiet frame before it.
    iStart = iPeak;
    while (iStart > 0 && env[iStart - 1] > peak - 24) iStart--;
  } else {
    iStart = env.findIndex((v) => v > peak - 36);
  }
  const start = Math.max(0, iStart * hop - Math.round(RATE * 0.004));
  let iEnd = env.length - 1;
  while (iEnd > iPeak && env[iEnd] < peak - 54) iEnd--;
  let end = Math.min(chans[0].length, (iEnd + 4) * hop);
  if (s.maxLen) end = Math.min(end, start + Math.round(s.maxLen * RATE));
  const len = roundUp(end - start);
  const out = chans.map((c) => {
    const o = new Float32Array(len);
    for (let i = 0; i < len && start + i < c.length; i++) o[i] = c[start + i];
    return o;
  });
  // Fades: 2 ms in; out over the last 30 ms, longer when the take was cut off while still sounding.
  const fadeIn = Math.round(RATE * 0.002);
  const tailDb = db(rmsOf(out, len - hop * 2, len)) - peak;
  const fadeOut = Math.min(len >> 1, Math.round(RATE * (tailDb > -40 ? 0.35 : 0.03)));
  for (const o of out) {
    for (let i = 0; i < fadeIn; i++) o[i] *= i / fadeIn;
    for (let i = 0; i < fadeOut; i++) o[len - 1 - i] *= Math.sin(((i / fadeOut) * Math.PI) / 2);
  }
  scale(out, fromDb(-1 + (s.gain ?? 0)) / Math.max(1e-6, peakOf(out)));
  return { chans: out, loop: false };
}

/**
 * Freehub click trains: cut single clicks from the take and lay them out at fixed rates. Returns one
 * loop per rate, each tagged with its exact clicks per second.
 */
export function makeClickTrains(take, s) {
  const x = toChannels(take, 1)[0];
  highpass(x, 400);
  const hp = x.slice();
  highpass(hp, 1500);
  const hop = Math.round(RATE * 0.0005);
  const env = [];
  for (let i = 0; i + hop <= hp.length; i += hop) {
    let m = 0;
    for (let j = i; j < i + hop; j++) m = Math.max(m, Math.abs(hp[j]));
    env.push(m);
  }
  const sorted = [...env].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length / 2)];
  // Peaks: local maxima over +-15 ms, well above the floor.
  const W = Math.round(0.015 / 0.0005);
  const cands = [];
  for (let i = W; i < env.length - W; i++) {
    if (env[i] < floor * 5) continue;
    let max = true;
    for (let j = i - W; j <= i + W; j++) if (env[j] > env[i]) max = false;
    if (max) cands.push({ at: i * hop, level: env[i] });
  }
  // The most typical clicks (closest to the median level), so none stands out in the train.
  const med = cands.map((c) => c.level).sort((a, b) => a - b)[Math.floor(cands.length / 2)];
  cands.sort((a, b) => Math.abs(Math.log(a.level / med)) - Math.abs(Math.log(b.level / med)));
  const pre = Math.round(RATE * 0.0015);
  const len = Math.round(RATE * 0.016);
  const clicks = cands.slice(0, 10).map((c) => {
    const o = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const v = x[c.at - pre + i] ?? 0;
      const fin = Math.min(1, i / 20);
      const fout = i > len - 300 ? (len - i) / 300 : 1;
      o[i] = v * fin * fout;
    }
    const p = o.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    for (let i = 0; i < len; i++) o[i] /= p;
    return o;
  });
  if (clicks.length < 4) throw new Error(`${s.id}: only ${clicks.length} clean clicks found`);
  let seed = 0x5eed;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const trains = [];
  for (const rate of s.rates) {
    const body = roundUp(Math.round((s.trainLen ?? 0.6) * RATE));
    const n = Math.max(4, Math.round((body / RATE) * rate));
    const spacing = body / n;
    const out = new Float32Array(body);
    for (let k = 0; k < n; k++) {
      const c = clicks[Math.floor(rnd() * clicks.length)];
      const at = Math.round(k * spacing + (rnd() - 0.5) * 0.04 * spacing);
      const g = 0.8 + rnd() * 0.2;
      for (let i = 0; i < c.length; i++) out[(((at + i) % body) + body) % body] += c[i] * g;
    }
    const chans = [out];
    scale(chans, fromDb(-18 - db(rmsOf(chans))));
    scale(chans, Math.min(1, fromDb(-1) / peakOf(chans)));
    trains.push({ chans, loop: true, rate: +((n * RATE) / body).toFixed(3) });
  }
  return trains;
}

// ------------------------------------------------------------------ main

function takePath(raw, id, take) {
  return path.join(raw, id, `take${take}.wav`);
}

/** Every processed segment of one manifest entry (variations for one-shots, trains for clicks). */
export function processSound(raw, s, channels, takes = null) {
  const picks = takes ?? (Array.isArray(s.pick) ? s.pick : [s.pick]);
  const out = [];
  for (const t of picks) {
    const take = readWav(takePath(raw, s.id, t));
    if (s.build === 'clicks') out.push(...makeClickTrains(take, s));
    else if (s.loop) out.push(makeLoop(take, s, channels));
    else out.push(makeOneShot(take, s, channels));
  }
  return out;
}

function encodeMp3(ffmpeg, wav, mp3, kbps) {
  const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', `${kbps}k`, '-ar', String(RATE), mp3]);
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr}`);
}

function main() {
  const raw = arg('raw');
  if (!raw) {
    console.error('usage: node tools/sfx/build.mjs --raw <raw dir>');
    process.exit(2);
  }
  const ffmpeg = ffmpegPath();
  const manifest = JSON.parse(fs.readFileSync(path.join(here, 'sounds.json'), 'utf8'));
  const sets = manifest.sets;
  const outDir = path.join(root, 'public/sfx');
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'loamline-sfx-'));
  const table = {};
  let total = 0;
  for (const [setId, cfg] of Object.entries(sets)) {
    const sounds = manifest.sounds.filter((s) => s.set === setId && s.pick != null);
    if (!sounds.length) continue;
    const ch = cfg.channels;
    const parts = [];
    const segs = {};
    let cursor = GAP;
    for (const s of sounds) {
      const name = s.as ?? s.id;
      segs[name] = [];
      for (const p of processSound(raw, s, ch)) {
        const body = p.chans[0].length;
        if (p.loop) {
          // [last PAD of body][body][first PAD of body]
          const padded = p.chans.map((c) => {
            const o = new Float32Array(body + 2 * PAD);
            for (let i = 0; i < PAD; i++) o[i] = c[(((body - PAD + i) % body) + body) % body];
            o.set(c, PAD);
            for (let i = 0; i < PAD; i++) o[PAD + body + i] = c[i % body];
            return o;
          });
          parts.push({ at: cursor, chans: toChannels(padded, ch) });
          const seg = { at: cursor + PAD, len: body, loop: true };
          if (p.rate) seg.rate = p.rate;
          segs[name].push(seg);
          cursor += body + 2 * PAD + GAP;
        } else {
          parts.push({ at: cursor, chans: toChannels(p.chans, ch) });
          segs[name].push({ at: cursor, len: body });
          cursor += body + GAP;
        }
      }
    }
    const length = cursor + GAP;
    const sprite = Array.from({ length: ch }, () => new Float32Array(length));
    for (const p of parts) for (let c = 0; c < ch; c++) sprite[c].set(p.chans[c], p.at);
    const wav = path.join(tmp, `${setId}.wav`);
    const mp3 = path.join(tmp, `${setId}.mp3`);
    writeWav(wav, sprite);
    encodeMp3(ffmpeg, wav, mp3, cfg.kbps);
    const bytes = fs.readFileSync(mp3);
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
    const file = `${setId}.${hash}.mp3`;
    for (const old of fs.readdirSync(outDir)) if (old.startsWith(`${setId}.`) && old !== file) fs.rmSync(path.join(outDir, old));
    fs.writeFileSync(path.join(outDir, file), bytes);
    table[setId] = { file: `sfx/${file}`, bytes: bytes.length, secs: +(length / RATE).toFixed(2), segs };
    total += bytes.length;
    console.log(`${file}: ${(bytes.length / 1024).toFixed(0)} KB, ${(length / RATE).toFixed(1)} s, ${ch === 1 ? 'mono' : 'stereo'} ${cfg.kbps} kbps, ${Object.keys(segs).length} sounds`);
  }
  // Sets no longer built lose their files too.
  for (const old of fs.readdirSync(outDir)) if (!Object.values(table).some((t) => t.file === `sfx/${old}`)) fs.rmSync(path.join(outDir, old));
  fs.rmSync(tmp, { recursive: true, force: true });
  writeTable(table);
  console.log(`total ${(total / 1024).toFixed(0)} KB`);
}

function writeTable(table) {
  const lines = [
    '// Generated by tools/sfx/build.mjs from tools/sfx/sounds.json: do not edit by hand.',
    '// Offsets and lengths are in samples at SFX_RATE, inside each set\'s decoded sprite.',
    '',
    'export interface SfxSeg {',
    '  at: number;',
    '  len: number;',
    '  /** A seamless loop region (loopStart = at, loopEnd = at + len). */',
    '  loop?: boolean;',
    '  /** Click trains: clicks per second at playback rate 1. */',
    '  rate?: number;',
    '}',
    '',
    'export interface SfxSet {',
    '  file: string;',
    '  bytes: number;',
    '  segs: Record<string, SfxSeg[]>;',
    '}',
    '',
    'export const SFX_RATE = 44100;',
    '',
    'export const SFX_SETS: Record<string, SfxSet> = {',
  ];
  for (const [id, t] of Object.entries(table)) {
    lines.push(`  ${id}: {`);
    lines.push(`    file: '${t.file}',`);
    lines.push(`    bytes: ${t.bytes},`);
    lines.push('    segs: {');
    for (const [name, segs] of Object.entries(t.segs)) {
      const items = segs.map((g) => `{ at: ${g.at}, len: ${g.len}${g.loop ? ', loop: true' : ''}${g.rate ? `, rate: ${g.rate}` : ''} }`);
      lines.push(`      ${name}: [${items.join(', ')}],`);
    }
    lines.push('    },');
    lines.push('  },');
  }
  lines.push('};', '');
  fs.writeFileSync(path.join(root, 'src/audio/sfxSprites.ts'), lines.join('\n'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
