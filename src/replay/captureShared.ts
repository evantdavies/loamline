/** Helpers shared by photo mode and clip export: saving, sharing, picking a recorder format. */

/** Start a download of the blob. Returns the object URL; the caller revokes it when it closes. */
export function downloadBlob(blob: Blob, name: string): string {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  return url;
}

/** True when the browser can hand files to the system share sheet (phones, some desktops). */
export function canShareFiles(): boolean {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    const probe = new File([new Uint8Array([137, 80, 78, 71])], 'probe.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/** Hand the file to the Web Share API. 'unsupported' means the caller should download instead. */
export async function shareBlob(blob: Blob, name: string, title: string): Promise<'shared' | 'cancelled' | 'unsupported'> {
  try {
    const file = new File([blob], name, { type: blob.type });
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function' || !navigator.canShare({ files: [file] })) return 'unsupported';
    await navigator.share({ files: [file], title });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    console.warn('share failed', err);
    return 'unsupported';
  }
}

export function fileStamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

export interface RecorderFormat {
  mimeType: string;
  /** File extension. */
  ext: 'webm' | 'mp4';
  label: string;
}

/** Candidates in order of preference: WebM where it records (Chromium, Firefox), else MP4 (Safari). */
export const RECORDER_CANDIDATES: RecorderFormat[] = [
  // VP8 first: it encodes in real time on far slower hardware than VP9, and plays everywhere WebM does.
  { mimeType: 'video/webm;codecs=vp8', ext: 'webm', label: 'WebM (VP8)' },
  { mimeType: 'video/webm;codecs=vp9', ext: 'webm', label: 'WebM (VP9)' },
  { mimeType: 'video/webm', ext: 'webm', label: 'WebM' },
  { mimeType: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4', label: 'MP4 (H.264)' },
  { mimeType: 'video/mp4;codecs=avc1', ext: 'mp4', label: 'MP4 (H.264)' },
  { mimeType: 'video/mp4', ext: 'mp4', label: 'MP4' },
];

/** What this browser can record a canvas into, or why it can't. */
export function pickRecorderFormat(canvas: HTMLCanvasElement | null): RecorderFormat | { error: string } {
  if (typeof MediaRecorder === 'undefined') return { error: "This browser can't record video (no MediaRecorder)." };
  if (!canvas || typeof (canvas as HTMLCanvasElement & { captureStream?: unknown }).captureStream !== 'function') {
    return { error: "This browser can't record the game view (no canvas capture)." };
  }
  const ok = (m: string) => {
    try {
      return typeof MediaRecorder.isTypeSupported !== 'function' || MediaRecorder.isTypeSupported(m);
    } catch {
      return false;
    }
  };
  const f = RECORDER_CANDIDATES.find((c) => ok(c.mimeType));
  return f ?? { error: "This browser can't record WebM or MP4 video." };
}

// ------------------------------------------------------------------------------ WebM duration
// MediaRecorder writes WebM as a live stream: no Duration in the header, so players show no length
// and some can't seek. Patch one in (Segment > Info > Duration, float64 in TimecodeScale units).

function readVint(b: Uint8Array, at: number, keepMarker: boolean): { value: number; len: number } | null {
  if (at >= b.length) return null;
  const first = b[at];
  let len = 1;
  let mask = 0x80;
  while (len <= 8 && !(first & mask)) {
    len++;
    mask >>= 1;
  }
  if (len > 8 || at + len > b.length) return null;
  let value = keepMarker ? first : first & (mask - 1);
  for (let i = 1; i < len; i++) value = value * 256 + b[at + i];
  return { value, len };
}

function isUnknownSize(b: Uint8Array, at: number, len: number): boolean {
  const mask = 0xff >> len;
  if ((b[at] & mask) !== mask) return false;
  for (let i = 1; i < len; i++) if (b[at + i] !== 0xff) return false;
  return true;
}

/** Returns a copy of the WebM with a Duration (ms) written into its Info, or the input unchanged. */
export function fixWebmDuration(input: Uint8Array, durationMs: number): Uint8Array {
  try {
    if (!(durationMs > 0)) return input;
    const b = input;
    // EBML header.
    const hid = readVint(b, 0, true);
    if (!hid || hid.value !== 0x1a45dfa3) return input;
    const hsz = readVint(b, hid.len, false);
    if (!hsz) return input;
    let p = hid.len + hsz.len + hsz.value;
    const sid = readVint(b, p, true);
    if (!sid || sid.value !== 0x18538067) return input;
    const ssz = readVint(b, p + sid.len, false);
    if (!ssz) return input;
    p += sid.len + ssz.len;
    // Walk the Segment's children to Info.
    for (let guard = 0; guard < 64 && p < b.length; guard++) {
      const id = readVint(b, p, true);
      if (!id) return input;
      const szAt = p + id.len;
      const sz = readVint(b, szAt, false);
      if (!sz) return input;
      if (id.value === 0x1549a966) {
        if (isUnknownSize(b, szAt, sz.len)) return input;
        const body = szAt + sz.len;
        const end = body + sz.value;
        let timecodeScale = 1e6;
        for (let q = body; q < end; ) {
          const cid = readVint(b, q, true);
          const csz = cid && readVint(b, q + cid.len, false);
          if (!cid || !csz) return input;
          if (cid.value === 0x4489) return input; // already has one
          if (cid.value === 0x2ad7b1) {
            let v = 0;
            for (let i = 0; i < csz.value; i++) v = v * 256 + b[q + cid.len + csz.len + i];
            if (v > 0) timecodeScale = v;
          }
          q += cid.len + csz.len + csz.value;
        }
        const newSize = sz.value + 11;
        if (newSize >= Math.pow(2, 7 * sz.len) - 1) return input;
        const dur = new Uint8Array(11);
        dur[0] = 0x44;
        dur[1] = 0x89;
        dur[2] = 0x88;
        new DataView(dur.buffer).setFloat64(3, (durationMs * 1e6) / timecodeScale);
        const out = new Uint8Array(b.length + 11);
        out.set(b.subarray(0, szAt), 0);
        // Re-encode Info's size in the same number of bytes.
        let v = newSize;
        for (let i = sz.len - 1; i >= 0; i--) {
          out[szAt + i] = v & 0xff;
          v = Math.floor(v / 256);
        }
        out[szAt] |= 0x80 >> (sz.len - 1);
        out.set(b.subarray(body, end), body);
        out.set(dur, end);
        out.set(b.subarray(end), end + 11);
        return out;
      }
      if (isUnknownSize(b, szAt, sz.len)) return input;
      p = szAt + sz.len + sz.value;
    }
  } catch {
    /* fall through */
  }
  return input;
}
