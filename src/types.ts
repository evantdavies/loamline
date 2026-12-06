export type BuiltinZoneId =
  | 'honey_run'
  | 'red_mesa'
  | 'mossback'
  | 'tinderbox'
  | 'headland'
  | 'slate_works'
  | 'night_shift'
  | 'whiteout'
  | 'first_light';

/**
 * A trail made by the generator or the trail builder. The id carries everything needed to rebuild
 * the trail (seed and parameters, or a packed trail script), so a ghost link or a multiplayer room
 * only has to pass the id around. See `src/world/TrailGen.ts`.
 */
export type GeneratedZoneId = `gen:${string}`;

/** The nine built-in trails, the skills park, or a generated trail. */
export type ZoneId = BuiltinZoneId | 'skills_park' | GeneratedZoneId;

export type SurfaceType =
  | 'dirt'
  | 'mud'
  | 'wood'
  | 'rock'
  | 'metal'
  | 'grass'
  | 'concrete';

export type CameraMode = 'first_person' | 'chase' | 'action';

export type LiveryPattern = 'solid' | 'stripes' | 'splatter' | 'camo' | 'racing';

export interface LiveryConfig {
  primaryColor: string;
  accentColor: string;
  forkColor: string;
  rimColor: string;
  pattern: LiveryPattern;
}

export interface BikeUpgrades {
  fork: number;   // 1..3
  shock: number;  // 1..3
  tires: number;  // 1..3
  brakes: number; // 1..3
}

export interface BikeSpec {
  id: string;
  name: string;
  category: string;
  description: string;
  cost: number;
  fullSuspension: boolean;
  dualCrown: boolean;
  wheelRadius: number;
  wheelbase: number;
  forkTravel: number;
  shockTravel: number;
  /** Speed (m/s) the bike coasts up to on a smooth 15 % dirt straight: sets its air drag. Nothing pedals to it. */
  maxSpeed: number;
  /** Acceleration (m/s^2) from a standstill with the pedals. */
  pedalPower: number;
  /** Speed (m/s) at which pedalling has faded to nothing (the rider spins out). Default 8.6. */
  spinOut?: number;
  /** Most the brakes can slow the bike (m/s^2) at full lever, before the tyres or the rider's balance give out. */
  brakePower: number;
  hopPower: number;
  agility: number;
  grip: number;
  stability: number;
  defaultLivery: LiveryConfig;
}

export interface GameSettings {
  cameraMode: CameraMode;
  postFx: boolean;
  ghost: boolean;
  steeringSensitivity: number;
  tiltSteering: boolean;
  touchControls: 'auto' | 'on' | 'off';
  fov: number;
  shadows: boolean;
  volume: number;
  /** Generated soundtrack level 0..1 (0 = music off, nothing runs). See src/audio/Music.ts. */
  musicVolume?: number;
  /** Which soundtrack: 'auto' (recorded where installed, else generated), 'generated' or 'recorded'. */
  soundtrack?: 'auto' | 'generated' | 'recorded';
  units: 'kmh' | 'mph';
  showKeyHints: boolean;
  /** The small course map on the ride HUD; absent = shown. */
  miniMap?: boolean;
  /** Rider level for solo runs (src/physics/Difficulty.ts); absent = Easy. Applies from the next start. */
  difficulty?: import('./physics/Difficulty').Difficulty;
  /** Post finished solo runs to the world boards (src/ui/WorldBoardUI.ts); absent = on. */
  worldPost?: boolean;
  /** Keyboard bindings (src/input/bindings.ts); absent = the defaults. Read it through `cleanBindings`. */
  keyBindings?: Partial<Record<import('./input/bindings').BindAction, string[]>>;
}

export interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  reward: number;
  type:
    | 'speed'
    | 'air_height'
    | 'air_time'
    | 'bunny_hop'
    | 'manual_time'
    | 'manual_dist'
    | 'stoppie_time'
    | 'log_clear'
    | 'barspin'
    | 'whip'
    | 'backflip'
    | 'frontflip'
    | 'tabletop'
    | 'spin'
    | 'nohander'
    | 'pump_boosts'
    | 'clean_landings'
    | 'mud_traverse'
    | 'wood_ride'
    | 'finish_run'
    | 'finish_time'
    | 'combo_score'
    | 'total_score'
    | 'cargo_tags'
    | 'no_crash_finish'
    | 'drop_stomp';
  target: number;
}

export interface CargoTagDef {
  id: string;
  x: number;
  y: number;
  z: number;
  label: string;
}

export interface CheckpointDef {
  index: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  isFinish?: boolean;
  label?: string;
  s: number; // distance along the trail
}

export interface HopLogDef {
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  height: number; // metres
  label: string;
  s: number;
  side: number; // which side is left open (+1 = rider's right)
  edge: number; // lateral offset where the log ends
}

