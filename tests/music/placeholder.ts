/**
 * Placeholder "Suno" stems for testing tools/music/prepare.mjs and the recorded player without the
 * real audio: the generated score rendered one layer at a time (it is deterministic, so the stems are
 * sample-locked), at a tempo a little off the nominal one, with 1.1 s of silence, a quiet pad-only
 * intro and a cadence ending. Driven by placeholder.mjs.
 */
import { MusicEngine, MusicFeed } from '../../src/audio/MusicEngine';
import { THEME_STYLES } from '../../src/audio/MusicScore';

const SR = 44100;

async function renderLayer(theme: string, bpm: number, solo: string[] | null, seconds: number): Promise<string> {
  const ctx = new OfflineAudioContext(2, SR * seconds, SR);
  const me = new MusicEngine(ctx, ctx.destination);
  if (solo) me.debugSolo(solo);
  me.setVolume(0.375, 0);
  const style = { ...THEME_STYLES[theme], bpm };
  const dt = 1 / 30;
  let went = false;
  let finished = false;
  let started = false;
  for (let f = 0; f <= seconds * 30; f++) {
    const t = f * dt;
    if (!started && t >= 1.1) {
      started = true;
      me.setPiece(style, 4242, 3, 'intro', t);
    }
    if (!started) continue;
    if (!went && t >= 8.4) {
      went = true;
      me.go(t);
    }
    if (!finished && t >= seconds - 8) {
      finished = true;
      me.finish(false, t);
    }
    const feed: MusicFeed = { speed: 0, grounded: true, airTime: 0, crashed: false, comboCount: 0, countdownLeft: null, fixedIntensity: went ? 1 : null };
    me.update(t, dt, feed);
    me.tick(t);
  }
  const buf = await ctx.startRendering();
  return wavBase64(buf.getChannelData(0), buf.getChannelData(1));
}

function wavBase64(L: Float32Array, R: Float32Array): string {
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
  const bytes = new Uint8Array(b);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

(window as unknown as { placeholder: unknown }).placeholder = { renderLayer };
(window as unknown as { placeholderReady: boolean }).placeholderReady = true;
