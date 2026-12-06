// Generate the raw sound-effect takes listed in tools/sfx/sounds.json with ElevenLabs.
//
//   node tools/sfx/generate.mjs --out <raw dir> [--only id,id,...] [--takes N] [--dry]
//
// The raw takes (lossless WAV, one folder per sound) are working material: keep them outside the
// repo. tools/sfx/build.mjs turns the picked takes into the game's sprite bundles in public/sfx/.
//
// - The API key comes from ELEVENLABS_API_KEY, or from loamline/.env when that is not set. It is
//   never printed or written anywhere.
// - A take that already exists on disk is skipped, so a rerun never pays twice.
// - Every generation is logged to <out>/credits.jsonl with its cost (from the subscription's
//   character count before and after, and the cost header when the API sends one).
// - A quota or permission error stops the run at once.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');

function arg(name, fallback = undefined) {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}

const outDir = arg('out', process.env.SFX_RAW_DIR);
if (!outDir || outDir === true) {
  console.error('usage: node tools/sfx/generate.mjs --out <raw dir> [--only id,id] [--takes N] [--dry]');
  process.exit(2);
}
if (path.resolve(outDir).startsWith(root + path.sep)) {
  console.error('raw takes must live outside the repo (pass a scratch folder to --out)');
  process.exit(2);
}
const only = typeof arg('only') === 'string' ? new Set(arg('only').split(',')) : null;
const takeCap = arg('takes') ? Number(arg('takes')) : Infinity;
const dry = !!arg('dry');

const manifest = JSON.parse(fs.readFileSync(path.join(here, 'sounds.json'), 'utf8'));
const model = manifest.model ?? 'eleven_text_to_sound_v3';
const format = manifest.format ?? 'wav_44100';

if (!process.env.ELEVENLABS_API_KEY) {
  try {
    process.loadEnvFile(path.join(root, '.env'));
  } catch {
    // no .env: the client reports the missing key
  }
}
const client = new ElevenLabsClient();

/** Characters (credits) used so far this billing period, or null when the key may not read it. */
async function creditsUsed() {
  try {
    const s = await client.user.subscription.get();
    return typeof s.characterCount === 'number' ? s.characterCount : null;
  } catch {
    return null;
  }
}

function fatal(err) {
  const status = err?.statusCode ?? err?.status;
  const body = JSON.stringify(err?.body ?? err?.message ?? '');
  return status === 401 || status === 402 || status === 403 || /quota|credits|limit|permission|unauthori/i.test(body);
}

async function readAll(stream) {
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks);
}

fs.mkdirSync(outDir, { recursive: true });
const log = fs.createWriteStream(path.join(outDir, 'credits.jsonl'), { flags: 'a' });
let spent = 0;
let made = 0;

for (const s of manifest.sounds) {
  if (only && !only.has(s.id)) continue;
  const dir = path.join(outDir, s.id);
  fs.mkdirSync(dir, { recursive: true });
  const takes = Math.min(s.takes ?? 1, takeCap);
  for (let t = 1; t <= takes; t++) {
    const file = path.join(dir, `take${t}.wav`);
    if (fs.existsSync(file)) continue;
    if (dry) {
      console.log(`would generate ${s.id} take ${t} (${s.duration ?? 'auto'} s${s.loop ? ', loop' : ''})`);
      continue;
    }
    const before = await creditsUsed();
    let res;
    try {
      res = await client.textToSoundEffects
        .convert({
          text: s.prompt,
          modelId: model,
          outputFormat: format,
          durationSeconds: s.duration,
          promptInfluence: s.prompt_influence ?? 0.4,
          loop: !!s.loop,
        })
        .withRawResponse();
    } catch (err) {
      console.error(`${s.id} take ${t}: ${err?.statusCode ?? ''} ${JSON.stringify(err?.body ?? err?.message ?? err)}`);
      if (fatal(err)) {
        console.error('stopping: quota or permission error');
        process.exit(1);
      }
      continue;
    }
    const audio = await readAll(res.data);
    const h = res.rawResponse.headers;
    const header = h.get('character-cost') ?? h.get('x-character-count') ?? null;
    const after = await creditsUsed();
    // The header is exact per request; the counter difference is only a fallback (wrong when runs overlap).
    const cost = header !== null ? Number(header) : before !== null && after !== null ? after - before : null;
    if (typeof cost === 'number') spent += cost;
    made++;
    // WAV as delivered; raw PCM gets a header so every tool can read it.
    const wav = format.startsWith('pcm_') ? pcmToWav(audio, Number(format.split('_')[1])) : audio;
    fs.writeFileSync(file, wav);
    const meta = { id: s.id, take: t, prompt: s.prompt, duration: s.duration, loop: !!s.loop, prompt_influence: s.prompt_influence ?? 0.4, model, format, cost, costHeader: header, requestId: h.get('request-id'), at: new Date().toISOString() };
    fs.writeFileSync(path.join(dir, `take${t}.json`), JSON.stringify(meta, null, 2));
    log.write(JSON.stringify(meta) + '\n');
    console.log(`${s.id} take ${t}: ${(audio.length / 1024).toFixed(0)} KB, cost ${cost ?? '?'}${header !== null ? ` (header ${header})` : ''}`);
  }
}
log.end();
console.log(`${made} generated, ${spent} credits`);

function pcmToWav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