export interface ZoneMeta {
  id: ZoneId;
  name: string;
  subtitle: string;
  difficulty: number;
  accent: string;
  description: string;
  parTime: number;
  medals: { gold: number; silver: number; bronze: number }; // finish times in seconds
  challenges: ChallengeDef[];
  cargoTagCount: number;
}

export interface GroundInfo {
  height: number;
  nx: number;
  ny: number;
  nz: number;
  surface: SurfaceType;
  grip: number;
  drag: number;
  onTrail: boolean;
  trailS: number;   // distance along the trail centreline (-1 when far from it)
  trailLat: number; // signed sideways offset from the centreline
  /** Metres beyond the edge of the trail (0 on it and on its soft shoulder, 99 with no trail in reach). */
  trailOff?: number;
  onStructure: boolean;
}

export interface InputState {
  throttle: number;      // W (0..1)
  brake: number;         // S (0..1)
  steer: number;         // A (+1 left) / D (-1 right)
  pitch: number;         // ArrowDown (+1 lean back: Manual / Backflip) / ArrowUp (-1 lean forward: Stoppie / Frontflip)
  lean: number;          // ArrowLeft (+1 lean left) / ArrowRight (-1 lean right); in the air, the whip
  hopHeld: boolean;      // Space
  hopJustReleased: boolean;
  hopCharge: number;     // 0..1
  pumpHeld: boolean;     // Shift (in the air with lean: a 360)
  barspinPressed: boolean; // F
  tabletopHeld: boolean;   // G
  noHandHeld: boolean;     // H
  cameraTogglePressed: boolean; // C
  checkpointPressed: boolean;   // R
  restartPressed: boolean;      // Backspace
  setMarkerPressed: boolean;    // T
  gotoMarkerPressed: boolean;   // Y
  pausePressed: boolean;        // Esc / P
  usingGamepad: boolean;
  tiltAngleDeg: number;
  /** Multiplayer bell: B / pad d-pad up (optional: set by InputManager.poll). */
  bellPressed?: boolean;
}

export interface BikePhysicsState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  pitch: number;         // positive = nose up (manual / backflip), negative = nose down (stoppie / frontflip)
  roll: number;          // negative = lean left, positive = lean right
  pitchVel: number;
  rollVel: number;
  yawVel: number;
  steerAngle: number;
  leanAngle: number;     // smoothed sideways body lean (-1..1)
  speed: number;
  wheelSpin: number;
  crankAngle: number;
  frontCompression: number; // 0..1
  rearCompression: number;  // 0..1
  frontGrounded: boolean;
  rearGrounded: boolean;
  grounded: boolean;
  surface: SurfaceType;
  groundPitch: number;
  groundRoll: number;
  airTime: number;
  airPeakHeight: number;
  groundHeightBelow: number;
  crouchAmount: number;
  hopCharge: number;
  manualActive: boolean;
  manualTime: number;
  manualDist: number;
  stoppieActive: boolean;
  stoppieTime: number;
  pivotMode: 'center' | 'rear' | 'front'; // rear = manual pivot, front = stoppie pivot!
  barspinAngle: number;
  barspinActive: boolean;
  whipAngle: number;
  tabletopAmount: number;
  flipAccumulator: number;
  spinAccumulator: number;
  spinAngle: number;      // extra yaw while spinning a 360 (rad, + = left)
  noHandAmount: number;   // 0..1 hands off the bar (no-hander)
  mudSplashIntensity: number;
  skidding: boolean;
  pumping: boolean;
  crashed: boolean;
  crashReason: string;
  crashTimer: number;
  mudVisorAmount: number;
  weightShift: number;      // smoothed fore/aft body position: -1 = hips far back (manual), +1 = far forward (stoppie)
  pedalCadence: number;     // 0..1 how hard the rider is pedalling right now (0 = coasting, level pedals)
  brakeInput: number;       // 0..1 brake lever squeeze
  suspensionVel: number;    // signed chassis heave velocity for rider body absorption (m/s)
  balance: number;          // manual (+) / stoppie (-) balance read-out: 0 = wheels down, 1 = sweet spot
  trailS: number;           // distance along the trail (-1 = far off course)
  onTrail: boolean;
  sliding: number;          // 0..1 tyre slide amount (cornering past the grip limit / skidding)
  /** 0..1: how rough the ground under the wheels is right now (rocks, roots, braking bumps). */
  rough?: number;
}

export interface TrickPopup {
  id: number;
  text: string;
  points: number;
  color: string;
  timeLeft: number;
}

