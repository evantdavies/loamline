/**
 * Game-mode rules that don't depend on the network: who is knocked out at the end of an elimination
 * round, and how standings are ordered in each mode. Pure functions, so the host, every peer's
 * standings and the tests all use the same rules.
 */
import { GameMode, PeerId } from './types';

/** One racer's result in a closed elimination round. */
export interface RoundEntry {
  id: PeerId;
  /** Seconds from GO, or null: did not finish (retired, crashed out, or still riding at the close). */
  finishTime: number | null;
  /** Left the room (or lost connection) during the round. */
  gone: boolean;
}

/**
 * Who is knocked out after an elimination round:
 *   - anyone who left is out;
 *   - of the riders still here, anyone who did not finish is out - unless nobody finished, in which
 *     case nobody can be told apart and nobody is out (the round is run again);
 *   - if everyone here finished, the slowest is out; riders tied on the slowest time (to the
 *     millisecond) all go out together, unless that would be everyone (then nobody is out).
 * A round never knocks out every remaining rider, so a series always ends with a winner (or, if
 * everyone left, nobody).
 */
export function eliminate(entries: readonly RoundEntry[]): PeerId[] {
  const out = new Set<PeerId>();
  const here: RoundEntry[] = [];
  for (const e of entries) {
    if (e.gone) out.add(e.id);
    else here.push(e);
  }
  if (here.length >= 2) {
    const ms = (t: number): number => Math.round(t * 1000);
    const finishers = here.filter((e) => e.finishTime !== null);
    const dnf = here.filter((e) => e.finishTime === null);
    if (dnf.length > 0) {
      if (finishers.length > 0) for (const e of dnf) out.add(e.id);
    } else {
      const slowest = Math.max(...finishers.map((e) => ms(e.finishTime!)));
      const tied = finishers.filter((e) => ms(e.finishTime!) === slowest);
      if (tied.length < here.length) for (const e of tied) out.add(e.id);
    }
  }
  return entries.filter((e) => out.has(e.id)).map((e) => e.id);
}

/** What the standings order needs to know about a racer. */
export interface StandingEntry {
  finishTime: number | null;
  /** Live score while riding; the run's final score once finished. */
  score: number;
  progress: number;
  /** Retired or left. */
  out: boolean;
  slot: number;
}

/**
 * Standings comparator (negative: `a` ranks ahead).
 *   race / elim: finishers by time, then riders still going by progress, then retired / left.
 *   jam (live):  everyone still in it by score (finished or not), then retired / left by score.
 *   jam (final): finishers by score, ties broken by time; then non-finishers by score.
 */
export function compareStanding(mode: GameMode, final: boolean, a: StandingEntry, b: StandingEntry): number {
  if (mode === 'jam') {
    const group = (p: StandingEntry): number => (final ? (p.finishTime !== null ? 0 : 1) : p.out ? 1 : 0);
    const ga = group(a);
    const gb = group(b);
    if (ga !== gb) return ga - gb;
    if (a.score !== b.score) return b.score - a.score;
    if (a.finishTime !== null && b.finishTime !== null && a.finishTime !== b.finishTime) return a.finishTime - b.finishTime;
    if ((a.finishTime === null) !== (b.finishTime === null)) return a.finishTime !== null ? -1 : 1;
    if (a.progress !== b.progress) return b.progress - a.progress;
    return a.slot - b.slot;
  }
  const group = (p: StandingEntry): number => (p.finishTime !== null ? 0 : p.out ? 2 : 1);
  const ga = group(a);
  const gb = group(b);
  if (ga !== gb) return ga - gb;
  if (ga === 0 && a.finishTime !== b.finishTime) return (a.finishTime ?? 0) - (b.finishTime ?? 0);
  if (ga !== 0 && a.progress !== b.progress) return b.progress - a.progress;
  return a.slot - b.slot;
}

/** Display name of a mode. */
export const MODE_NAMES: Record<GameMode, string> = { race: 'Race', jam: 'Trick Jam', elim: 'Elimination' };
export const MODE_BLURBS: Record<GameMode, string> = {
  race: 'First to the bottom wins.',
  jam: 'Highest trick score wins. Scores show live; finish the run for it to count.',
  elim: 'Several rounds on one trail. After each, the slowest rider (and anyone who didn’t finish) is out and watches. Last rider left wins.',
};
