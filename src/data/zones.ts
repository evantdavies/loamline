import { BuiltinZoneId, ZoneId, ZoneMeta } from '../types';
import { SKILLS_PARK_META } from '../tutorial/SkillsPark';
import { genZoneMeta, isGenZoneId } from '../world/TrailGen';
import { EXTRA_ZONES } from './zonesExtra';

const BASE_ZONES: ZoneMeta[] = [
  {
    id: 'honey_run',
    name: 'HONEY RUN',
    subtitle: 'Flow trail · Golden-hour meadow',
    difficulty: 1,
    accent: '#ffb347',
    description:
      'A machine-built flow line zig-zagging down a wildflower hillside. Logs to hop, rollers to pump, big berms, tabletops built for the speed you roll in at, a step-down and a rhythm trio. Stay off the brakes and the hill does the rest.',
    parTime: 109,
    medals: { gold: 100, silver: 109, bronze: 112 },
    cargoTagCount: 5,
    challenges: [
      { id: 'hr_bells', title: 'Meadow bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'hr_1', title: 'Front wheel up', description: 'Hold ↓ to lean back and manual for 2 seconds', reward: 70, type: 'manual_time', target: 2 },
      { id: 'hr_2', title: 'Find the balance point', description: 'Manual for 5 seconds — feather ↓ to stay in the sweet spot', reward: 130, type: 'manual_time', target: 5 },
      { id: 'hr_3', title: 'Nose heavy', description: 'Hold ↑ and brake (S) to stoppie for 1 second', reward: 95, type: 'stoppie_time', target: 1 },
      { id: 'hr_4', title: 'Hop the 15', description: 'Bunny hop the 15 cm log (hold Space, release to pop)', reward: 60, type: 'log_clear', target: 1 },
      { id: 'hr_5', title: 'Hop the 25', description: 'Clear the 25 cm log as well', reward: 90, type: 'log_clear', target: 2 },
      { id: 'hr_6', title: 'Hop the 35', description: 'Clear all three logs in one run', reward: 130, type: 'log_clear', target: 3 },
      { id: 'hr_7', title: 'Free speed', description: 'Pump 3 roller backsides (hold Shift going down them)', reward: 100, type: 'pump_boosts', target: 3 },
      { id: 'hr_8', title: 'Wheels up', description: 'Stay in the air for 0.8 seconds', reward: 90, type: 'air_time', target: 0.8 },
      { id: 'hr_9', title: 'Honey Run', description: 'Reach the finish arch', reward: 150, type: 'finish_run', target: 1 },
      { id: 'hr_10', title: 'Sweet time', description: 'Finish in under 109 seconds (silver medal pace)', reward: 200, type: 'finish_time', target: 109 },
    ],
  },
  {
    id: 'red_mesa',
    name: 'RED MESA',
    subtitle: 'Jump line · Desert sunset',
    difficulty: 2,
    accent: '#ff7a45',
    description:
      'A machine-built jump line zig-zagging down the flank of a mesa at sunset. Medium tabletops sized for the speed you roll in at: three in a row along the Rimrock Bench with the desert floor dropping away beside you, a hip out of a berm, a step-down off a ledge, and the Canyon Gap if you want it. Drag the brakes and you case them.',
    parTime: 86,
    medals: { gold: 79, silver: 86, bronze: 92 },
    cargoTagCount: 5,
    challenges: [
      { id: 'rm_bells', title: 'Desert bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'rm_1', title: 'Send it', description: 'Get 2 m of air (the Canyon Gap will do it)', reward: 90, type: 'air_height', target: 2 },
      { id: 'rm_2', title: 'Hang time', description: 'Stay airborne for 1 second', reward: 110, type: 'air_time', target: 1 },
      { id: 'rm_3', title: 'Sideways', description: 'Throw 2 whips (lean ← / → as you leave the lip, let go at the top)', reward: 110, type: 'whip', target: 2 },
      { id: 'rm_4', title: 'Lay it flat', description: 'Land a tabletop (hold G in the air)', reward: 120, type: 'tabletop', target: 1 },
      { id: 'rm_5', title: 'Spin the bars', description: 'Land 2 barspins in one run (F in the air)', reward: 130, type: 'barspin', target: 2 },
      { id: 'rm_6', title: 'Over backwards', description: 'Land a backflip (hold ↓ in the air)', reward: 190, type: 'backflip', target: 1 },
      { id: 'rm_7', title: 'Over forwards', description: 'Land a frontflip (hold ↑ in the air)', reward: 200, type: 'frontflip', target: 1 },
      { id: 'rm_8', title: 'Stack them', description: 'Bank a 1,200 point combo on one landing', reward: 170, type: 'combo_score', target: 1200 },
      { id: 'rm_9', title: 'Clean sheet', description: 'Finish with 6 clean landings', reward: 180, type: 'clean_landings', target: 6 },
      { id: 'rm_10', title: 'Canyon express', description: 'Finish in under 86 seconds (silver medal pace)', reward: 220, type: 'finish_time', target: 86 },
      { id: 'rm_11', title: 'Red Mesa', description: 'Score 4,000 points in a single run', reward: 220, type: 'total_score', target: 4000 },
    ],
  },
  {
    id: 'mossback',
    name: 'MOSSBACK',
    subtitle: 'Technical singletrack · Old-growth forest',
    difficulty: 3,
    accent: '#7bd66a',
    description:
      'Narrow, steep and damp: 108 m down through old-growth forest on a tread barely wider than the bars, benched into the hill with the bank at your shoulder. Webs of wet roots, mossy rock gardens with a straight line and a clean one, braking bumps into tight flat corners and two rutted switchbacks, a moss-covered rock roll, two short chutes, two stump drops, a timber ladder along the slope, and the bog or the skinny to finish. Slow is smooth.',
    parTime: 113,
    medals: { gold: 104, silver: 113, bronze: 122 },
    cargoTagCount: 5,
    challenges: [
      { id: 'mb_bells', title: 'Forest bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'mb_1', title: 'Mud season', description: 'Take the bog line: ride 30 m of mud', reward: 90, type: 'mud_traverse', target: 30 },
      { id: 'mb_2', title: 'Carpenter', description: 'Ride 55 m of timber in one run (the Long Ladder and the skinny)', reward: 110, type: 'wood_ride', target: 55 },
      { id: 'mb_3', title: 'Step off', description: 'Land 2 drops cleanly', reward: 130, type: 'drop_stomp', target: 2 },
      { id: 'mb_4', title: 'Trust the tyres', description: 'Reach 42 km/h between the trees', reward: 110, type: 'speed', target: 42 },
      { id: 'mb_5', title: 'Root manual', description: 'Manual for 3 seconds', reward: 130, type: 'manual_time', target: 3 },
      { id: 'mb_6', title: 'Wet brakes', description: 'Stoppie for 1.2 seconds', reward: 120, type: 'stoppie_time', target: 1.2 },
      { id: 'mb_7', title: 'Light feet', description: 'Land cleanly 4 times in one run', reward: 130, type: 'clean_landings', target: 4 },
      { id: 'mb_8', title: 'Mossback', description: 'Reach the finish arch', reward: 170, type: 'finish_run', target: 1 },
      { id: 'mb_9', title: 'No time to look', description: 'Finish in under 113 seconds (silver medal pace)', reward: 230, type: 'finish_time', target: 113 },
      { id: 'mb_10', title: 'Bark untouched', description: 'Finish without crashing', reward: 280, type: 'no_crash_finish', target: 1 },
    ],
  },
  {
    id: 'tinderbox',
    name: 'TINDERBOX',
    subtitle: 'Fast flow · Autumn woodland',
    difficulty: 3,
    accent: '#f08a2c',
    description:
      'The fastest trail on the hill: a machine-built flow line snaking straight down an autumn wood. Sweeping berms, pump rollers, fast tables with flat lips, a timber boardwalk, the Ember Esses and the Burn, a fall-line straight with the biggest step-down in the woods at the bottom. Two flat corners wait at the end of the fastest stretches: brake before them, not in them.',
    parTime: 82,
    medals: { gold: 75, silver: 82, bronze: 85 },
    cargoTagCount: 5,
    challenges: [
      { id: 'tb_bells', title: 'Woodland bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'tb_1', title: 'Find the rhythm', description: 'Pump 5 backsides in one run', reward: 120, type: 'pump_boosts', target: 5 },
      { id: 'tb_2', title: 'Wildfire', description: 'Reach 56 km/h', reward: 120, type: 'speed', target: 56 },
      { id: 'tb_3', title: 'Boardwalk', description: 'Ride 40 m of timber', reward: 100, type: 'wood_ride', target: 40 },
      { id: 'tb_4', title: 'Leaf blower', description: 'Throw 2 whips in one run', reward: 110, type: 'whip', target: 2 },
      { id: 'tb_5', title: 'Hands free', description: 'Throw a no-hander (hold H in the air)', reward: 140, type: 'nohander', target: 1 },
      { id: 'tb_6', title: 'Stack the wood', description: 'Manual for 4 seconds', reward: 140, type: 'manual_time', target: 4 },
      { id: 'tb_7', title: 'Light touch', description: 'Land all 5 jumps cleanly in one run', reward: 160, type: 'clean_landings', target: 5 },
      { id: 'tb_8', title: 'Tinderbox', description: 'Reach the finish arch', reward: 170, type: 'finish_run', target: 1 },
      { id: 'tb_9', title: 'Before dark', description: 'Finish in under 82 seconds (silver medal pace)', reward: 230, type: 'finish_time', target: 82 },
      { id: 'tb_10', title: 'No sparks', description: 'Finish without crashing', reward: 280, type: 'no_crash_finish', target: 1 },
    ],
  },
  {
    id: 'slate_works',
    name: 'SLATE WORKS',
    subtitle: 'Technical singletrack · Abandoned quarry',
    difficulty: 4,
    accent: '#ff5a4a',
    description:
      'Narrow singletrack benched into the face of an old quarry: slate rock gardens with a clean line through the blocks, birch roots, braking bumps into two hairpins, a 50 % chute, a slate rock roll, an off-camber ledge and bench drops with landings built to match. Pick your line: a square slate block stops a loaded front wheel dead. 13 lost cowbells hang in awkward places.',
    parTime: 98,
    medals: { gold: 90, silver: 98, bronze: 105 },
    cargoTagCount: 13,
    challenges: [
      { id: 'sw_1', title: 'Ring one', description: 'Collect 3 cowbells', reward: 100, type: 'cargo_tags', target: 3 },
      { id: 'sw_2', title: 'More cowbell', description: 'Collect 7 cowbells', reward: 180, type: 'cargo_tags', target: 7 },
      { id: 'sw_3', title: 'The full herd', description: 'Collect all 13 cowbells', reward: 400, type: 'cargo_tags', target: 13 },
      { id: 'sw_4', title: 'Bench press', description: 'Land 3 drops cleanly in one run', reward: 150, type: 'drop_stomp', target: 3 },
      { id: 'sw_5', title: 'Quarry air', description: 'Get 3.5 m of air', reward: 130, type: 'air_height', target: 3.5 },
      { id: 'sw_6', title: 'Long way down', description: 'Stay airborne for 1 second', reward: 140, type: 'air_time', target: 1 },
      { id: 'sw_7', title: 'Gravel speed', description: 'Reach 45 km/h', reward: 120, type: 'speed', target: 45 },
      { id: 'sw_8', title: 'Slate flip', description: 'Land a backflip', reward: 220, type: 'backflip', target: 1 },
      { id: 'sw_9', title: 'Whip it', description: 'Throw 2 whips in one run', reward: 140, type: 'whip', target: 2 },
      { id: 'sw_10', title: 'Big bank', description: 'Bank a 1,500 point combo', reward: 200, type: 'combo_score', target: 1500 },
      { id: 'sw_11', title: 'Shift change', description: 'Finish in under 98 seconds (silver medal pace)', reward: 240, type: 'finish_time', target: 98 },
      { id: 'sw_12', title: 'Health and safety', description: 'Finish without crashing', reward: 300, type: 'no_crash_finish', target: 1 },
    ],
  },
  {
    id: 'night_shift',
    name: 'NIGHT SHIFT',
    subtitle: 'Jump park · Lantern-lit, full moon',
    difficulty: 4,
    accent: '#ff4fa0',
    description:
      'The park after closing: a lamp on the bars, lanterns down a steep hillside, and the biggest jumps in the game. A big table off the roll-in, a flat corner under the lamps into the Night Bus rhythm trio, a step-up onto the Platform and the Moonshot off the far end, the Dark Side gaps, and Last Light to finish. Black windows: come in at the right speed or come up short.',
    parTime: 80,
    medals: { gold: 73, silver: 80, bronze: 84 },
    cargoTagCount: 5,
    challenges: [
      { id: 'ns_bells', title: 'Night bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'ns_1', title: 'Night flight', description: 'Get 2.5 m of air (the Dark Side will do it)', reward: 110, type: 'air_height', target: 2.5 },
      { id: 'ns_2', title: 'Full rotation', description: 'Spin a 360 (steer and lean the same way in the air: A + ← or D + →)', reward: 200, type: 'spin', target: 1 },
      { id: 'ns_3', title: 'Look, no hands', description: 'Throw 2 no-handers in one run (hold H in the air)', reward: 150, type: 'nohander', target: 2 },
      { id: 'ns_4', title: 'Bar work', description: 'Land 3 barspins in one run', reward: 150, type: 'barspin', target: 3 },
      { id: 'ns_5', title: 'Moonsault', description: 'Land a backflip', reward: 220, type: 'backflip', target: 1 },
      { id: 'ns_6', title: 'Round and round', description: 'Spin three 360s in one run', reward: 260, type: 'spin', target: 3 },
      { id: 'ns_7', title: 'Lights out', description: 'Bank a 2,000 point combo on one landing', reward: 240, type: 'combo_score', target: 2000 },
      { id: 'ns_8', title: 'Graveyard shift', description: 'Score 6,000 points in a single run', reward: 250, type: 'total_score', target: 6000 },
      { id: 'ns_9', title: 'Clocking off', description: 'Finish in under 80 seconds (silver medal pace)', reward: 240, type: 'finish_time', target: 80 },
      { id: 'ns_10', title: 'Night Shift', description: 'Finish without crashing', reward: 320, type: 'no_crash_finish', target: 1 },
    ],
  },
  {
    id: 'first_light',
    name: 'FIRST LIGHT',
    subtitle: 'Ridge-line descent · Alpine dawn',
    difficulty: 5,
    accent: '#ffd23c',
    description:
      'The finale: 180 m of drop in well over a kilometre, off an exposed ridge at sunrise. Fast ridge running and a table built for real speed, then a narrow line cut into the mountain: the 60 % Scree Chute and the scree fan below it, an off-camber shelf, the Staircase of three rutted hairpins with rock steps between them, the Sunrise Slab and the Cornice drop, then the pines: a step-down, the Granite Steps, a hip, the Notch gap and Daybreak, the big table near the bottom. Brake before the steep bits and the rock, never on them.',
    parTime: 145,
    medals: { gold: 133, silver: 145, bronze: 158 },
    cargoTagCount: 8,
    challenges: [
      { id: 'fl_bells', title: 'Summit bells', description: 'Ring all 8 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 8 },
      { id: 'fl_1', title: 'Wake up', description: 'Reach 50 km/h', reward: 100, type: 'speed', target: 50 },
      { id: 'fl_2', title: 'Wide awake', description: 'Let the Scree Chute run: reach 62 km/h', reward: 170, type: 'speed', target: 62 },
      { id: 'fl_3', title: 'Thin air', description: 'Get 3.3 m of air', reward: 150, type: 'air_height', target: 3.3 },
      { id: 'fl_4', title: 'Daybreak', description: 'Stay airborne for 1.25 seconds', reward: 180, type: 'air_time', target: 1.25 },
      { id: 'fl_5', title: 'Ridge rhythm', description: 'Pump 6 backsides in one run', reward: 150, type: 'pump_boosts', target: 6 },
      { id: 'fl_6', title: 'Skyline manual', description: 'Manual for 5 seconds', reward: 170, type: 'manual_time', target: 5 },
      { id: 'fl_7', title: 'Dawn patrol', description: 'Throw 4 whips in one run', reward: 160, type: 'whip', target: 4 },
      { id: 'fl_8', title: 'Sunrise flip', description: 'Land a backflip', reward: 250, type: 'backflip', target: 1 },
      { id: 'fl_9', title: 'Other way', description: 'Land a frontflip', reward: 260, type: 'frontflip', target: 1 },
      { id: 'fl_10', title: 'Big day out', description: 'Score 6,000 points in a single run', reward: 250, type: 'total_score', target: 6000 },
      { id: 'fl_11', title: 'Before breakfast', description: 'Finish in under 145 seconds (silver medal pace)', reward: 290, type: 'finish_time', target: 145 },
      { id: 'fl_12', title: 'First Light', description: 'Finish without crashing', reward: 420, type: 'no_crash_finish', target: 1 },
    ],
  },
];

const ORDER: BuiltinZoneId[] = ['honey_run', 'red_mesa', 'mossback', 'tinderbox', 'headland', 'slate_works', 'night_shift', 'whiteout', 'first_light'];
/** The nine built-in trails, in menu order. Generated trails and the skills park are not in this list. */
export const ZONES: ZoneMeta[] = [...BASE_ZONES, ...EXTRA_ZONES].sort(
  (a, b) => ORDER.indexOf(a.id as BuiltinZoneId) - ORDER.indexOf(b.id as BuiltinZoneId)
);

/** True for any id the game can build a trail for: built-in, skills park, or a well-formed generated id. */
export function isZoneId(value: unknown): value is ZoneId {
  if (typeof value !== 'string') return false;
  if (ZONES.some((z) => z.id === value)) return true;
  if (value === 'skills_park') return SKILLS_PARK_META !== null;
  return isGenZoneId(value);
}

/** Name, medals and tasks for any trail. Falls back to the first built-in trail for an unknown id. */
export function getZoneMeta(id: ZoneId): ZoneMeta {
  const builtin = ZONES.find((z) => z.id === id);
  if (builtin) return builtin;
  if (id === 'skills_park' && SKILLS_PARK_META) return SKILLS_PARK_META;
  if (isGenZoneId(id)) {
    const meta = genZoneMeta(id);
    if (meta) return meta;
  }
  return ZONES[0];
}