export interface RunStats {
  zoneId: ZoneId;
  elapsedTime: number;
  score: number;
  comboScore: number;
  comboCount: number;
  comboTricks: string[];
  maxSpeedKmh: number;
  maxAirHeight: number;
  maxAirTime: number;
  bunnyHops: number;
  maxManualTime: number;
  maxManualDist: number;
  maxStoppieTime: number;
  logsCleared: number;
  barspins: number;
  whips: number;
  backflips: number;
  frontflips: number;
  tabletops: number;
  spins: number;
  noHanders: number;
  pumpBoosts: number;
  cleanLandings: number;
  dropStomps: number;
  mudDistance: number;
  woodDistance: number;
  crashes: number;
  finished: boolean;
  finishTime: number;
  currentCheckpoint: number;
  totalCheckpoints: number;
  collectedTagIds: string[];
  /** Split lines ridden this run (either lane), and hard lanes ridden cleanly. */
  linesRidden?: number;
  hardLines?: number;
}

export interface ReplayFrame {
  t: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  steer: number;
  lean: number;
  fc: number;
  rc: number;
  ws: number;
  bs: number;
  whip: number;
  tt: number;
  crouch: number;
  spd: number;
  gnd: boolean;
  crash: boolean;
  pm: number; // 0=center, 1=rear(manual), 2=front(stoppie)
  ca?: number; // crank angle
  wsf?: number; // weight shift
  pc?: number; // pedal cadence
  ct?: number; // crash timer
  sp?: number; // spin angle
  nh?: number; // no-hander amount
}

export interface SavedReplay {
  id: string;
  /** Layout fingerprint of the trail when this was recorded (`Trail.signature()`); absent on older replays. */
  sig?: string;
  zoneId: ZoneId;
  zoneName: string;
  /** Riding condition code (src/world/Conditions.ts); absent = standard. */
  cond?: string;
  /** Rider level it was ridden at (src/physics/Difficulty.ts); absent = Easy. */
  level?: import('./physics/Difficulty').Difficulty;
  bikeId: string;
  livery: LiveryConfig;
  dateStr: string;
  duration: number;
  score: number;
  finished: boolean;
  frames: ReplayFrame[];
}

export interface PlayerProfile {
  mudCoins: number;
  selectedBikeId: string;
  unlockedBikes: string[];
  upgrades: Record<string, BikeUpgrades>;
  liveries: Record<string, LiveryConfig>;
  completedChallenges: Record<string, boolean>;
  bestTimes: Partial<Record<ZoneId, number>>;
  bestScores: Partial<Record<ZoneId, number>>;
  bestSplits?: Partial<Record<ZoneId, number[]>>;
  seenIntro?: boolean;
  /** Display name shown to other riders in multiplayer. */
  playerName?: string;
  /** Skills park: moves learned (station id -> true) and whether the completion bonus was paid. Read it through `readSkills`. */
  skillsPark?: { learned: Record<string, boolean>; rewarded?: boolean };
  /** Generated trails: daily streak and reward, endless options, recently ridden ids. Read it through `genState` (src/ui/trailsStore.ts). */
  genTrails?: GenTrailsProfile;
  /** Riding conditions: picked condition per trail and the random-trail option. Read it through `condPrefs` (src/ui/conditionsStore.ts). */
  conditions?: { picks: Record<string, string>; random: 'standard' | 'random' | 'pick'; randomPick: string };
  /** Best runs in non-standard conditions, key `<zone id>|<condition code>` (see src/ui/conditionsStore.ts). */
  condRecords?: Record<string, { t: number; s: number; d: number }>;
  /** Records at the Normal and Expert rider levels (the fields above are Easy's). Read them through src/data/levelRecords.ts. */
  levelRecords?: import('./data/levelRecords').LevelRecords;
  /** The "Too easy? Try Normal" line has been offered on a results screen. */
  levelNudged?: boolean;
  /** Saved-data epoch (src/data/migration.ts); absent = saved before the realism overhaul. */
  dataEpoch?: number;
  /** A "trails rebuilt, times reset" notice is still to be shown in the menu: true after the realism
   * overhaul, 'singletrack' after the four technical trails were rebuilt (src/data/migration.ts). */
  rebuildNotice?: boolean | 'singletrack';
  collectedTags: Record<string, boolean>;
  settings: GameSettings;
}

/** Generated-trail bookkeeping kept in the profile (see src/ui/trailsStore.ts). */
export interface GenTrailsProfile {
  /** Consecutive UTC days with a finished trail of the day. */
  streak: number;
  bestStreak: number;
  /** yyyymmdd of the last trail of the day finished (0 = never). */
  lastDaily: number;
  /** yyyymmdd of the last daily reward paid. */
  rewardedDaily: number;
  /** Most recently ridden generated ids, newest first. Records of other generated trails are pruned. */
  recent: string[];
  /** Last options used for random trails. */
  endless?: { length: 's' | 'm' | 'l'; difficulty: number; style: 'f' | 'j' | 't' | 'x'; theme: number };
}
