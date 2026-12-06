/**
 * Whips and tabletops: how far the bike goes sideways in the air, and how fast.
 *
 * Pure numbers (no three.js, no DOM), shared by the physics (which integrates the move) and by the
 * bike / rider model (which poses it, for the local rider and for riders rebuilt from packed state).
 *
 * The move, as riders describe it:
 *   - The hips throw it: lean (the arrow keys, the right stick) kicks the bike sideways under the
 *     body, and the bike answers at once.
 *   - The bars steer it: turned the same way (A / D, the left stick) they swing the front round
 *     with the hips, so the whip goes further and builds quicker; turned against it they bring the
 *     bike back toward straight.
 *   - It is set up on the lip: a lean / carve across the take-off gives a bigger one. A whip
 *     started in the air is still a whip, only a smaller one.
 *   - In the air the rider turns the light bike against the heavy body with hips and legs. That is
 *     muscle moving a mass, so it has a rate: the angle builds through the first half of the
 *     flight, peaks near the top, and has to be brought back through the second half.
 *   - How far it can go depends on the air time there is to take it out and bring it back.
 *   - The bike lays over as it swings (yaw and roll together), the lean leading a little.
 *
 * Signs follow the physics state: `whipAngle` > 0 turns the bike's nose to the rider's left (the
 * rear wheel swings out to the right) and goes with lean input > 0 (lean left) and steer > 0 (bars
 * to the left); the roll that goes with it is negative (the bike lays over to its left).
 */

/** Fully sideways (rad): a touch past ninety degrees. */
export const WHIP_MAX = 1.6;
/** How far the bike is laid over at a full whip (rad). */
export const WHIP_ROLL_MAX = 1.15;
/** How far the bars turn in the air at full lock (rad): the front wheel visibly swung round. */
export const AIR_BAR_LOCK = 0.62;
/** Peak angles (rad) that score, judged when the bike is brought back and landed clean. */
export const WHIP_SCORE_MIN = 0.38;
export const WHIP_SCORE_BIG = 1.4;

/** Sideways angular acceleration the rider can produce (rad/s^2): pushing the bike out, pulling it back. */
const ACC_OUT = 26;
const ACC_BACK = 25;
const VEL_MAX = 6.5;
/** Seconds after take-off before the rider has any say (still coming off the lip). */
const OFF_LIP_FROM = 0.02;
const OFF_LIP_TO = 0.10;
/** Share of the flight spent taking the bike out, and the part of that lost to coming off the lip. */
const OUT_SHARE = 0.48;
const OUT_LAG = 0.06;
/** A whip thrown in the air with nothing set up on the lip reaches this share of what the flight allows. */
const NO_SETUP = 0.66;
/** Bars turned with the whip: it goes up to this much further (share of the goal)... */
const BAR_FURTHER = 0.28;
/** ...and the swing out is up to this much quicker (acceleration, and stiffness at half that). */
const BAR_QUICK = 0.5;
/** Bars turned against the whip: the goal shrinks by up to this share, and the return is quicker. */
const BAR_AGAINST = 0.8;
const BAR_BACK = 0.5;
/** Bars in the air are light: this much steer input is full lock for the whip. */
const BAR_FULL = 0.6;
/** The hips' first kick when lean is pressed in the air (rad/s): the bike answers the key at once. */
const KICK = 3.0;
/** Seconds of air in which lean still counts as setting the whip up. */
const SETUP_AIR = 0.18;
/** Lean of the bike under the rider that leads the yaw (rad at full input). */
const LEAN_LEAD = 0.2;

const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Result of one integration step (reused: read it straight away). */
export interface StyleStep {
  value: number;
  vel: number;
}
const _step: StyleStep = { value: 0, vel: 0 };

/**
 * The largest whip (rad) a flight of `flight` seconds has room for: out by about the top, with
 * the same time again to bring it back. A quarter-second hop allows a wiggle; fully sideways
 * needs about a second and a half.
 */
export function whipReach(flight: number): number {
  const tOut = Math.max(0, OUT_SHARE * flight - OUT_LAG);
  // Accelerate for half the time, slow for the other half (a little is lost to the soft ends).
  return Math.min(WHIP_MAX, 0.9 * ACC_OUT * (tOut * 0.5) * (tOut * 0.5));
}

/**
 * What the rider did on the lip, -1..1. `leanAngle` is the smoothed lean input at take-off (it
 * remembers the last few tenths of a second); `carveG` is the sideways acceleration of the carve
 * across the take-off in g (+ = turning left).
 */
export function whipSetupAtLip(leanAngle: number, carveG: number): number {
  return clamp(leanAngle * 0.9 + clamp(carveG / 0.35, -1, 1) * 0.5, -1, 1);
}

