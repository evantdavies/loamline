/**
 * Lesson logic for the skills park. No DOM and no three.js: the engine calls `update(dt)` once per
 * riding step and the tutorial listens to `engine.events` to see what the rider did. `TutorialUI`
 * draws the cards from the public state here.
 *
 * A station is "entered" when the bike is between its run-in and the end of its zone. Leaving it
 * forward without having done the move is a miss: after a moment the bike is put back on the
 * run-in, rolling, for another go. After three misses the card offers Skip and a slower hint.
 * Moves already learned are never forced (the card still shows, and a tick still lands), unless the
 * rider picked that station from the checklist.
 */
import type { EngineEvent } from '../engine/EngineEvents';
import type { BikePhysicsState, PlayerProfile, ZoneId } from '../types';
import { CORE_STATIONS, SKILL_STATIONS, SKILLS_COMPLETE_REWARD, SkillStation } from './SkillsPark';

export const SKILLS_PARK_ID: ZoneId = 'skills_park';

/** The slice of the engine the tutorial needs (the real `GameEngine` satisfies it; tests fake it). */
export interface TutorialHost {
  readonly events: { on(cb: (e: EngineEvent) => void): () => void };
  readonly physics: { readonly state: BikePhysicsState };
  readonly profile: PlayerProfile;
  readonly currentZoneId: ZoneId;
  readonly mode: string;
  /** Put the bike on the trail at distance s, rolling at `speed` m/s. */
  debugWarp(s: number, speed: number): void;
  /** The engine's proper placement (on the ground, in a lane inside split lines); fakes may omit it. */
  placeAt?(s: number, speed: number): void;
  readonly sound?: { playChallengeComplete(): void };
  /** True in a multiplayer race; the tutorial stays out of those. Fakes may omit it. */
  readonly inNetRace?: boolean;
}

/** Saved progress, as stored in `profile.skillsPark`. */
export interface SkillsProgress {
  learned: Record<string, boolean>;
  rewarded?: boolean;
}

/** Read the saved progress, dropping anything that is not a known station (it came from storage). */
export function readSkills(profile: PlayerProfile): SkillsProgress {
  const raw = (profile as { skillsPark?: unknown }).skillsPark;
  const out: SkillsProgress = { learned: {} };
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as { learned?: unknown; rewarded?: unknown };
  if (r.learned && typeof r.learned === 'object' && !Array.isArray(r.learned)) {
    const own = r.learned as Record<string, unknown>;
    for (const st of SKILL_STATIONS) {
      if (Object.prototype.hasOwnProperty.call(own, st.id) && own[st.id] === true) out.learned[st.id] = true;
    }
  }
  if (r.rewarded === true) out.rewarded = true;
  return out;
}

/** "Skills 7/13": core moves learned, out of the core total. */
export function skillsCount(profile: PlayerProfile): { learned: number; total: number } {
  const p = readSkills(profile);
  return { learned: CORE_STATIONS.filter((s) => p.learned[s.id]).length, total: CORE_STATIONS.length };
}

/** A short-lived message on the card: a tick, a miss, a result. */
export interface TutorialFlash {
  kind: 'success' | 'miss' | 'info' | 'complete';
  text: string;
  /** Credits added by this success (first time only). */
  coins: number;
  time: number;
}

interface PassState {
  maxSpeed: number;
  leanMax: number;
  pumps: number;
  pumpGain: number; // km/h
  entrySpeed: number | null;
  trickPending: string | null;
  done: boolean;
  crashed: boolean;
}

const freshPass = (): PassState => ({
  maxSpeed: 0,
  leanMax: 0,
  pumps: 0,
  pumpGain: 0,
  entrySpeed: null,
  trickPending: null,
  done: false,
  crashed: false,
});

/** How long after a miss the bike is put back on the run-in (s). */
const RETURN_DELAY = 0.9;
/** After a crash, put the bike back before the engine's own rewind (2.1 s) would. */
const CRASH_RETURN = 1.3;
export const MISSES_FOR_SKIP = 3;

