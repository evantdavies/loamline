/**
 * The skills park: a short practice trail that teaches one move per station. It is a real zone
 * (id `skills_park`) but is not listed with the nine trails. Keep this module pure (no three.js,
 * no DOM): the multiplayer tests load it in Node.
 *
 * The trail is a row of stations with a flat, slightly downhill stretch between each so there is
 * time to read the card. Each station records three distances along the trail:
 *   runIn     where the card appears, and where a rider who missed the move is put back;
 *   zoneStart where the move starts to count;
 *   zoneEnd   past this point without the move = a miss.
 */
import type { ZoneMeta } from '../types';
import type { ZoneDesign } from '../world/Zones';
import { TrailBuilder } from '../world/Trail';

/** How a station knows the rider did the move. */
export type StationGoal =
  | { kind: 'pedal_brake'; speed: number; stopBelow: number }
  | { kind: 'carve'; lean: number; dir: 1 | -1 }
  | { kind: 'log' }
  | { kind: 'pump'; count: number }
  | { kind: 'manual'; time: number }
  | { kind: 'stoppie'; time: number }
  | { kind: 'land'; airTime: number }
  | { kind: 'trick'; names: string[] }
  | { kind: 'rewind' };

/**
 * What to press, per device. Short HTML with <kbd> chips. Keyboard lines are written with the
 * default keys; the card shows the rider's own (src/input/bindings.ts `keyHint`).
 */
export interface StationControls {
  keyboard: string;
  gamepad: string;
  touch: string;
}

export interface SkillStation {
  id: string;
  name: string;
  /** What the move is for, in one line. */
  purpose: string;
  controls: StationControls;
  /** The slower, step-by-step hint offered after three misses. */
  tip: StationControls;
  goal: StationGoal;
  /** An optional station never sends the rider back and does not count toward the total. */
  optional?: boolean;
  /** First-time reward, in credits. */
  reward: number;
  runIn: number;
  /** Speed the rider is placed at when sent back to the run-in (m/s). */
  runInSpeed: number;
  zoneStart: number;
  zoneEnd: number;
}

type StationText = Omit<SkillStation, 'runIn' | 'runInSpeed' | 'zoneStart' | 'zoneEnd'>;

const k = (...keys: string[]): string => keys.map((x) => `<kbd>${x}</kbd>`).join('');

const AIR_TIP_PAD = 'Leave the lip with the stick centred, then';