/** Lean in the first moments of the air still counts toward the setup. */
export function whipSetupInAir(setup: number, lean: number, airTime: number, dt: number): number {
  if (airTime > SETUP_AIR || Math.abs(lean) < 0.1) return setup;
  return setup + (lean - setup) * Math.min(1, dt * 3);
}

/**
 * How far the bars are turned in the air, -1..1 of full lock (+ = to the left, as steer). They are
 * light with the wheels off the ground, so a little steer turns them a long way.
 */
export function barTurn(steer: number): number {
  return clamp(steer / BAR_FULL, -1, 1);
}

/**
 * The bars measured against a whip going `dir` (the lean's side while it is held, else the side the
 * bike is out to): +1 turned fully with it, -1 fully against it, 0 straight or no whip.
 */
export function barsWith(steer: number, dir: number): number {
  return dir === 0 ? 0 : barTurn(steer) * Math.sign(dir);
}

/**
 * Where the rider is trying to put the bike (rad). Lean held: out as far as this flight, this setup
 * and the bars allow. Released: straight. `bars` is `barsWith` for this whip.
 *
 * `instinct` (0..1) is the Easy rider's reflex: in the last moments before touchdown the bike is
 * pulled back toward straight even with the input still held. It only has the time that is left,
 * so a big whip held to the ground still lands sideways.
 */
export function whipGoal(lean: number, setup: number, flight: number, airTime: number, airLeft: number, instinct: number, bars = 0): number {
  const a = Math.abs(lean);
  if (a <= 0.1) return 0;
  const want = Math.sign(lean) * ((a - 0.1) / 0.9);
  const set = setup * lean > 0 ? Math.min(1, Math.abs(setup)) : 0;
  let share = NO_SETUP + (1 - NO_SETUP) * set;
  if (bars > 0) share *= 1 + BAR_FURTHER * Math.min(1, bars);
  else if (bars < 0) share *= 1 - BAR_AGAINST * Math.min(1, -bars);
  let goal = clamp(want * whipReach(flight) * share, -WHIP_MAX, WHIP_MAX);
  if (instinct > 0 && airTime > 0.25) goal *= 1 - instinct * (1 - smooth(0.05, 0.24, airLeft));
  return goal;
}

/**
 * One step of the bike's sideways swing: a damped pull toward `goal`, limited by what the rider's
 * legs can do. `flight` paces the swing out (a rider times the move to the jump); the return is
 * as quick as the legs allow, which is not instant. Bars turned with the whip (`bars` > 0) make the
 * swing out quicker; turned against it they make the return quicker. Returns the new angle and
 * angular velocity.
 */
export function stepWhip(angle: number, vel: number, dt: number, goal: number, airTime: number, flight: number, agility: number, bars = 0): StyleStep {
  const out = Math.abs(goal) > Math.abs(angle) && goal * angle >= 0;
  const quick = 0.82 + 0.18 * clamp(agility, 0.6, 1.6);
  const say = smooth(OFF_LIP_FROM, OFF_LIP_TO, airTime);
  const help = out ? BAR_QUICK * clamp(bars, 0, 1) : BAR_BACK * clamp(-bars, 0, 1);
  const wn = (out ? clamp(9.5 / Math.max(0.3, flight), 4.6, 13) : 9) * (1 + 0.5 * help);
  const aMax = (out ? ACC_OUT : ACC_BACK) * quick * say * (1 + help);
  const acc = clamp(wn * wn * (goal - angle) - 2 * wn * vel, -aMax, aMax);
  let v = clamp(vel + acc * dt, -VEL_MAX, VEL_MAX);
  let a = angle + v * dt;
  if (a > WHIP_MAX * 1.03) {
    a = WHIP_MAX * 1.03;
    if (v > 0) v = 0;
  } else if (a < -WHIP_MAX * 1.03) {
    a = -WHIP_MAX * 1.03;
    if (v < 0) v = 0;
  }
  _step.value = a;
  _step.vel = v;
  return _step;
}

/** Take-off: the carve leaves the bike already turning a little (rad/s). */
export function whipKick(setup: number): number {
  return clamp(setup, -1, 1) * 0.8;
}

/**
 * Lean pressed in the air, toward `dir`: the hips' first kick, so the bike answers the key within a
 * frame or two. Returns the new angular velocity (rad/s): at least the kick that way, never added
 * on top of a swing already going that way faster. (Only to throw a whip: pressing the other way
 * to bring one back is the legs' pull, in `stepWhip`.)
 */