export class Tutorial {
  /** Every station, in riding order (also handy for test scripts). */
  public readonly stations = SKILL_STATIONS;
  /** Index into SKILL_STATIONS of the station the bike is in, or -1 between stations. */
  public current = -1;
  /** A station picked from the checklist: enforced even when already learned. */
  public focusId: string | null = null;
  /** Misses per station this session. */
  public misses: Record<string, number> = {};
  /** Stations skipped this session (no longer enforced). */
  public skipped = new Set<string>();
  public pass: PassState = freshPass();
  public flash: TutorialFlash | null = null;
  /** The finish line was crossed this run. */
  public finished = false;
  /** Bumped whenever something the card shows changes (other than live meters). */
  public version = 0;

  /** Seconds until the bike is put back on the run-in; -1 = not waiting. */
  private returnTimer = -1;
  private pendingFocus: string | null = null;
  private lastCrashAt = -99;
  private clock = 0;
  private listeners: Array<() => void> = [];

  constructor(private host: TutorialHost, private save: (p: PlayerProfile) => void) {
    host.events.on((e) => this.onEvent(e));
  }

  /** True while riding the skills park (not in a multiplayer race). */
  public get active(): boolean {
    return this.host.mode === 'riding' && this.host.currentZoneId === SKILLS_PARK_ID && !this.host.inNetRace;
  }

  public get station(): SkillStation | null {
    return this.current >= 0 ? SKILL_STATIONS[this.current] : null;
  }

  public get progress(): SkillsProgress {
    return readSkills(this.host.profile);
  }

  public isLearned(id: string): boolean {
    return this.progress.learned[id] === true;
  }

  /** Must the rider do this station before moving on? */
  public enforced(st: SkillStation): boolean {
    if (st.optional) return this.focusId === st.id;
    if (this.focusId === st.id) return true;
    return !this.isLearned(st.id) && !this.skipped.has(st.id);
  }

  public missesAt(id: string): number {
    return this.misses[id] ?? 0;
  }

  public onChange(cb: () => void): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private changed(): void {
    this.version++;
    for (const l of this.listeners) {
      try {
        l();
      } catch (err) {
        console.error('tutorial listener', err);
      }
    }
  }

  /** Ask for a station: the next park run starts there (see `run_begin`), or now if riding it. */
  public practice(id: string): void {
    const idx = SKILL_STATIONS.findIndex((s) => s.id === id);
    if (idx < 0) return;
    if (this.active) {
      this.focusId = id;
      this.skipped.delete(id);
      this.placeAt(idx);
      this.flash = null;
      this.changed();
    } else {
      this.pendingFocus = id;
    }
  }

  /** After three misses: stop enforcing this station and move to the next one. */
  public skip(): void {
    const st = this.station;
    if (!st) return;
    this.skipped.add(st.id);
    if (this.focusId === st.id) this.focusId = null;
    this.returnTimer = -1;
    const next = this.current + 1;
    if (next < SKILL_STATIONS.length) this.placeAt(next);
    this.flash = { kind: 'info', text: `Skipped ${st.name}. Pick it from the list any time.`, coins: 0, time: this.clock };
    this.changed();
  }

  private placeAt(idx: number): void {
    const st = SKILL_STATIONS[idx];
    this.returnTimer = -1;
    if (this.host.placeAt) this.host.placeAt(st.runIn, st.runInSpeed);
    else this.host.debugWarp(st.runIn, st.runInSpeed);
    this.current = idx;
    this.pass = freshPass();
  }