/** Station text, in riding order. Distances are filled in by the trail script below. */
const TEXT: StationText[] = [
  {
    id: 'pedal',
    name: 'Pedal, steer, brake',
    purpose: 'Get rolling, hold your line, and stop when you choose to.',
    controls: {
      keyboard: `${k('W')} pedal · ${k('A')}${k('D')} steer · ${k('S')} brake to a stop`,
      gamepad: `${k('RT')} pedal · ${k('L-stick')} steer · ${k('LT')} brake to a stop`,
      touch: `${k('PEDAL')} · ${k('STICK')} steer · ${k('BRAKE')} to a stop`,
    },
    tip: {
      keyboard: `Hold ${k('W')} until the speedo reads 16+, follow the bend with ${k('A')}${k('D')}, then hold ${k('S')} until you stop.`,
      gamepad: `Squeeze ${k('RT')} until the speedo reads 16+, follow the bend, then hold ${k('LT')} until you stop.`,
      touch: `Hold ${k('PEDAL')} until the speedo reads 16+, follow the bend with the stick, then hold ${k('BRAKE')} until you stop.`,
    },
    goal: { kind: 'pedal_brake', speed: 4.4, stopBelow: 1.2 },
    reward: 20,
  },
  {
    id: 'berm',
    name: 'Carve the berm',
    purpose: 'Lean into a banked turn and it holds you: no braking needed.',
    controls: {
      keyboard: `${k('A')} steer left and hold ${k('←')} to lean into the bank`,
      gamepad: `${k('L-stick')} left to steer, ${k('R-stick ◄')} to lean in`,
      touch: `Hold the ${k('STICK')} left through the turn: steering leans you in`,
    },
    tip: {
      keyboard: `Turn in early. Keep ${k('←')} held for the whole turn and stay off ${k('S')}.`,
      gamepad: `Turn in early with both sticks pushed left, and stay off ${k('LT')}.`,
      touch: `Turn in early and keep the ${k('STICK')} held most of the way left until the bank ends.`,
    },
    goal: { kind: 'carve', lean: 0.35, dir: 1 },
    reward: 20,
  },
  {
    id: 'hop',
    name: 'Bunny hop',
    purpose: 'Pop the bike over a log without slowing down.',
    controls: {
      keyboard: `Hold ${k('Space')} to crouch, release just before the log`,
      gamepad: `Hold ${k('A')} to crouch, release just before the log`,
      touch: `Hold ${k('HOP')} to crouch, let go just before the log`,
    },
    tip: {
      keyboard: `Ride straight at the log. Start holding ${k('Space')} about three bike lengths out, let go one length before it.`,
      gamepad: `Ride straight at the log. Hold ${k('A')} from three bike lengths out, let go one length before it.`,
      touch: `Ride straight at the log. Hold ${k('HOP')} from three bike lengths out, let go one length before it.`,
    },
    goal: { kind: 'log' },
    reward: 30,
  },
  {
    id: 'pump',
    name: 'Pump the rollers',
    purpose: 'Push down the back of each bump for free speed. This is how fast riders go fast.',
    controls: {
      keyboard: `Hold ${k('Shift')} on each down-slope, let go on each up-slope`,
      gamepad: `Hold ${k('LB')} on each down-slope, let go on each up-slope`,
      touch: `Hold ${k('PUMP')} on each down-slope, let go on each up-slope`,
    },
    tip: {
      keyboard: `Don't pedal. As the front wheel tips over a crest, press ${k('Shift')}; release at the bottom. Watch the speedo climb.`,
      gamepad: `Don't pedal. As the front wheel tips over a crest, hold ${k('LB')}; release at the bottom. Watch the speedo climb.`,
      touch: `Don't pedal. As the front wheel tips over a crest, hold ${k('PUMP')}; release at the bottom. Watch the speedo climb.`,
    },
    goal: { kind: 'pump', count: 2 },
    reward: 50,
  },
  {
    id: 'manual',
    name: 'Manual',
    purpose: 'Ride on the back wheel to float over holes and keep speed through rollers.',
    controls: {
      keyboard: `Hold ${k('↓')} to lift the front, feather it to stay in the green · 2 s`,
      gamepad: `Pull ${k('R-stick ▼')} to lift the front, feather it to stay in the green · 2 s`,
      touch: `Pull the ${k('STICK ▼')} to lift the front, ease off to balance · 2 s`,
    },
    tip: {
      keyboard: `Tap and hold ${k('↓')}; the moment the needle passes the middle, let go briefly, then hold again. Short taps keep it up.`,
      gamepad: `Pull ${k('R-stick ▼')} about halfway; when the needle passes the middle, ease off a little. Small moves.`,
      touch: `Pull the stick down; when the needle passes the middle, let it drift back toward centre. Small moves.`,
    },
    goal: { kind: 'manual', time: 2 },
    reward: 40,
  },
  {
    id: 'stoppie',
    name: 'Stoppie',
    purpose: 'Brake hard with your weight forward and the back wheel lifts. Control is the point.',
    controls: {
      keyboard: `Hold ${k('↑')} and ${k('S')} together · half a second`,
      gamepad: `Push ${k('R-stick ▲')} and squeeze ${k('LT')} · half a second`,
      touch: `Push the ${k('STICK ▲')} and hold ${k('BRAKE')} · half a second`,
    },
    tip: {
      keyboard: `Carry some speed (15+). Hold ${k('↑')} first, then press ${k('S')}. If the needle runs into the red, ease off ${k('S')}.`,
      gamepad: `Carry some speed (15+). Push ${k('R-stick ▲')} first, then squeeze ${k('LT')}. Ease off if the needle goes red.`,
      touch: `Carry some speed (15+). Push the stick up first, then hold ${k('BRAKE')}. Let go of BRAKE if the needle goes red.`,
    },
    goal: { kind: 'stoppie', time: 0.5 },
    reward: 40,
  },
  {
    id: 'jump',
    name: 'Jump and land',
    purpose: 'Stay off the brakes up the lip and the bike lands itself on the far slope.',
    controls: {
      keyboard: `Roll in, no brakes, hands off in the air · land clean`,
      gamepad: `Roll in, no brakes, sticks centred in the air · land clean`,
      touch: `Roll in, no brakes, let go of the stick in the air · land clean`,
    },
    tip: {
      keyboard: `Don't pedal and don't press anything once you leave the lip. The bike levels itself for the landing.`,
      gamepad: `Don't pedal and don't touch anything once you leave the lip. The bike levels itself for the landing.`,
      touch: `Take your thumbs off everything once you leave the lip. The bike levels itself for the landing.`,
    },
    goal: { kind: 'land', airTime: 0.4 },
    reward: 40,
  },
  {
    id: 'whip',
    name: 'Whip',
    purpose: 'Kick the back of the bike out in the air with the bars turned in, then bring it back straight for the landing.',
    controls: {
      keyboard: `Lean ${k('←')} or ${k('→')} off the lip, bars the same way with ${k('A')} or ${k('D')}, let go at the top`,
      gamepad: `Push ${k('R-stick ◄')} or ${k('►')} off the lip, ${k('L-stick')} the same way for the bars, let go at the top`,
      touch: `Push the ${k('STICK')} left or right as you leave the lip, let go at the top`,
    },
    tip: {
      keyboard: `Hold ${k('→')} and ${k('D')} from the last of the lip: the bike kicks out and swings through the first half of the air. Let go of both at the top and it comes back straight before you land. WHIP shows once you land.`,
      gamepad: `Push both sticks right on the last of the lip: the bike kicks out and swings through the first half of the air. Let go at the top and it comes back before you land. WHIP shows once you land.`,
      touch: `Push the stick sideways on the last of the lip. The bike swings out through the first half of the air; let go at the top and it comes back before you land. WHIP shows once you land.`,
    },
    goal: { kind: 'trick', names: ['WHIP', '90° WHIP'] },
    reward: 40,
  },
  {
    id: 'tabletop',
    name: 'Tabletop',
    purpose: 'Lay the bike flat in the air, then stand it back up for the landing.',
    controls: {
      keyboard: `Hold ${k('G')} from the lip to the top of the jump, then let go`,
      gamepad: `Hold ${k('B')} from the lip to the top of the jump, then let go`,
      touch: `Hold ${k('TABLE')} from the lip to the top of the jump, then let go`,
    },
    tip: {
      keyboard: `Press ${k('G')} as you leave the lip and hold it to the top of the jump: the bike lays flat. Let go there and it stands back up before you land. TABLETOP shows once you land.`,
      gamepad: `Press ${k('B')} as you leave the lip and hold it to the top of the jump: the bike lays flat. Let go there and it stands back up before you land. TABLETOP shows once you land.`,
      touch: `Press ${k('TABLE')} as you leave the lip and hold it to the top of the jump: the bike lays flat. Let go there and it stands back up before you land. TABLETOP shows once you land.`,
    },
    goal: { kind: 'trick', names: ['TABLETOP'] },
    reward: 40,
  },
  {
    id: 'barspin',
    name: 'Barspin',
    purpose: 'Spin the handlebars a full turn. One tap, early in the air.',
    controls: {
      keyboard: `Tap ${k('F')} in the air`,
      gamepad: `Tap ${k('X')} in the air`,
      touch: `Tap ${k('SPIN')} in the air`,
    },
    tip: {
      keyboard: `Tap ${k('F')} as soon as both wheels leave the lip. The bars need half a second to come round.`,
      gamepad: `Tap ${k('X')} as soon as both wheels leave the lip. The bars need half a second to come round.`,
      touch: `Tap ${k('SPIN')} as soon as both wheels leave the lip. The bars need half a second to come round.`,
    },
    goal: { kind: 'trick', names: ['BARSPIN'] },
    reward: 40,
  },
  {
    id: 'nohander',
    name: 'No-hander',
    purpose: 'Let go of the bars at the top of the jump. Grab them again before the landing.',
    controls: {
      keyboard: `In the air hold ${k('H')}, release before you land`,
      gamepad: `In the air click a stick and hold, release before you land`,
      touch: `In the air hold ${k('HANDS')}, release before you land`,
    },
    tip: {
      keyboard: `Hold ${k('H')} as soon as you are off the lip, and let go the instant you see NO-HANDER: the bars have to be back in your hands before you land.`,
      gamepad: `Click and hold a stick as soon as you are off the lip; let go the instant you see NO-HANDER, before you land.`,
      touch: `Hold ${k('HANDS')} as soon as you are off the lip; let go the instant you see NO-HANDER, before you land.`,
    },
    goal: { kind: 'trick', names: ['NO-HANDER'] },
    reward: 50,
  },
  {
    id: 'spin',
    name: '360',
    purpose: 'Spin the whole bike a full turn in the air. It needs a big jump.',
    controls: {
      keyboard: `In the air hold ${k('Shift')} and lean ${k('←')} (or ${k('→')})`,
      gamepad: `In the air hold ${k('LB')} and push ${k('R-stick ◄')} or ${k('►')}, hard`,
      touch: `In the air hold ${k('PUMP')} and push the ${k('STICK')} left or right`,
    },
    tip: {
      keyboard: `Leave the lip with nothing pressed, then press ${k('Shift')} and ${k('←')} together right away. Let go once the spin starts.`,
      gamepad: `${AIR_TIP_PAD} hold ${k('LB')} and push the right stick fully left right away. Let go once the spin starts.`,
      touch: `${AIR_TIP_PAD} hold ${k('PUMP')} and push it all the way left right away. Let go once the spin starts.`,
    },
    goal: { kind: 'trick', names: ['360', '720', '1080'] },
    reward: 60,
  },
  {
    id: 'backflip',
    name: 'Backflip',
    purpose: 'Optional: the big one. Pull back all the way round and land on two wheels.',
    controls: {
      keyboard: `Leave the lip, hold ${k('↓')}, let go when you see the ground`,
      gamepad: `Leave the lip, hold ${k('R-stick ▼')}, let go when you see the ground`,
      touch: `Leave the lip, pull the ${k('STICK ▼')}, let go when you see the ground`,
    },
    tip: {
      keyboard: `Hold ${k('↓')} straight off the lip; release as soon as BACKFLIP shows so the bike levels out.`,
      gamepad: `Hold the right stick down straight off the lip; release as soon as BACKFLIP shows.`,
      touch: `Pull the stick down straight off the lip; release as soon as BACKFLIP shows.`,
    },
    goal: { kind: 'trick', names: ['BACKFLIP'] },
    optional: true,
    reward: 80,
  },
  {
    id: 'rewind',
    name: 'Rewind and restart',
    purpose: 'Crashed or want another go? Rewind puts you back up the trail, still rolling.',
    controls: {
      keyboard: `${k('R')} rewind · ${k('Backspace')} restart from the top`,
      gamepad: `${k('RB')} rewind · Pause, then Restart Run`,
      touch: `${k('↺')} (top right) rewind · Pause, then Restart Run`,
    },
    tip: {
      keyboard: `Press ${k('R')} once, now.`,
      gamepad: `Press ${k('RB')} once, now.`,
      touch: `Tap the ${k('↺')} button at the top right of the screen.`,
    },
    goal: { kind: 'rewind' },
    reward: 20,
  },
];

