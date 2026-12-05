/**
 * Rider names on the world boards: a small filter for profanity and slurs, shared by the game (it
 * says so before a submit) and the server (it refuses the submit). Pure.
 *
 * Names are short (16 characters, src/share/names.ts), so the check is simple: fold the name to
 * plain lowercase letters (accents stripped, look-alike digits and symbols read as the letters they
 * stand for, repeats squeezed), then look for blocked stems. The worst words are blocked anywhere
 * in the name, run together or spelt with gaps; milder ones only as a whole word, so ordinary names
 * that happen to contain them ("Scunthorpe" problem) still pass.
 */
import { sanitizeName } from '../share/names';

export { sanitizeName };

/** Look-alike characters read as letters. */
const LEET: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '2': 'z',
  '3': 'e',
  '4': 'a',
  '@': 'a',
  '5': 's',
  $: 's',
  '6': 'g',
  '7': 't',
  '+': 't',
  '8': 'b',
  '9': 'g',
  '(': 'c',
  '€': 'e',
  '£': 'l',
};

/**
 * Blocked anywhere, even inside a longer word or with the letters spaced out. Each is matched as
 * written and with repeated letters squeezed (so a doubled letter folds to the stem); the country
 * names that share a squeezed stem are in ALLOW.
 */
const ANYWHERE = [
  'nigga', 'niger', 'nignog', 'faggot', 'fagot', 'chink', 'gook', 'raghead', 'towelhead', 'sandnig', 'beaner', 'wetback',
  'tranny', 'trany', 'retard', 'shemale', 'jigaboo', 'porchmonk', 'zipperhead', 'golliwog', 'lesbo', 'hitler', 'kkk',
  'whitepower', 'rapist', 'pedo', 'paedo', 'molest', 'fuck', 'fck', 'fvck', 'phuck', 'motherf', 'cunt', 'twat', 'whore',
  'slut', 'bitch', 'biatch', 'cocksuck', 'vagina', 'pussy', 'titty', 'jizz', 'dildo', 'jerkof', 'blowjob', 'handjob',
  'butthole', 'asshole', 'arsehole', 'bastard', 'bollock', 'shit', 'porn', 'orgasm', 'killyour', 'suicide',
];

/**
 * Blocked only as a whole word (after folding), because as part of a longer word they are innocent
 * (class, assess, Scunthorpe, analysis, cumulus, swanky, thorny...).
 */
const WHOLE_WORD = [
  'ass', 'arse', 'ho', 'hoe', 'hoes', 'tit', 'tits', 'fag', 'fags', 'spaz', 'spastic', 'gay', 'die', 'kill', 'sucks', 'crap',
  'nig', 'jap', 'japs', 'gyp', 'gypo', 'spic', 'spics', 'coon', 'coons', 'paki', 'pakis', 'wog', 'wogs', 'dyke', 'dykes',
  'kike', 'kikes', 'kyke', 'nazi', 'nazis', 'heil', 'homo', 'homos', 'rape', 'raped', 'raper', 'rapes', 'raping', 'fuk',
  'fuks', 'kunt', 'cock', 'cocks', 'dick', 'dicks', 'penis', 'cum', 'cums', 'semen', 'boob', 'boobs', 'anal', 'anus', 'sex',
  'sexy', 'nude', 'nudes', 'naked', 'horny', 'boner', 'erect', 'wank', 'wanker', 'wankers', 'piss', 'pissed', 'kys', 'darkie',
  'darky', 'shite', 'twats', 'cnt',
];

/** Allowed despite containing a blocked stem: whole folded words. */
const ALLOW = new Set(['scunthorpe', 'nigeria', 'nigerian', 'niger', 'shiitake', 'shitake', 'pussycat', 'pussywillow', 'cockatoo', 'peacock', 'hancock', 'pedometer', 'torpedo', 'speedo']);

/** Each stem with repeats squeezed, when that still leaves something distinctive (4+ letters: not "kkk" -> "k"). */
const SQUEEZED = new Map(ANYWHERE.map((s) => [s, squeeze(s).length >= 4 ? squeeze(s) : ''] as const));

function fold(raw: string): string {
  let s = raw.toLowerCase();
  try {
    s = s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
  } catch {
    // keep as is
  }
  let out = '';
  for (const ch of s) {
    const m = LEET[ch];
    if (m) out += m;
    else if (ch >= 'a' && ch <= 'z') out += ch;
    else out += ' ';
  }
  return out;
}

/** Squeeze runs of the same letter ("fuuuck" -> "fuck", "assss" -> "as"; whole words are checked both ways). */
function squeeze(s: string): string {
  return s.replace(/([a-z])\1+/g, '$1');
}

/**
 * True when `name` may be shown on a world board. Assumes nothing: cleans with sanitizeName first,
 * and an empty name is not allowed.
 */
export function nameAllowed(name: unknown): boolean {
  const clean = sanitizeName(name);
  if (!clean) return false;
  const words = fold(clean).split(/\s+/).filter(Boolean);
  if (!words.length) return true; // only symbols the folding does not read (e.g. other scripts): nothing to match
  for (const w of words) {
    if (ALLOW.has(w)) continue;
    const sq = squeeze(w);
    if (WHOLE_WORD.includes(w) || WHOLE_WORD.includes(sq)) return false;
    for (const stem of ANYWHERE) if (w.includes(stem) || (SQUEEZED.get(stem) && sq.includes(SQUEEZED.get(stem)!))) return false;
  }
  // Spaced out or split by symbols ("f u c k", "n.i.g.g.a"): the letters run together.
  const joined = words.join('');
  const joinedSq = squeeze(joined);
  if (!ALLOW.has(joined)) {
    for (const stem of ANYWHERE) {
      const st = SQUEEZED.get(stem);
      if (!st) continue; // short stems run together would catch innocent pairs of words
      if (joinedSq.includes(st) && !words.some((w) => ALLOW.has(w) && squeeze(w).includes(st))) return false;
    }
  }
  return true;
}