  // ------------------------------------------------------------------------------------------
  private onEvent(e: EngineEvent): void {
    if (e.type === 'run_begin') {
      this.reset();
      if (e.zoneId === SKILLS_PARK_ID && this.pendingFocus) {
        const id = this.pendingFocus;
        this.pendingFocus = null;
        this.practice(id);
      }
      this.pendingFocus = null;
      return;
    }
    if (!this.active) return;
    if (e.type === 'finish') {
      this.finished = true;
      this.current = -1;
      this.flash = { kind: 'complete', text: 'Park complete', coins: 0, time: this.clock };
      this.changed();
      return;
    }
    if (e.type === 'crash') this.lastCrashAt = this.clock;
    const st = this.station;
    if (!st || this.pass.done) return;
    const g = st.goal;
    switch (e.type) {
      case 'log_clear':
        if (g.kind === 'log') this.succeed(st, '');
        break;
      case 'pump':
        if (g.kind === 'pump') {
          this.pass.pumps += 1;
          this.pass.pumpGain += e.gain * 3.6;
          this.changed();
          if (this.pass.pumps >= g.count) this.succeed(st, `Pumping gave you +${Math.round(this.pass.pumpGain)} km/h for free`);
        }
        break;
      case 'trick':
        if (g.kind === 'trick' && g.names.includes(e.name)) {
          this.pass.trickPending = e.name;
          this.changed();
        }
        break;
      case 'landing':
        if (g.kind === 'trick' && this.pass.trickPending) {
          this.succeed(st, e.quality === 'sketchy' ? 'Landed. Let go earlier for a cleaner one.' : '');
        } else if (g.kind === 'land' && e.airTime >= g.airTime) {
          if (e.quality !== 'sketchy') this.succeed(st, e.quality === 'stomped' ? 'Stomped it' : '');
          else this.note('Sketchy landing: let go of everything in the air and it lands itself');
        } else if (g.kind === 'trick' && e.airTime > 0.3 && st.zoneStart <= this.host.physics.state.trailS) {
          this.note(this.missHint(st.id));
        }
        break;
      case 'crash':
        this.pass.crashed = true;
        if (this.pass.trickPending) this.pass.trickPending = null;
        if (this.enforced(st)) this.miss(st, 'Crashed', 0); // put back once the crash has played out (CRASH_RETURN)
        break;
      case 'rewind':
        if (g.kind === 'rewind' && this.clock - this.lastCrashAt > 2.5) this.succeed(st, '');
        break;
    }
  }

  private reset(): void {
    this.current = -1;
    this.focusId = null;
    this.misses = {};
    this.skipped.clear();
    this.pass = freshPass();
    this.flash = null;
    this.finished = false;
    this.returnTimer = -1;
    this.changed();
  }

  private note(text: string): void {
    this.flash = { kind: 'info', text, coins: 0, time: this.clock };
    this.changed();
  }

  /** What to try next after a landing with no trick, read from how the bike came down. */
  private missHint(id: string): string {
    const s = this.host.physics.state;
    if (id === 'whip') {
      return Math.abs(s.whipAngle ?? 0) > 0.2
        ? 'Still sideways at the landing: let go at the top so it has time to come back'
        : 'Lean, and turn the bars the same way, as you leave the lip: the bike needs the first half of the air to swing out';
    }
    if (id === 'spin') return 'Hold pump and lean together, straight after the lip: a 360 needs the whole jump';
    if (id === 'tabletop') {
      return (s.tabletopAmount ?? 0) > 0.35
        ? 'Still laid over at the landing: let go at the top so it stands back up'
        : 'Hold it from the lip to the top of the jump to lay the bike flat';
    }
    return 'No trick that time';
  }

  private miss(st: SkillStation, why: string, delay: number): void {
    if (this.returnTimer >= 0) return;
    this.misses[st.id] = (this.misses[st.id] ?? 0) + 1;
    this.returnTimer = delay;
    const n = this.misses[st.id];
    this.flash = {
      kind: 'miss',
      text: `${why}. Back to the start of this one${n >= MISSES_FOR_SKIP ? ' (or Skip)' : ''}.`,
      coins: 0,
      time: this.clock,
    };
    this.changed();
  }