const START_Y = 70;
const WIDTH = 7;

/**
 * The seven jump stations, in order (jump, whip, tabletop, barspin, no-hander, 360, backflip): lip
 * speed `v` (m/s, measured: a rider put back on the run-in at `runInSpeed` and coasting), lip angle
 * (degrees), sweet-spot width (m/s), the roll-in, and the flat stretch (and turn) after the station.
 */
const PARK_JUMPS = [
  { v: 5.6, lip: 22, land: 26, grade: -0.07, window: 3, rollIn: 22, rollGrade: -0.14, runInSpeed: 6, after: 14, turn: 30 },
  { v: 6.5, lip: 26, land: 30, grade: -0.08, window: 2.5, rollIn: 26, rollGrade: -0.17, runInSpeed: 6.5, after: 14, turn: -30 },
  { v: 6.5, lip: 26, land: 30, grade: -0.08, window: 2.5, rollIn: 26, rollGrade: -0.17, runInSpeed: 6.5, after: 14, turn: 30 },
  { v: 6.5, lip: 26, land: 30, grade: -0.08, window: 2.5, rollIn: 26, rollGrade: -0.17, runInSpeed: 6.5, after: 14, turn: -30 },
  { v: 6.5, lip: 26, land: 30, grade: -0.08, window: 2.5, rollIn: 26, rollGrade: -0.17, runInSpeed: 6.5, after: 16, turn: 30 },
  { v: 7.8, lip: 30, land: 34, grade: -0.1, window: 2.5, rollIn: 34, rollGrade: -0.19, runInSpeed: 7.5, after: 16, turn: -30 },
  { v: 7.8, lip: 30, land: 34, grade: -0.1, window: 2.5, rollIn: 34, rollGrade: -0.19, runInSpeed: 7.5, after: 18, turn: 20 },
];