export function whipPress(vel: number, dir: number, airTime: number, bars: number, agility: number): number {
  const kick = KICK * (0.82 + 0.18 * clamp(agility, 0.6, 1.6)) * smooth(OFF_LIP_FROM, OFF_LIP_TO, airTime) * (1 + 0.3 * clamp(bars, 0, 1));
  return dir > 0 ? Math.max(vel, kick) : Math.min(vel, -kick);
}

/** How far the bike is laid over (rad, >= 0) at a whip of `angle`: it leads the yaw. */
function layOver(angle: number): number {
  const u = Math.min(1, Math.abs(angle) / WHIP_MAX);
  return WHIP_ROLL_MAX * (1 - Math.pow(1 - u, 1.6));
}

/**
 * The roll that goes with a whip (signed, physics convention). `lean` is the rider's lean input:
 * tipping the bike under the body comes first and the yaw follows.
 */
export function whipRoll(angle: number, lean: number): number {
  const u = Math.min(1, Math.abs(angle) / WHIP_MAX);
  return -Math.sign(angle) * layOver(angle) - clamp(lean, -1, 1) * LEAN_LEAD * (1 - u);
}

/**
 * The whip angle a given airborne roll implies (the inverse of `whipRoll`, less the lean that
 * leads it). For riders rebuilt from records that carry roll but no whip angle.
 */
export function whipFromAirRoll(roll: number): number {
  const r = Math.max(0, Math.abs(roll) - LEAN_LEAD - 0.06);
  if (r <= 0) return 0;
  const u = 1 - Math.pow(1 - Math.min(1, r / (WHIP_ROLL_MAX - LEAN_LEAD - 0.06)), 1 / 1.6);
  return -Math.sign(roll) * u * WHIP_MAX;
}

/**
 * Which way a tabletop is laid: +1 to the rider's right (on its own, and with a whip to the
 * right), -1 to the left when the bike is already whipped left, so the two add up to a flatter
 * bike instead of cancelling. It changes over smoothly as the whip angle passes through zero.
 */
export function tabletopSide(whipAngle: number): number {
  return 1 - 2 * smooth(0.02, 0.22, whipAngle);
}

/** How flat a tabletop can be laid (0..1) in a flight of `flight` seconds. */
export function tabletopReach(flight: number): number {
  return smooth(0.4, 0.95, flight);
}

/** One step of the tabletop (0 = upright, 1 = laid flat): the same out-and-back with a human rate. */
export function stepTabletop(
  amount: number,
  vel: number,
  dt: number,
  held: boolean,
  airTime: number,
  flight: number,
  airLeft: number,
  instinct: number
): StyleStep {
  let goal = held ? tabletopReach(flight) : 0;
  if (instinct > 0 && airTime > 0.25) goal *= 1 - instinct * (1 - smooth(0.05, 0.24, airLeft));
  const out = goal > amount;
  const say = smooth(OFF_LIP_FROM, OFF_LIP_TO, airTime);
  const wn = out ? 8.5 : 9.5;
  const aMax = (out ? 20 : 26) * say;
  const acc = clamp(wn * wn * (goal - amount) - 2 * wn * vel, -aMax, aMax);
  let v = clamp(vel + acc * dt, -5.5, 5.5);
  let a = amount + v * dt;
  if (a < 0) {
    a = 0;
    if (v < 0) v = 0;
  } else if (a > 1) {
    a = 1;
    if (v > 0) v = 0;
  }
  _step.value = a;
  _step.vel = v;
  return _step;
}

/**
 * Points for a whip that peaked at `peak` rad and touched down `landed` rad off line, on a landing
 * that was not sketchy (0 = not a whip). It has to have been brought back: a bike held out and put
 * down crossed up is a crossed-up landing, not a whip.
 */
export function whipPoints(peak: number, landed = 0): number {
  const p = Math.abs(peak);
  if (p < WHIP_SCORE_MIN) return 0;
  if (Math.abs(landed) > Math.max(0.2, 0.6 * p)) return 0;
  return Math.round(180 + 220 * clamp((p - WHIP_SCORE_MIN) / (WHIP_SCORE_BIG - WHIP_SCORE_MIN), 0, 1));
}

/**
 * A tabletop scores when the bike was laid nearly flat (`peak`, 0..1) and stood back up by
 * touchdown (`landed`), on a landing that was not sketchy.
 */
export function tabletopScores(peak: number, landed: number): boolean {
  return peak >= 0.75 && landed <= 0.35;
}

/**
 * How sideways the bike is at touchdown, in the units of `RideTuning.landSideways`: the whip angle
 * still left (rad) plus a tabletop not yet stood back up.
 */
export function styleSideways(whipAngle: number, tabletop: number): number {
  return Math.abs(whipAngle) + Math.max(0, tabletop) * 0.9;
}