  private succeed(st: SkillStation, extra: string): void {
    this.pass.done = true;
    this.returnTimer = -1;
    const profile = this.host.profile;
    const prog = readSkills(profile);
    let coins = 0;
    if (!prog.learned[st.id]) {
      prog.learned[st.id] = true;
      coins += st.reward;
    }
    const allCore = CORE_STATIONS.every((s) => prog.learned[s.id]);
    let complete = false;
    if (allCore && !prog.rewarded) {
      prog.rewarded = true;
      coins += SKILLS_COMPLETE_REWARD;
      complete = true;
    }
    (profile as { skillsPark?: SkillsProgress }).skillsPark = prog;
    if (coins > 0) profile.mudCoins += coins;
    if (this.focusId === st.id) this.focusId = null;
    this.save(profile);
    try {
      this.host.sound?.playChallengeComplete();
    } catch {
      // sound is optional
    }
    this.flash = {
      kind: complete ? 'complete' : 'success',
      text: complete ? `Every move learned! +${SKILLS_COMPLETE_REWARD} credits bonus` : extra,
      coins,
      time: this.clock,
    };
    this.changed();
  }

  // ------------------------------------------------------------------------------------------
  /** Called by the engine once per riding step (also under `debugSim`). */
  public update(dt: number): void {
    if (!this.active) return;
    this.clock += dt;
    const s = this.host.physics.state;

    if (this.returnTimer >= 0) {
      // Waiting to put the bike back on the run-in (after a miss or a crash).
      const st = this.station;
      const crashWait = s.crashed && s.crashTimer < CRASH_RETURN;
      this.returnTimer = Math.max(0, this.returnTimer - dt);
      if (this.returnTimer === 0 && !crashWait && st) {
        this.placeAt(this.current);
        this.changed();
      }
      return;
    }
    if (s.trailS < 0 || this.finished) return;

    const idx = SKILL_STATIONS.findIndex((st) => s.trailS >= st.runIn && s.trailS <= st.zoneEnd);
    if (idx !== this.current) {
      const prev = this.station;
      if (prev && !this.pass.done && s.trailS > prev.zoneEnd && !s.crashed && this.enforced(prev)) {
        // Rode past a station without doing the move.
        this.miss(prev, 'Missed it', RETURN_DELAY);
        return;
      }
      this.current = idx;
      this.pass = freshPass();
      // A new station gets a clean card, unless a result is still fresh from the last one.
      if (idx >= 0 && this.flash && this.clock - this.flash.time > 2) this.flash = null;
      this.changed();
    }
    const st = this.station;
    if (!st || this.pass.done || s.crashed) return;

    const p = this.pass;
    const g = st.goal;
    p.maxSpeed = Math.max(p.maxSpeed, Math.abs(s.speed));
    if (p.entrySpeed === null && s.trailS >= st.zoneStart) p.entrySpeed = Math.abs(s.speed);
    switch (g.kind) {
      case 'pedal_brake':
        if (p.maxSpeed >= g.speed && Math.abs(s.speed) <= g.stopBelow && s.brakeInput > 0.3 && s.grounded) {
          this.succeed(st, 'Your brakes work both wheels: squeeze, don’t grab');
        }
        break;
      case 'carve':
        if (s.trailS >= st.zoneStart && s.grounded) p.leanMax = Math.max(p.leanMax, s.leanAngle * g.dir);
        if (s.trailS >= st.zoneEnd - 4) {
          if (p.leanMax >= g.lean && s.onTrail) this.succeed(st, '');
        }
        break;
      case 'manual':
        if (s.manualActive && s.manualTime >= g.time) this.succeed(st, `${s.manualTime.toFixed(1)} s on the back wheel`);
        break;
      case 'stoppie':
        if (s.stoppieActive && s.stoppieTime >= g.time) this.succeed(st, '');
        break;
      default:
        break;
    }
  }
}