interface Spot {
  runIn: number;
  runInSpeed: number;
  zoneStart: number;
  zoneEnd: number;
}

/** The trail script. Returns where each station sits, in TEXT order. */
function script(t: TrailBuilder): Spot[] {
  const spots: Spot[] = [];
  const flat = (len: number, turn = 0): void => {
    t.seg(len, { grade: -0.02, turn });
  };
  /**
   * A trick jump: a steep roll-in, a tabletop built for the speed a rider coasting in from the run-in
   * actually reaches at its lip (the trail kit's speed-designed piece: matched landing, a deck as long
   * as the slowest rider in the window flies), and a run-out. `v` is that measured lip speed; Easy's
   * jump trim aims for it too. Re-measure with the physics test in tests/tutorial when the physics
   * changes.
   */
  const jump = (o: { v: number; lip: number; land: number; grade: number; window: number; rollIn: number; rollGrade: number; runInSpeed: number }): void => {
    const runIn = t.s;
    t.seg(o.rollIn, { grade: o.rollGrade });
    const zoneStart = t.s;
    t.tabletop({ v: o.v, lip: o.lip, land: o.land, window: o.window, grade: o.grade, gradeOut: -0.05 });
    const end = t.s;
    t.seg(22, { grade: -0.04 });
    spots.push({ runIn, runInSpeed: o.runInSpeed, zoneStart, zoneEnd: end + 8 });
  };

  t.seg(14, { grade: -0.01, width: WIDTH });

  // 1 · pedal, steer, brake: a long, almost flat stretch with one easy bend.
  {
    const runIn = 4;
    t.seg(30, { grade: -0.012 });
    t.seg(26, { grade: -0.012, turn: 28 });
    t.seg(34, { grade: -0.012 });
    spots.push({ runIn, runInSpeed: 0, zoneStart: 8, zoneEnd: t.s });
  }
  flat(16);

  // 2 · berm: a banked left-hander (auto berm from the curvature).
  {
    const runIn = t.s;
    t.seg(16, { grade: -0.035 });
    const zoneStart = t.s;
    t.seg(30, { grade: -0.035, turn: 105 });
    const end = t.s;
    spots.push({ runIn, runInSpeed: 6, zoneStart, zoneEnd: end + 4 });
  }
  flat(22, -10);

  // 3 · bunny hop: one low log with a go-around on the right.
  {
    const runIn = t.s;
    t.seg(26, { grade: -0.02 });
    const zoneStart = t.s;
    t.log(0.2, { side: 1 });
    const end = t.s;
    spots.push({ runIn, runInSpeed: 6, zoneStart: zoneStart - 6, zoneEnd: end + 6 });
  }
  flat(22, -40);
  flat(10);

  // 4 · pump: five rollers on the flat. Coasting through them loses speed; pumping gains it.
  {
    const runIn = t.s;
    t.seg(14, { grade: -0.02 });
    const zoneStart = t.s;
    t.rollers(5, 0.5, 9, { grade: -0.005 });
    const end = t.s;
    spots.push({ runIn, runInSpeed: 6.5, zoneStart, zoneEnd: end + 3 });
  }
  flat(20, 35);

  // 5 · manual: a long, very gentle straight.
  {
    const runIn = t.s;
    t.seg(10, { grade: -0.02 });
    const zoneStart = t.s;
    t.seg(66, { grade: -0.025 });
    spots.push({ runIn, runInSpeed: 6.5, zoneStart, zoneEnd: t.s });
  }
  flat(14);

  // 6 · stoppie: a slightly steeper straight so there is speed to brake from.
  {
    const runIn = t.s;
    t.seg(14, { grade: -0.05 });
    const zoneStart = t.s;
    t.seg(40, { grade: -0.04 });
    spots.push({ runIn, runInSpeed: 6.5, zoneStart, zoneEnd: t.s });
  }
  flat(22, -45);
  flat(12);

  // 7-13 · jumps. A first friendly table (about 0.7 s of air), then trick tables with a second of air
  // (a whip needs about 0.75 s with the lean set up on the lip, a tabletop 0.8 s to lay flat and
  // stand back up, a no-hander 0.3 s more than 0.7 m up), then two big ones for the 360 and the flip.
  for (const j of PARK_JUMPS) {
    jump(j);
    flat(j.after, j.turn);
  }

  // 14 · rewind and restart: a calm straight before the finish.
  {
    const runIn = t.s;
    t.seg(12, { grade: -0.02 });
    const zoneStart = t.s;
    t.seg(46, { grade: -0.02, width: 8 });
    spots.push({ runIn, runInSpeed: 5, zoneStart, zoneEnd: t.s });
  }
  t.seg(10, { grade: -0.01, width: 9 });
  t.finish();
  t.seg(36, { grade: 0, width: 10 });
  return spots;
}

