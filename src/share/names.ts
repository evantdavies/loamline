/** Rider names from links and storage. Pure. */

export const MAX_NAME_CHARS = 16;

/**
 * Make a rider name safe to show anywhere: no control or format characters (that includes bidi
 * overrides and zero-width characters), no markup characters, single spaces, at most 16 characters.
 */
export function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let s = raw.slice(0, 256);
  try {
    s = s.normalize('NFC');
  } catch {
    // keep as is
  }
  s = s.replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}]/gu, '');
  s = s.replace(/[<>&"'`\\]/g, '');
  s = s.replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, MAX_NAME_CHARS).join('').trim();
}

