import type { ZoneMeta } from '../types';

/** Additional trail metadata (name, medals, tasks), merged into ZONES at load. */
export const EXTRA_ZONES: ZoneMeta[] = [
  {
    id: 'headland',
    name: 'HEADLAND',
    subtitle: 'Cliff-top flow · Sea air, clear skies',
    difficulty: 3,
    accent: '#ff5038',
    description:
      'Cliff-top flow, zig-zagging down an open headland with the sea a long way below: exposed traverses benched into the slope, big linked berms, two rock ledges with matched landings, the Blowhole gap (with a chicken line round its edge) and a long fast straight down to the beach. Nothing out here breaks the wind.',
    parTime: 89,
    medals: { gold: 82, silver: 89, bronze: 92 },
    cargoTagCount: 5,
    challenges: [
      { id: 'hd_bells', title: 'Bell buoys', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'hd_1', title: 'Tailwind', description: 'Reach 48 km/h', reward: 100, type: 'speed', target: 48 },
      { id: 'hd_2', title: 'Gull height', description: 'Get 1.8 m of air', reward: 110, type: 'air_height', target: 1.8 },
      { id: 'hd_3', title: 'Hang in the breeze', description: 'Stay airborne for 0.9 seconds', reward: 130, type: 'air_time', target: 0.9 },
      { id: 'hd_4', title: 'Swell', description: 'Pump 5 backsides in one run', reward: 130, type: 'pump_boosts', target: 5 },
      { id: 'hd_5', title: 'Coast path manual', description: 'Manual for 30 metres', reward: 140, type: 'manual_dist', target: 30 },
      { id: 'hd_6', title: 'Crosswind', description: 'Throw 3 whips in one run', reward: 140, type: 'whip', target: 3 },
      { id: 'hd_7', title: 'Sea view', description: 'Throw a no-hander (hold H in the air)', reward: 130, type: 'nohander', target: 1 },
      { id: 'hd_8', title: 'Step lightly', description: 'Land 2 drops cleanly in one run', reward: 150, type: 'drop_stomp', target: 2 },
      { id: 'hd_9', title: 'Headland', description: 'Reach the finish arch', reward: 180, type: 'finish_run', target: 1 },
      { id: 'hd_10', title: 'Before the tide', description: 'Finish in under 89 seconds (silver medal pace)', reward: 240, type: 'finish_time', target: 89 },
      { id: 'hd_11', title: 'Stay on the cliff', description: 'Finish without crashing', reward: 290, type: 'no_crash_finish', target: 1 },
    ],
  },
  {
    id: 'whiteout',
    name: 'WHITEOUT',
    subtitle: 'Technical descent · Snowbound forest',
    difficulty: 4,
    accent: '#b04cff',
    description:
      'Steep, icy singletrack: a packed line benched into a snowbound fir slope, 129 m down, mostly at 15-25 %. Frozen rock gardens and fir roots on the line (find the clean line through each), a 55 % frozen chute, a timber deck that ends in a drop, a cornice into a second chute, a slush gully, an ice-glazed off-camber and two switchbacks with braking bumps into them. Scrub speed on the benches, never on the ice.',
    parTime: 108,
    medals: { gold: 99, silver: 108, bronze: 121 },
    cargoTagCount: 5,
    challenges: [
      { id: 'wo_bells', title: 'Sleigh bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'wo_1', title: 'Cold start', description: 'Let the Icefall run: reach 48 km/h', reward: 100, type: 'speed', target: 48 },
      { id: 'wo_2', title: 'Drop zone', description: 'Land 3 drops cleanly in one run', reward: 160, type: 'drop_stomp', target: 3 },
      { id: 'wo_3', title: 'Snow shoes', description: 'Ride 45 metres of timber in one run', reward: 130, type: 'wood_ride', target: 45 },
      { id: 'wo_4', title: 'Powder shot', description: 'Get 1.8 m of air', reward: 120, type: 'air_height', target: 1.8 },
      { id: 'wo_5', title: 'Fallen fir', description: 'Hop the log cleanly', reward: 110, type: 'log_clear', target: 1 },
      { id: 'wo_6', title: 'Slush puppy', description: 'Ride 12 m of slush', reward: 120, type: 'mud_traverse', target: 12 },
      { id: 'wo_7', title: 'Snow angel', description: 'Stay airborne for 0.85 seconds', reward: 140, type: 'air_time', target: 0.85 },
      { id: 'wo_8', title: 'Soft landings', description: 'Land cleanly 6 times in one run', reward: 160, type: 'clean_landings', target: 6 },
      { id: 'wo_9', title: 'Whiteout', description: 'Reach the finish arch', reward: 200, type: 'finish_run', target: 1 },
      { id: 'wo_10', title: 'Before it drifts in', description: 'Finish in under 108 seconds (silver medal pace)', reward: 250, type: 'finish_time', target: 108 },
      { id: 'wo_11', title: 'Upright in the snow', description: 'Finish without crashing', reward: 320, type: 'no_crash_finish', target: 1 },
    ],
  },
];
