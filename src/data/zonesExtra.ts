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
      'A fast ribbon along the cliff edge with the sea a long way below. Exposed traverses, linked berms through the gorse, two step-downs, a timber bridge and one gap.',
    parTime: 78,
    medals: { gold: 68, silver: 78, bronze: 94 },
    cargoTagCount: 5,
    challenges: [
      { id: 'hd_bells', title: 'Bell buoys', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'hd_1', title: 'Tailwind', description: 'Reach 55 km/h', reward: 100, type: 'speed', target: 55 },
      { id: 'hd_2', title: 'Gull height', description: 'Get 2.5 m of air', reward: 110, type: 'air_height', target: 2.5 },
      { id: 'hd_3', title: 'Hang in the breeze', description: 'Stay airborne for 1.2 seconds', reward: 130, type: 'air_time', target: 1.2 },
      { id: 'hd_4', title: 'Swell', description: 'Pump 5 backsides in one run', reward: 130, type: 'pump_boosts', target: 5 },
      { id: 'hd_5', title: 'Coast path manual', description: 'Manual for 30 metres', reward: 140, type: 'manual_dist', target: 30 },
      { id: 'hd_6', title: 'Crosswind', description: 'Throw 3 whips in one run', reward: 140, type: 'whip', target: 3 },
      { id: 'hd_7', title: 'Sea view', description: 'Throw a no-hander (hold H in the air)', reward: 130, type: 'nohander', target: 1 },
      { id: 'hd_8', title: 'Step lightly', description: 'Land 2 drops cleanly in one run', reward: 150, type: 'drop_stomp', target: 2 },
      { id: 'hd_9', title: 'Headland', description: 'Reach the finish arch', reward: 180, type: 'finish_run', target: 1 },
      { id: 'hd_10', title: 'Before the tide', description: 'Finish in under 78 seconds (silver medal pace)', reward: 240, type: 'finish_time', target: 78 },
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
      'A packed-snow line through silent firs with the snow still falling. Drops, frozen rock gardens, buried roots, two timber bridges and a kicker into the powder.',
    parTime: 69,
    medals: { gold: 61, silver: 69, bronze: 83 },
    cargoTagCount: 5,
    challenges: [
      { id: 'wo_bells', title: 'Sleigh bells', description: 'Ring all 5 cowbells on this trail', reward: 220, type: 'cargo_tags', target: 5 },
      { id: 'wo_1', title: 'Cold start', description: 'Reach 52 km/h', reward: 100, type: 'speed', target: 52 },
      { id: 'wo_2', title: 'Drop zone', description: 'Land 3 drops cleanly in one run', reward: 160, type: 'drop_stomp', target: 3 },
      { id: 'wo_3', title: 'Snow shoes', description: 'Ride 35 metres of timber in one run', reward: 130, type: 'wood_ride', target: 35 },
      { id: 'wo_4', title: 'Powder shot', description: 'Get 2.5 m of air', reward: 120, type: 'air_height', target: 2.5 },
      { id: 'wo_5', title: 'Fallen fir', description: 'Hop the log cleanly', reward: 110, type: 'log_clear', target: 1 },
      { id: 'wo_6', title: 'Slush puppy', description: 'Ride 12 m of slush', reward: 120, type: 'mud_traverse', target: 12 },
      { id: 'wo_7', title: 'Snow angel', description: 'Land a tabletop (hold G in the air)', reward: 140, type: 'tabletop', target: 1 },
      { id: 'wo_8', title: 'Soft landings', description: 'Land cleanly 7 times', reward: 160, type: 'clean_landings', target: 7 },
      { id: 'wo_9', title: 'Whiteout', description: 'Reach the finish arch', reward: 200, type: 'finish_run', target: 1 },
      { id: 'wo_10', title: 'Before it drifts in', description: 'Finish in under 69 seconds (silver medal pace)', reward: 250, type: 'finish_time', target: 69 },
      { id: 'wo_11', title: 'Upright in the snow', description: 'Finish without crashing', reward: 320, type: 'no_crash_finish', target: 1 },
    ],
  },
];
