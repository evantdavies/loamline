/**
 * Host election.
 *
 * THE RULE
 * --------
 * 1. Every host broadcasts a claim (its room snapshot) carrying an `epoch`. Every peer follows the
 *    best claim it can hear from a live peer (connected and heard from within HOST_TIMEOUT_MS).
 * 2. Claims are ranked by `claimBeats` below:
 *      a. If the two rooms are on different races (different race key) and exactly one of them has a
 *         race running (countdown or racing), the running race wins - so nobody's race is reset when
 *         it can be avoided.
 *      a2. A room someone created beats a joiner's provisional room (a joiner that heard no host in
 *         time and opened the code itself, and still has nobody else in it): a slow peer-to-peer
 *         link must not hand the creator's room - and the trail they picked - to the joiner.
 *      b. Higher epoch wins. Epochs only grow: every succession takes max(known epochs) + 1 and
 *         carries the room state it last knew, so a higher epoch is the more recent copy of the room.
 *      c. More active players wins (a lone peer that self-hosted an empty code yields to a real room).
 *      d. Lower peer id wins.
 * 3. Succession: when the followed host leaves or is silent for HOST_TIMEOUT_MS, every peer looks at
 *    the player list (join order) it last received from that host and picks the first live, non-left
 *    player other than the old host. That player takes over with epoch + 1 and the room state as it
 *    last knew it (phase, race key, GO time and close time are on the shared room clock, so the
 *    countdown/race carries on unchanged). Others follow its claim. If that player doesn't claim
 *    within HOST_TIMEOUT_MS, the next one in line does.
 * 4. Two simultaneous hosts (same-code creation, two joiners timing out together, a healed network
 *    split, two successors with different views) resolve through rule 2: the loser hears the
 *    winner's claim, steps down, and asks the winner to admit it. A loser whose race key matches the
 *    winner's keeps its own race result (its finish/progress is re-sent to the new host).
 *
 * WHO MAY CHALLENGE A LIVE HOST
 * -----------------------------
 * While the followed host is live, a claim from another peer is only considered if the claimant is
 * an *outsider* - not an active member of our room, or a member we hadn't heard from for
 * HOST_TIMEOUT_MS (i.e. coming back from the other side of a split) - or, within ELECTION_SETTLE_MS
 * of an election, a rival with the same epoch (two successors that picked themselves), or a member
 * whose own heartbeats say it is hosting (it split off: e.g. only its side saw a relay reconnect as
 * our host leaving). A room member therefore cannot depose a live host just by forging a snapshot.
 * A host that resumes after a long `update()` gap (tab asleep) assumes it may have been replaced: it
 * stops announcing for a short listening window and follows any live claim it hears, whatever its
 * rank - except that it never leaves a running race for a claim that isn't racing (rule 2a).
 *
 * Residual risk (documented, not solved): election is cooperative. A hostile outsider can still
 * present a winning claim; we follow it, and if it does not admit us within ADMIT_TIMEOUT_MS we
 * blacklist it and restore the room we had (re-hosting it if we were the host).
 */
import { PeerId } from './types';

export interface Claim {
  id: PeerId;
  epoch: number;
  /** A race is running (countdown or racing). */
  active: boolean;
  /** Race key of the room's current/last race (null if no race yet). */
  rk: string | null;
  /** Active (non-left) players. */
  count: number;
  /** A joiner's self-opened room with nobody else in it yet (rule 2a2). */
  provisional?: boolean;
}

/** True when claim `a` should win over claim `b`. A strict total order on distinct peer ids. */
export function claimBeats(a: Claim, b: Claim): boolean {
  if (a.rk !== b.rk && a.active !== b.active) return a.active;
  if (!!a.provisional !== !!b.provisional) return !a.provisional;
  if (a.epoch !== b.epoch) return a.epoch > b.epoch;
  if (a.count !== b.count) return a.count > b.count;
  return a.id < b.id;
}