function newBuilder(): TrailBuilder {
  return new TrailBuilder({ y: START_Y, heading: 0, width: WIDTH });
}

const SPOTS = script(newBuilder());

/** Every station in riding order, with its place on the trail. */
export const SKILL_STATIONS: readonly SkillStation[] = TEXT.map((text, i) => ({ ...text, ...SPOTS[i] }));

/** The stations that count toward "Skills n/13". */
export const CORE_STATIONS: readonly SkillStation[] = SKILL_STATIONS.filter((s) => !s.optional);

/** Credits for learning every core move. */
export const SKILLS_COMPLETE_REWARD = 300;

export function getStation(id: string): SkillStation | undefined {
  return SKILL_STATIONS.find((s) => s.id === id);
}

export const SKILLS_PARK_DESIGN: ZoneDesign | null = {
  theme: 'meadow',
  seed: 41,
  build: () => {
    const t = newBuilder();
    script(t);
    return t.build();
  },
};

export const SKILLS_PARK_META: ZoneMeta | null = {
  id: 'skills_park',
  name: 'SKILLS PARK',
  subtitle: 'Practice area · One move at a time',
  difficulty: 1,
  accent: '#a3e635',
  description: 'A wide, gentle practice trail. Each station teaches one move by having you do it.',
  parTime: 600,
  // The park has no medals; these are never reached (finishing it writes no records).
  medals: { gold: 0, silver: 0, bronze: 0 },
  challenges: [],
  cargoTagCount: 0,
};
