import * as THREE from 'three';
import { SoundEngine } from '../audio/SoundEngine';
import { GameMusic } from '../audio/Music';
import { BikeModel } from '../bike/BikeModel';
import { tabletopSide } from '../bike/whipStyle';
import { getBikeById, getEffectiveBikeSpec } from '../data/bikes';
import {
  deleteReplay,
  getBikeLivery,
  getBikeUpgrades,
  loadProfile,
  loadReplays,
  saveProfile,
  saveReplay,
} from '../data/storage';
import { getZoneMeta, isZoneId } from '../data/zones';
import { ParticleSystem } from '../effects/ParticleSystem';
import { InputManager } from '../input/InputManager';
import { NetSession } from '../net/NetSession';
import { createTransport } from '../net/transports';
import { packPose, RemoteRiderInfo, RemoteRiders } from '../net/RemoteRiders';
import { MAX_RIDERS, NetSessionApi, RiderIdentity, SessionEvent } from '../net/types';
import { BellSound, bellMix } from '../net/BellSound';
import { chooseTarget, cycleTarget, SpectatorCam } from '../net/Spectator';
import { BikePhysics } from '../physics/BikePhysics';
import { interpolateReplayFrame, ReplayRecorder } from '../replay/ReplaySystem';
import {
  BikePhysicsState,
  CameraMode,
  ChallengeDef,
  InputState,
  PlayerProfile,
  RunStats,
  SavedReplay,
  TrickPopup,
  ZoneId,
  ZoneMeta,
} from '../types';
import { buildWorld } from '../world/WorldBuilder';
import { setLookLow, snapShadowFocus, updateAtmosphere } from '../world/Look';
import { WorldData } from '../world/ZoneStructures';
import { EngineEvents } from './EngineEvents';
import { LineTracker } from '../world/LineTracker';
import { laneHint, trailHint } from '../world/LineHints';
import type { LanePref } from '../world/Trail';
import { Tutorial } from '../tutorial/Tutorial';
import { Ghost } from './Ghost';
import { cleanDifficulty, type Difficulty } from '../physics/Difficulty';
import { medalAt, recordLevelFinish, rideLevel, splitsAt } from '../ui/levelsStore';
import { PostFx } from './PostFx';
import { Sky } from './Sky';
import { Weather } from '../effects/Weather';
import { StuckWatch } from './StuckWatch';
import { Autopilot } from './Autopilot';
import type { BikeSpec } from '../types';
import { STANDARD_CODE, themeIdOf } from '../world/Conditions';
import { fitCondition, isHome, recordConditionFinish, rideCondition } from '../ui/conditionsStore';
import { trailSignature } from '../share/trailSig';
import {
  checkpointPassed,
  FIXED_DT,
  modelPose,
  placeRider,
  rewindPoint,
  SoloRun,
  spawnRider,
  STEP_CHECKPOINT,
  STEP_GO,
  STEP_HZ,
} from '../verify/runCore';
import { ProofRecorder } from '../verify/recorder';
import { trailBoardReason, type WorldRun } from '../verify/rules';

export type { WorldRun } from '../verify/rules';

export type EngineMode = 'menu' | 'garage' | 'riding' | 'replay';
export type ReplayCamMode = 'chase' | 'orbit' | 'helmet' | 'trackside';
export type Medal = 'gold' | 'silver' | 'bronze' | null;

export interface ToastNotice {
  id: number;
  title: string;
  subtitle: string;
  accent: string;
  timeLeft: number;
}

export interface EngineCallbacks {
  onHudUpdate: () => void;
  onModeChange: (mode: EngineMode) => void;
  onRunFinished: (stats: RunStats, newRecord: boolean, coinsEarned: number) => void;
  onPauseChange: (paused: boolean) => void;
  onProfileChange: (profile: PlayerProfile) => void;
  onReplaysChange: (replays: SavedReplay[]) => void;
  onLoading?: (zone: ZoneMeta) => void;
  /** The multiplayer room state changed (roster, phase, standings…). */
  onNetChange?: () => void;
  onNetEvent?: (event: SessionEvent) => void;
}

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrapPi = (a: number): number => {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
};

export class GameEngine {
  public profile: PlayerProfile;
  public replays: SavedReplay[];
  public mode: EngineMode = 'menu';
  public paused = false;

  public input: InputManager;
  public sound: SoundEngine;
  /** Adaptive soundtrack (src/audio/Music.ts). */
  public music: GameMusic;
  public physics: BikePhysics;
  /** Multiplayer room session. Idle unless the player has created or joined a room. */
  public net: NetSessionApi = new NetSession({ transportFactory: createTransport });
  /** What happens on the bike, for feature modules. See EngineEvents.ts. */
  public readonly events = new EngineEvents();
  /** Skills-park lessons (src/tutorial/Tutorial.ts). */
  public readonly tutorial: Tutorial;
  public world: WorldData | null = null;
  public currentZoneId: ZoneId = 'honey_run';
  public runStats: RunStats;
  public trickPopups: TrickPopup[] = [];
  public toasts: ToastNotice[] = [];

  /** False until the rider rolls through the start gate. */
  public runStarted = false;
  /** Latest split vs personal best (seconds, negative = ahead), shown briefly on the HUD. */
  public splitDelta: { value: number | null; label: string; timeLeft: number } | null = null;
  public lastMedal: Medal = null;
  public wrongWay = false;
  /** Stuck rule: `stuck.hint` / `stuck.rewindIn` drive the HUD banner (src/engine/StuckWatch.ts). */
  public readonly stuck = new StuckWatch();
  /** Context-sensitive coaching line for the HUD (HTML with <kbd> tags). */
  public hint = '';

  // Replay playback state
  public activeReplay: SavedReplay | null = null;
  public replayTime = 0;
  public replayPlaying = true;
  public replaySpeed = 1.0;
  public replayCam: ReplayCamMode = 'chase';

  // Garage orbit
  public garageYaw = -Math.PI * 0.58;
  public garagePitch = 0.14;
  private garageDragging = false;
  private garageLastX = 0;
  private garageLastY = 0;

  private canvas: HTMLCanvasElement;
  private visorMudEl: HTMLElement | null;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;
  private shadowFocus = new THREE.Vector3();
  private hemi: THREE.HemisphereLight;
  /**
   * Showroom fill for the garage: a soft spot from over the camera's shoulder that reaches the bike
   * and the deck under it, not the hillside. It is only in the light set while the garage is open,
   * so riding pays nothing for it (see updateShowroomFill).
   */
  private garageFill = new THREE.SpotLight(0xfff8ee, 0, 9, 0.44, 0.9, 0);
  private garageFillLit = false;
  private headLamp: THREE.SpotLight;
  private sky: Sky;
  private post: PostFx;
  private sunDir = new THREE.Vector3(0.4, 0.6, 0.4);

  private bikeModel: BikeModel;
  private ghost: Ghost;
  private particles: ParticleSystem;
  private recorder = new ReplayRecorder();
  private modelState: BikePhysicsState;

  private callbacks: EngineCallbacks;
  private rafId = 0;
  private lastFrameTime = 0;
  private physicsAccum = 0;
  private pendHop = false;
  private pendHopCharge = 0;
  private pendBarspin = false;
  private pendingStart = 0;
  private lastQualityAvg = 0;
  private worldTime = 0;
  private nextPopupId = 1;
  private nextToastId = 1;

  private camPos = new THREE.Vector3();
  private camLook = new THREE.Vector3();
  private camInitialized = false;
  private camShake = 0;
  private camKick = 0;
  private fpRoll = 0;
  private fpPitch = 0;
  private fpYawLead = 0;
  private fpBlend = 1; // 1 = helmet view, 0 = pulled out (crash)
  private chaseYaw = 0;
  private flash = 0;
  private replayState: BikePhysicsState;
  private headPos = new THREE.Vector3();
  private headQuat = new THREE.Quaternion();

  private sessionMarker: { x: number; y: number; z: number; yaw: number } | null = null;
  /**
   * The run being ridden, step by step (src/verify/runCore.ts: the start gate, the clock, checkpoints
   * and the finish for a solo run; shared with the server's verifier). Null before the first run.
   */
  private run: SoloRun | null = null;
  /** This solo run's proof for the world boards (src/verify/recorder.ts), or null (races). */
  private proofRec: ProofRecorder | null = null;
  /** The last finished run's proof, until the UI takes it (takeWorldRun). */
  private worldRun: WorldRun | null = null;
  /** This run was driven by a debug hook (debugSim, debugAutoRide). */
  private runDebug = false;
  /**
   * Test hook: runs driven by the debug autopilot (debugSim, debugAutoRide) get a world-board proof
   * like any other run. Off, they are marked not eligible.
   */
  public debugWorldPost = false;
  private splitTimes: number[] = [];
  private clearedLogIds = new Set<string>();
  private logState = new Map<string, number>();
  private hudTickAccum = 0;
  private runCoinsEarned = 0;
  private prevTrailS = 0;
  private wrongWayTimer = 0;
  private dustAccum = 0;

  constructor(canvas: HTMLCanvasElement, visorMudEl: HTMLElement | null, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    this.visorMudEl = visorMudEl;
    this.callbacks = callbacks;
    this.profile = loadProfile();
    this.replays = loadReplays();

    this.input = new InputManager();
    this.input.setTiltEnabled(this.profile.settings.tiltSteering);
    this.sound = new SoundEngine();
    this.sound.setVolume(this.profile.settings.volume);
    this.music = new GameMusic(this);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.basePixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(this.basePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = this.profile.settings.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(this.profile.settings.fov, window.innerWidth / window.innerHeight, 0.1, 9000);

    this.sky = new Sky();
    this.scene.add(this.sky.group);

    this.hemi = new THREE.HemisphereLight(0xdbeafe, 0x3b2f26, 0.9);
    this.scene.add(this.hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff5e1, 2.6);
    this.sunLight.castShadow = this.profile.settings.shadows;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 520;
    const d = 58;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.12;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
    this.garageFill.visible = false;
    this.scene.add(this.garageFill);
    this.scene.add(this.garageFill.target);

    // Bar-mounted lamp for night rides.
    this.headLamp = new THREE.SpotLight(0xfff0d2, 30, 80, 0.6, 0.9, 1.15);
    this.headLamp.visible = false;
    this.scene.add(this.headLamp);
    this.scene.add(this.headLamp.target);

    const spec = this.getActiveBikeSpec();
    this.activeWheelbase = spec.wheelbase;
    const upgrades = getBikeUpgrades(this.profile, this.profile.selectedBikeId);
    const livery = getBikeLivery(this.profile, this.profile.selectedBikeId);
    this.bikeModel = new BikeModel(spec, upgrades, livery);
    this.scene.add(this.bikeModel.root);

    this.physics = new BikePhysics(spec, {
      onHop: (charge) => this.handleHop(charge),
      onLanding: (q, imp, h, t, isDrop, heavy) => this.handleLanding(q, imp, h, t, isDrop, heavy ?? 0),
      onPumpBoost: (gain) => this.handlePumpBoost(gain),
      onTrick: (name, pts, col) => this.handleTrick(name, pts, col),
      onManualComplete: (timeSec, dist) => this.handleManualComplete(timeSec, dist),
      onStoppieComplete: (timeSec) => this.handleStoppieComplete(timeSec),
      onCrash: (reason) => this.handleCrash(reason),
      onBump: (sev) => this.handleBump(sev),
    });
    this.replayState = { ...this.physics.state };
    this.modelState = { ...this.physics.state };

    this.ghost = new Ghost(spec, upgrades, livery, this.physics.state);
    this.scene.add(this.ghost.model.root);

    this.particles = new ParticleSystem();
    this.scene.add(this.particles.object);
    this.weather = new Weather(this, { scene: this.scene, camera: this.camera, renderer: this.renderer, sky: this.sky, sun: this.sunLight, sunDir: this.sunDir, hemi: this.hemi, lamp: this.headLamp, sound: this.sound, particles: this.particles, quality: () => this.qualityLevel });

    this.remotes = new RemoteRiders(this.scene, this.physics.state);
    this.setNetSession(this.net);

    this.post = new PostFx(this.renderer, this.scene, this.camera);
    this.post.enabled = this.profile.settings.postFx;
    this.post.setSize(window.innerWidth, window.innerHeight, this.renderer.getPixelRatio());

    this.runStats = this.createEmptyRunStats('honey_run');
    this.tutorial = new Tutorial(this, saveProfile);

    this.loadZoneWorld('honey_run');
    this.positionBikeAtSpawn();

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  /** Rendering internals for feature modules that draw or move the camera (photo mode, spectating, clips). */
  public get view(): { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; canvas: HTMLCanvasElement; post: PostFx } {
    return { renderer: this.renderer, scene: this.scene, camera: this.camera, canvas: this.canvas, post: this.post };
  }

  /**
   * Photo mode / clip export (src/ui/CaptureUI.ts). 'photo': the frame skips the mode update (sim,
   * replay clock, camera), particles and world time, and the capture code drives the camera.
   * 'clip': everything runs, only the automatic quality step-down is held (it would resize the canvas).
   */
  public captureHold: false | 'photo' | 'clip' = false;
  /** Photo mode: the recorded frames to scrub (the replay being watched, or this run so far). */
  public getCaptureFrames(): SavedReplay['frames'] {
    return this.mode === 'replay' ? (this.activeReplay?.frames ?? []) : this.recorder.getFrames();
  }
  /** Photo mode: pose the bike model from recorded frames at time t, or (frames null) back on the live run. */
  public poseBikeAt(frames: SavedReplay['frames'] | null, t: number): BikePhysicsState {
    if (frames) interpolateReplayFrame(frames, t, this.replayState);
    if (frames) this.bikeModel.applyPhysicsState(this.replayState);
    else if (this.mode === 'riding') this.applyToModel(this.physics.state);
    return this.replayState;
  }
  /** Photo mode: the bike + rider model (rider visibility, helmet-cam head). */
  public get captureBike(): BikeModel {
    return this.bikeModel;
  }

  private createEmptyRunStats(zoneId: ZoneId): RunStats {
    return {
      zoneId,
      elapsedTime: 0,
      score: 0,
      comboScore: 0,
      comboCount: 0,
      comboTricks: [],
      maxSpeedKmh: 0,
      maxAirHeight: 0,
      maxAirTime: 0,
      bunnyHops: 0,
      maxManualTime: 0,
      maxManualDist: 0,
      maxStoppieTime: 0,
      logsCleared: 0,
      barspins: 0,
      whips: 0,
      backflips: 0,
      frontflips: 0,
      tabletops: 0,
      spins: 0,
      noHanders: 0,
      pumpBoosts: 0,
      cleanLandings: 0,
      dropStomps: 0,
      mudDistance: 0,
      woodDistance: 0,
      crashes: 0,
      finished: false,
      finishTime: 0,
      currentCheckpoint: 0,
      totalCheckpoints: this.world?.checkpoints.length ?? 3,
      collectedTagIds: Object.keys(this.profile.collectedTags).filter((k) => this.profile.collectedTags[k]),
    };
  }

  // ============== WORLD BOARDS ==============
  /**
   * After a solo finish: this run's proof for the world boards, handed out once (null if there is
   * none). See src/verify/rules.ts for WorldRun.
   */
  public takeWorldRun(): WorldRun | null {
    const r = this.worldRun;
    this.worldRun = null;
    return r;
  }

  /** Test hook: the last finished run's WorldRun, whether or not the UI has taken it. */
  public debugLastWorldRun: WorldRun | null = null;

  /** The finished run as a WorldRun: its proof, and whether it may go on a board. */
  private makeWorldRun(): WorldRun {
    const rec = this.proofRec;
    const run = this.run;
    const zoneId = this.currentZoneId;
    const timeCs = run && run.finished && !this.mpRace ? Math.round(((run.finishStep - run.goStep) * 100) / STEP_HZ) : Math.round(this.runStats.finishTime * 100);
    let reason: string | null = null;
    if (this.mpRace || !rec) reason = 'Multiplayer races have no world board';
    else reason = trailBoardReason(zoneId, this.condition) ?? rec.ineligible ?? (this.runDebug && !this.debugWorldPost ? 'Autopilot runs have no world board' : null);
    let bytes: Uint8Array = new Uint8Array(0);
    if (rec && rec.done) {
      try {
        bytes = rec.encode() ?? bytes;
      } catch (err) {
        console.error('world run', err);
        reason ??= 'This run could not be recorded';
      }
    }
    if (!bytes.length) reason ??= 'This run could not be recorded';
    return (this.debugLastWorldRun = {
      bytes,
      zoneId,
      sig: rec ? rec.header.sig : this.world ? trailSignature(this.world) : '',
      cond: this.condition,
      level: this.difficulty,
      bikeId: rec ? rec.header.bikeId : this.profile.selectedBikeId,
      timeCs,
      eligible: reason === null,
      reason,
    });
  }

  public getActiveBikeSpec() {
    const base = getBikeById(this.profile.selectedBikeId);
    const upg = getBikeUpgrades(this.profile, base.id);
    return getEffectiveBikeSpec(base, upg);
  }

  // ============== MULTIPLAYER ==============
  private netUnsub: Array<() => void> = [];
  /** Other racers' bikes. Created in the constructor (after the scene). */
  private remotes!: RemoteRiders;
  /** The multiplayer race the engine is riding, or null (solo play, menus, spectating). */
  private mpRace: { raceId: number; slot: number; zoneId: ZoneId; finished: boolean; closed: boolean; loadedSent: boolean; cond?: string; level?: Difficulty } | null = null;
  /** Rider level of the current run (src/physics/Difficulty.ts), fixed when it begins. See src/ui/levelsStore.ts. */
  public difficulty: Difficulty = 'easy';
  /** Riding condition of the current run (src/world/Conditions.ts) and whether it is the trail's home condition (ordinary records). */
  public condition = STANDARD_CODE;
  public conditionHome = true;
  public weather!: Weather;
  /** Shared race clock as this rider sees it: max(own sim time, session clock). Drives the timer. */
  private mpClock = 0;
  private mpProgress = 0;
  private mpGrid: { x: number; y: number; z: number; yaw: number } | null = null;
  /** Bumps on every teleport of the local bike so receivers snap instead of sliding. */
  private poseEpoch = 0;
  /** Sender clock for echo poses in solo play. */
  private soloPoseClock = 0;
  private netErrorLogged = false;

  /** Bind the engine (and through it the UI) to a room session. Tests swap in a fake one here. */
  public setNetSession(session: NetSessionApi): void {
    for (const off of this.netUnsub) off();
    if (this.mpRace) {
      this.mpRace = null;
      if (this.mode === 'riding') this.openMenu();
    }
    this.remotes?.clearNet();
    this.net = session;
    // This client builds the trail when a race is called and says when it's done (the host holds GO).
    try {
      session.expectLoadReports?.(true);
    } catch (err) {
      console.error('net expectLoadReports', err);
    }
    this.netUnsub = [
      session.subscribe(() => {
        this.handleNetState();
        this.callbacks.onNetChange?.();
      }),
      session.onEvent((e) => this.handleNetEvent(e)),
      session.onPose((peer, pose) => this.handleNetPose(peer, pose)),
    ];
    this.callbacks.onNetChange?.();
  }

  private handleNetEvent(e: SessionEvent): void {
    try {
      switch (e.type) {
        case 'countdown':
          this.beginNetRace(e.zoneId, e.raceId, e.slot, e.cond, e.level);
          break;
        case 'results':
          if (this.mpRace) this.mpRace.closed = true;
          break;
        case 'lobby':
        case 'left_room':
          this.exitNetRace();
          break;
        case 'player_left':
          this.remotes.remove(e.player.id);
          break;
        case 'reaction':
          if (e.kind === 'bell') this.hearBell(e.player.id, e.player.self);
          break;
      }
    } catch (err) {
      console.error('net event', e.type, err);
    }
    this.callbacks.onNetEvent?.(e);
  }

  /** Room state changed: never leave the rider stranded in a race that no longer includes them. */
  private handleNetState(): void {
    const st = this.net.state;
    this.remotes?.syncPlayers(st.players);
    if (!this.mpRace) return;
    if (st.status === 'idle' || st.status === 'error') {
      this.exitNetRace();
      return;
    }
    const me = st.players.find((p) => p.self);
    // `left` on our own row is only the host's (possibly stale) view: while we're connected the
    // session re-joins us and the host restores our slot, so keep riding through it.
    if (me && me.retired) this.exitNetRace();
    // The session can make us a spectator without an event (two rooms merged and the surviving
    // host's race doesn't include us): don't keep riding a race nobody else sees.
    else if (st.spectating && st.phase !== 'lobby') this.exitNetRace();
  }

  private handleNetPose(peer: string, pose: number[]): void {
    if ((!this.mpRace && !this.specOn) || !this.remotes) return;
    const p = this.net.state.players.find((q) => q.id === peer);
    if (!p || p.self || p.left || p.retired) return;
    this.remotes.receive(peer, pose, p.identity);
  }

  /** True while the player is in (or joining) a room: solo runs are off until they leave. */
  public get inRoom(): boolean {
    const s = this.net.state.status;
    return s === 'in_room' || s === 'connecting';
  }

  /** True while riding a multiplayer race (from the countdown until the player leaves it). */
  public get inNetRace(): boolean {
    return this.mpRace !== null;
  }

  /** Line up for race `raceId` on `zoneId`, grid slot `slot`. Also used for a rematch mid-ride. */
  private beginNetRace(zoneId: ZoneId, raceId: number, slot: number, cond?: string, level?: Difficulty): void {
    if (!isZoneId(zoneId)) return;
    // Called away from the garage: tell the room about the bike / paint picked there (openMenu would).
    if (this.mode === 'garage') {
      try {
        this.net.setIdentity(this.getRiderIdentity());
      } catch (err) {
        console.error('net setIdentity', err);
      }
    }
    const sl = Number.isFinite(slot) ? Math.max(0, Math.min(MAX_RIDERS - 1, Math.floor(slot))) : 0;
    if (this.specOn) this.stopSpectating(false);
    this.mpRace = { raceId, slot: sl, zoneId, finished: false, closed: false, loadedSent: false, cond, level: cleanDifficulty(level) };
    const rc = this.net.raceClock();
    // No GO yet while the host waits for everyone to load: run the pose clock from well before it.
    this.mpClock = Number.isFinite(rc) ? Math.min(0, rc) : -60;
    this.mpProgress = 0;
    this.remotes.resetBuffers();
    window.clearTimeout(this.pendingStart); // a stale deferred load must not land after this one
    this.loadAndBegin(zoneId);
  }

  /** Leave the race view (lobby, left the room, retired): back to the menu, other riders removed. */
  private exitNetRace(): void {
    const was = this.mpRace;
    this.mpRace = null;
    this.mpGrid = null;
    this.remotes.clearNet();
    if (was) {
      window.clearTimeout(this.pendingStart);
      if (this.mode === 'riding') this.openMenu();
    }
  }

  /** The player walked away from a live race (menu, garage, replay): tell the room they retired. */
  private abandonNetRace(): void {
    if (!this.mpRace) return;
    const st = this.net.state;
    const live = st.status === 'in_room' && (st.phase === 'countdown' || st.phase === 'racing') && !this.mpRace.finished;
    this.mpRace = null;
    this.mpGrid = null;
    window.clearTimeout(this.pendingStart);
    this.remotes.clearNet();
    if (live) {
      try {
        this.net.retire();
      } catch (err) {
        console.error('net retire', err);
      }
    }
  }

  /**
   * Start-grid pose for `slot`: two staggered columns on the start deck, front row just short of
   * the deck's run-out ramp, 1.1 m between slots, 2.2 m between bikes in a column. Every slot sits
   * on the timber (the deck is 13 m long and at least 3.8 m wide on every trail).
   */
  public gridSlotPose(slot: number): { x: number; y: number; z: number; yaw: number } | null {
    const w = this.world;
    if (!w) return null;
    const st = w.structures.find((q) => q.id === 'start_deck');
    if (!st) {
      const sp = w.spawn;
      return { x: sp.x, y: sp.y, z: sp.z, yaw: sp.yaw };
    }
    const k = Math.max(0, Math.min(MAX_RIDERS - 1, slot));
    const halfL = st.length * 0.5;
    // Front of the flat deck (before the run-out ramp), keeping the front wheel off the ramp.
    const front = halfL - st.rampOut - 0.6;
    const lz = Math.max(-halfL + 1.2, front - k * 1.1);
    const lat = Math.min(0.8, st.width * 0.5 - 0.5) * (k % 2 === 0 ? -1 : 1);
    const sinY = Math.sin(st.yaw);
    const cosY = Math.cos(st.yaw);
    const x = st.x + lz * sinY + lat * cosY;
    const z = st.z + lz * cosY - lat * sinY;
    const y = w.sampleGround(x, z, 1e6).height + 0.02;
    return { x, y, z, yaw: st.yaw };
  }

  private placeOnGrid(): void {
    if (!this.mpRace) return;
    const g = this.gridSlotPose(this.mpRace.slot);
    if (!g) return;
    this.mpGrid = g;
    this.physics.reset(g.x, g.y, g.z, g.yaw);
    this.poseEpoch++;
    this.applyToModel(this.physics.state);
    this.camInitialized = false;
    const race = this.mpRace;
    if (!race.loadedSent) {
      // Trail built and the rider on the grid: tell the host once a couple of frames have drawn
      // (the first one compiles the shaders), so the 3-2-1 starts when everyone can see it.
      race.loadedSent = true;
      const report = (): void => {
        if (this.mpRace !== race) return;
        try {
          this.net.reportLoaded();
        } catch (err) {
          console.error('net reportLoaded', err);
        }
      };
      requestAnimationFrame(() => requestAnimationFrame(report));
    }
  }

  /** Metres along the trail for the standings (the finish distance once finished). */
  private netProgress(): number {
    const s = this.physics.state;
    if (this.runStats.finished && this.world) {
      const fin = this.world.checkpoints.find((c) => c.isFinish);
      if (fin) return fin.s;
    }
    if (s.trailS >= 0 && !s.crashed) this.mpProgress = s.trailS;
    return Math.round(this.mpProgress * 10) / 10;
  }

  private finishNetRace(): void {
    const rs = this.runStats;
    this.lastMedal = null;
    // A modest payout: race times aren't comparable with solo runs, so no records or medals. Nothing
    // for crossing the line after the race has closed (it no longer counts).
    const open = !!this.mpRace && !this.mpRace.closed;
    const coins = open ? 30 + Math.min(70, Math.round(rs.score * 0.01)) : 0;
    this.awardMudCoins(coins);
    this.runCoinsEarned += coins;
    this.evaluateZoneChallenges();
    saveProfile(this.profile);
    this.callbacks.onProfileChange(this.profile);
    if (this.mpRace) this.mpRace.finished = true;
    this.worldRun = this.makeWorldRun();
    try {
      this.net.reportFinish(Math.round(rs.finishTime * 1000) / 1000, Math.round(rs.score));
    } catch (err) {
      console.error('net reportFinish', err);
    }
    this.callbacks.onRunFinished({ ...rs }, false, this.runCoinsEarned);
    this.events.emit({ type: 'finish', stats: { ...rs }, newRecord: false, race: true });
  }

  // ---- spectating: watching a race from the menu (late joiners, knocked out, retired, finished) ----
  private specOn = false;
  private specCam = new SpectatorCam();
  private specTarget: string | null = null;
  private specPicked = false;
  private specPad: boolean[] = [];
  private bellSnd: BellSound | null = null;

  /** True while the menu is showing the running race through a chase camera on another rider. */
  public get spectating(): boolean {
    return this.specOn;
  }

  /** The rider being watched (null while there is nobody to watch yet). */
  public get spectateTargetId(): string | null {
    return this.specOn ? this.specTarget : null;
  }

  /** Watch the next (+1) or previous (-1) rider in the standings. */
  public spectateCycle(step: number): void {
    if (!this.specOn) return;
    const next = cycleTarget(this.net.state.players, this.specTarget, step < 0 ? -1 : 1);
    if (next) this.spectatePick(next);
  }

  public spectatePick(id: string): void {
    if (!this.specOn || id === this.specTarget) return;
    if (!this.net.state.players.some((p) => p.id === id && p.inRace && !p.self)) return;
    this.specTarget = id;
    this.specPicked = true;
    this.callbacks.onNetChange?.();
  }

  /** Spectate whenever the menu is up while a race runs that we aren't riding in. */
  private wantSpectate(): boolean {
    const st = this.net.state;
    return this.mode === 'menu' && !this.mpRace && st.status === 'in_room' && (st.phase === 'countdown' || st.phase === 'racing');
  }

  /** Frame update in menu mode. Returns false when not spectating (the menu camera runs instead). */
  private updateSpectating(dt: number): boolean {
    if (!this.wantSpectate()) {
      if (this.specOn) this.stopSpectating(true);
      return false;
    }
    const st = this.net.state;
    if (!this.specOn) {
      this.specOn = true;
      this.specTarget = null;
      this.specPicked = false;
      this.specCam.reset();
      this.callbacks.onNetChange?.();
    }
    if (!this.world || this.world.zoneId !== st.zoneId) {
      this.loadZoneWorld(st.zoneId);
      this.specCam.reset();
    }
    this.bikeModel.root.visible = false;
    // Gamepad: d-pad left / right switches rider.
    const pad = (navigator.getGamepads ? navigator.getGamepads() : []).find((p) => p && p.connected && p.mapping === 'standard');
    if (pad) {
      const now = [14, 15].map((i) => Boolean(pad.buttons[i]?.pressed));
      if (now[0] && !this.specPad[0]) this.spectateCycle(-1);
      if (now[1] && !this.specPad[1]) this.spectateCycle(1);
      this.specPad = now;
    }
    const target = chooseTarget(st.players, this.specTarget, this.specPicked);
    if (target !== this.specTarget) {
      this.specTarget = target;
      this.specPicked = false;
      this.callbacks.onNetChange?.();
    }
    const w = this.world!;
    // Riders first (this frame's interpolated poses), then the camera that follows one of them.
    this.remotes.update(dt, this.camera, w.theme.fogFar);
    const pose = target ? this.remotes.poseOf(target) : null;
    const start = this.gridSlotPose(0) ?? { ...w.spawn };
    this.camera.fov += (this.profile.settings.fov - this.camera.fov) * Math.min(1, dt * 4);
    this.camera.updateProjectionMatrix();
    const focus = this.specCam.update(dt, this.camera, pose, start, (x, z) => w.sampleGround(x, z, 1e6).height);
    // The hidden local bike marks the focus: scenery, water and the sun's shadows follow the action.
    this.bikeModel.root.position.copy(focus);
    return true;
  }

  private stopSpectating(toSpawn: boolean): void {
    this.specOn = false;
    this.specTarget = null;
    this.bikeModel.root.visible = true;
    this.remotes.clearNet();
    if (toSpawn) this.positionBikeAtSpawn();
    this.callbacks.onNetChange?.();
  }

  private bellSound(): BellSound {
    if (!this.bellSnd) {
      this.bellSnd = new BellSound(this.sound);
    }
    return this.bellSnd;
  }

  /** Ring the bell (key B, pad d-pad up, the touch bell). False when not racing or too soon. */
  public ringBell(): boolean {
    this.bellSound().unlock();
    try {
      return this.net.react('bell');
    } catch (err) {
      console.error('net react', err);
      return false;
    }
  }

  /** A bell rang: show it over the ringer's tag and play it from where they are. */
  private hearBell(peer: string, self: boolean): void {
    if (self) {
      this.bellSound().play(0.75, 0);
      return;
    }
    if (!this.mpRace && !this.specOn) return;
    this.remotes.ringBell(peer);
    const pose = this.remotes.poseOf(peer);
    if (!pose) return;
    const cam = this.camera.position;
    const dx = pose.x - cam.x;
    const dy = pose.y + 1 - cam.y;
    const dz = pose.z - cam.z;
    const dist = Math.hypot(dx, dy, dz);
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const side = dist > 0.01 ? (right.x * dx + right.y * dy + right.z * dz) / dist : 0;
    const mix = bellMix(dist, side);
    if (mix.level > 0) this.bellSound().play(mix.level, mix.pan);
  }

  /** Test hook: `n` fake riders replaying the local rider's poses (delayed, offset sideways). */
  public debugEcho(n: number): number {
    const w = this.world;
    this.remotes.setEcho(n, this.getRiderIdentity(), w ? (x, z) => w.sampleGround(x, z, 1e6).height : null);
    return this.remotes.count;
  }

  /** Where your own best-run ghost is right now, for the course map; null when it is not running. */
  public ghostMapPos(): { x: number; z: number } | null {
    return this.mode === 'riding' ? this.ghost.mapPos() : null;
  }

  /** Test hook: where the remote riders are drawn. */
  public debugRemotes(): RemoteRiderInfo[] {
    return this.remotes.list();
  }

  /** Test hook: remote rider and renderer cost figures. */
  public debugRemoteStats(): { riders: number; trianglesEach: number[]; localTriangles: number; poseBytes: number; render: { calls: number; triangles: number } } {
    const st = this.remotes.stats();
    return {
      riders: st.riders,
      trianglesEach: st.trianglesEach,
      localTriangles: this.bikeModel.getTriangleCount(),
      poseBytes: JSON.stringify(packPose(this.modelState, this.mpClock, this.poseEpoch)).length,
      render: { calls: this.renderer.info.render.calls, triangles: this.renderer.info.render.triangles },
    };
  }

  /** How the local rider appears to others: name, bike and paint. */
  public getRiderIdentity(): RiderIdentity {
    const bikeId = this.profile.selectedBikeId;
    return {
      name: this.getPlayerName(),
      bikeId,
      upgrades: { ...getBikeUpgrades(this.profile, bikeId) },
      livery: { ...getBikeLivery(this.profile, bikeId) },
    };
  }

  public getPlayerName(): string {
    if (!this.profile.playerName) {
      this.profile.playerName = `Rider ${1000 + Math.floor(Math.random() * 9000)}`;
      saveProfile(this.profile);
    }
    return this.profile.playerName;
  }

  public setPlayerName(name: string): void {
    const clean = name.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
    if (!clean) return;
    this.profile.playerName = clean;
    saveProfile(this.profile);
    if (this.net.state.status !== 'idle') this.net.setIdentity(this.getRiderIdentity());
  }

  public refreshBikeAppearance(): void {
    const spec = this.getActiveBikeSpec();
    const upg = getBikeUpgrades(this.profile, this.profile.selectedBikeId);
    const rec = this.proofRec;
    if (rec && this.mode === 'riding' && (rec.header.bikeId !== this.profile.selectedBikeId || JSON.stringify(rec.header.upgrades) !== JSON.stringify(upg))) {
      rec.disqualify('The bike changed during the run');
    }
    const liv = getBikeLivery(this.profile, this.profile.selectedBikeId);
    this.physics.setSpec(spec);
    this.activeWheelbase = spec.wheelbase;
    this.bikeModel.rebuild(spec, upg, liv);
    this.ghost.rebuild(spec, upg, liv);
    this.bikeModel.setFirstPerson(this.mode === 'riding' && this.profile.settings.cameraMode === 'first_person');
  }

  public applySettings(): void {
    this.renderer.shadowMap.enabled = this.profile.settings.shadows && this.qualityLevel < 6;
    this.sunLight.castShadow = this.profile.settings.shadows && this.qualityLevel < 6;
    this.post.enabled = this.profile.settings.postFx && this.qualityLevel < 5;
    this.camera.fov = this.profile.settings.fov;
    this.camera.updateProjectionMatrix();
    this.sound.setVolume(this.profile.settings.volume);
    this.input.setTiltEnabled(this.profile.settings.tiltSteering);
    this.bikeModel.setFirstPerson(this.mode === 'riding' && this.profile.settings.cameraMode === 'first_person');
    saveProfile(this.profile);
    this.callbacks.onProfileChange(this.profile);
  }

  public loadZoneWorld(zoneId: ZoneId): void {
    if (this.world && this.world.zoneId === zoneId) return;
    if (this.world) {
      this.scene.remove(this.world.group);
      this.world.dispose();
    }
    this.currentZoneId = zoneId;
    this.world = buildWorld(zoneId);
    this.scene.add(this.world.group);
    if (this.remotes) this.remotes.bounds = this.world.bounds;

    for (const tag of this.world.cargoTags) {
      const mesh = this.world.cargoTagMeshes.get(tag.id);
      if (mesh) mesh.visible = !this.profile.collectedTags[tag.id];
    }

    const th = this.world.theme;
    const trail = this.world.trail;
    this.sky.apply(th, trail.pts[trail.pts.length - 1].y);
    this.scene.fog = new THREE.Fog(th.fogColor, th.fogNear, th.fogFar);
    this.sunDir.set(...th.sunDir).normalize();
    this.sunLight.color.setHex(th.sunColor);
    this.sunLight.intensity = th.sunIntensity;
    this.hemi.color.setHex(th.hemiSky);
    this.hemi.groundColor.setHex(th.hemiGround);
    this.hemi.intensity = th.hemiIntensity;
    this.renderer.toneMappingExposure = th.exposure;
    this.post.setLook(th.look);
    this.headLamp.visible = !!th.night;
    if (th.night) this.headLamp.color.setHex(th.night.lamp);
    this.sound.setAmbience(th.ambience.wind, th.ambience.tone, th.ambience.birdsong, !!th.night, themeIdOf(th));
  }

  private positionBikeAtSpawn(): void {
    if (!this.world) return;
    spawnRider(this.physics, this.world);
    this.poseEpoch++;
    this.applyToModel(this.physics.state);
    this.camInitialized = false;
  }

  /** Start a run. Building a new world takes a moment, so let the UI paint a loading card first. */
  public startZone(zoneId: ZoneId): void {
    // In a room, runs are started by the room (countdown), never by the solo menus.
    if (this.inRoom || this.mpRace) return;
    this.loadAndBegin(zoneId);
  }

  private loadAndBegin(zoneId: ZoneId): void {
    this.sound.unlock();
    if (this.world && this.world.zoneId === zoneId) {
      this.beginZone(zoneId);
      return;
    }
    this.callbacks.onLoading?.(getZoneMeta(zoneId));
    window.clearTimeout(this.pendingStart);
    this.pendingStart = window.setTimeout(() => this.beginZone(zoneId), 60);
  }

  private beginZone(zoneId: ZoneId): void {
    this.proofRec = null;
    this.worldRun = null;
    this.wrongWayTimer = 0;
    this.pendHop = false;
    this.pendBarspin = false;
    this.input.clearPresses();
    this.camera.clearViewOffset();
    this.qualityHold = 2.5;
    this.loadZoneWorld(zoneId);
    // Riding conditions: a race rides the room's, a solo run the one picked for this trail.
    this.condition = this.mpRace ? fitCondition(zoneId, this.mpRace.cond ?? STANDARD_CODE) : rideCondition(this.profile, zoneId);
    this.conditionHome = !!this.mpRace || isHome(zoneId, this.condition);
    this.weather.begin(this.world, this.condition);
    // Rider level: a race rides the room's, a solo run the picked one (the skills park always Easy).
    this.difficulty = this.mpRace ? cleanDifficulty(this.mpRace.level) : rideLevel(this.profile, zoneId);
    this.physics.setDifficulty(this.difficulty);
    this.refreshBikeAppearance();
    this.mode = 'riding';
    this.paused = false;
    this.sessionMarker = null;
    this.clearedLogIds.clear();
    this.logState.clear();
    this.runCoinsEarned = 0;
    this.trickPopups = [];
    this.particles.clear();
    this.recorder.reset();
    this.positionBikeAtSpawn();
    if (this.mpRace) this.placeOnGrid();
    else this.mpGrid = null;
    // Step by step from here: a solo run records its proof for the world boards from the spawn on.
    this.run = new SoloRun(this.world!, this.physics, !!this.mpRace);
    this.runDebug = false;
    if (!this.mpRace && this.world) {
      const bikeId = this.profile.selectedBikeId;
      this.proofRec = new ProofRecorder({
        zoneId,
        sig: trailSignature(this.world),
        cond: this.condition,
        level: this.difficulty,
        bikeId,
        upgrades: { ...getBikeUpgrades(this.profile, bikeId) },
      });
      this.run.listener = this.proofRec;
    }
    this.soloPoseClock = 0;
    this.runStats = this.createEmptyRunStats(zoneId);
    this.ghost.load(zoneId, this.difficulty);
    if (!this.conditionHome) this.ghost.setData(null); // your ghost is a standard run
    this.runStarted = false;
    this.splitTimes = [];
    this.splitDelta = null;
    this.lastMedal = null;
    this.prevTrailS = 3;
    this.wrongWay = false;
    this.fpBlend = 1;

    if (this.profile.settings.tiltSteering) this.input.calibrateTilt();

    this.bikeModel.setFirstPerson(this.profile.settings.cameraMode === 'first_person');
    this.callbacks.onModeChange('riding');
    this.callbacks.onPauseChange(false);
    this.callbacks.onHudUpdate();
    this.events.emit({ type: 'mode', mode: 'riding' });
    this.events.emit({ type: 'run_begin', zoneId, race: !!this.mpRace });
  }

  public restartRun(): void {
    if (this.mpRace) return; // no restarts in a race: everyone starts together
    this.startZone(this.currentZoneId);
  }

  /**
   * Stuck rule: stuck again where the last automatic rewind happened (a hole the rewind speed cannot
   * clear, such as a gap on an old `gen:1` trail). Put the rider just past the piece, rolling slowly.
   */
  private carryPastStuck(s: number): void {
    const w = this.world;
    if (!w) return;
    let to = s + 12;
    for (const f of w.trail.feats) if (s >= f.s0 - 2 && s <= f.s0 + f.len + 2) to = Math.max(to, f.s0 + f.len + 6);
    const finishS = w.checkpoints.length ? w.checkpoints[w.checkpoints.length - 1].s : w.trail.length;
    this.placeAt(Math.min(to, finishS - 4), 5);
    this.proofRec?.disqualify('Carried past a stuck spot');
    this.pushPopup('BACK ON TRACK', 0, '#93c5fd');
    this.events.emit({ type: 'rewind' });
  }

  /** Rewind to a safe, rolling start a little way back up the trail. */
  public respawnAtCheckpoint(): void {
    this.wrongWayTimer = 0;
    if (!this.world) return;
    // Back to the last safe point, out of any feature, at the speed the next jump wants
    // (src/verify/runCore.ts, shared with the verifier, which re-places the rider the same way).
    const { s, v } = rewindPoint(this.world, this.run ? this.run.lastSafeS : 3);
    placeRider(this.physics, this.world, s, v, 0);
    if (this.run && this.mode === 'riding') this.proofRec?.rewind(this.run, s, v);
    this.poseEpoch++;
    this.prevTrailS = s;
    this.runStats.comboScore = 0;
    this.runStats.comboCount = 0;
    this.runStats.comboTricks = [];
    this.camInitialized = false;
    this.fpBlend = 1;
    this.pushPopup('REWIND', 0, '#93c5fd');
    this.events.emit({ type: 'rewind' });
  }

  public openMenu(): void {
    // Back from the garage while in a room: the others should see the new bike / paint.
    if (this.mode === 'garage' && this.net.state.status === 'in_room') {
      try {
        this.net.setIdentity(this.getRiderIdentity());
      } catch (err) {
        console.error('net setIdentity', err);
      }
    }
    this.abandonNetRace();
    this.ghost.model.root.visible = false;
    this.camera.clearViewOffset();
    this.mode = 'menu';
    this.paused = false;
    this.sound.silenceContinuous();
    this.setVisorMud(0);
    this.post.setSpeed(0);
    this.refreshBikeAppearance();
    this.bikeModel.setFirstPerson(false);
    this.positionBikeAtSpawn();
    this.callbacks.onModeChange('menu');
    this.callbacks.onPauseChange(false);
    this.events.emit({ type: 'mode', mode: 'menu' });
  }

  public openGarage(): void {
    this.abandonNetRace();
    this.ghost.model.root.visible = false;
    this.mode = 'garage';
    this.paused = false;
    this.sound.silenceContinuous();
    this.setVisorMud(0);
    this.post.setSpeed(0);
    this.refreshBikeAppearance();
    this.bikeModel.setFirstPerson(false);
    this.positionBikeAtSpawn();
    this.callbacks.onModeChange('garage');
    this.events.emit({ type: 'mode', mode: 'garage' });
  }

  public startReplay(replay: SavedReplay): void {
    this.abandonNetRace();
    this.ghost.model.root.visible = false;
    this.camera.clearViewOffset();
    this.sound.unlock();
    this.loadZoneWorld(replay.zoneId);
    this.weather.begin(this.world, replay.cond ?? STANDARD_CODE);
    if (this.world && replay.sig !== this.world.trail.signature()) {
      this.pushToast('OLDER LAYOUT', 'Recorded before this trail changed', '#fbbf24');
    }
    const spec = getBikeById(replay.bikeId);
    const upg = getBikeUpgrades(this.profile, replay.bikeId);
    this.bikeModel.rebuild(spec, upg, replay.livery);
    this.activeReplay = replay;
    this.replayTime = 0;
    this.replayPlaying = true;
    this.replaySpeed = 1.0;
    this.replayCam = 'chase';
    this.mode = 'replay';
    this.paused = false;
    this.sound.silenceContinuous();
    this.setVisorMud(0);
    this.post.setSpeed(0);
    this.camInitialized = false;
    this.bikeModel.setFirstPerson(false);
    this.callbacks.onModeChange('replay');
    this.events.emit({ type: 'mode', mode: 'replay' });
  }

  public setReplayCam(cam: ReplayCamMode): void {
    this.replayCam = cam;
    this.bikeModel.setFirstPerson(cam === 'helmet');
    this.camInitialized = false;
  }

  /** The current run's recorded frames (read-only; used to share a run as a ghost link). */
  public getRunFrames(): ReturnType<ReplayRecorder['getFrames']> {
    return this.recorder.getFrames();
  }

  public saveCurrentRunReplay(): SavedReplay | null {
    if (!this.recorder.hasFrames()) return null;
    const meta = getZoneMeta(this.currentZoneId);
    const liv = getBikeLivery(this.profile, this.profile.selectedBikeId);
    const saved = this.recorder.buildSavedReplay(
      this.currentZoneId,
      meta.name,
      this.profile.selectedBikeId,
      liv,
      this.runStats.elapsedTime,
      this.runStats.score,
      this.runStats.finished
    );
    if (this.world && this.world.zoneId === this.currentZoneId) saved.sig = this.world.trail.signature();
    if (this.condition !== STANDARD_CODE) saved.cond = this.condition;
    if (this.difficulty !== 'easy') saved.level = this.difficulty;
    this.replays = saveReplay(saved);
    this.callbacks.onReplaysChange(this.replays);
    this.pushToast('REPLAY SAVED', `${meta.name} · ${saved.duration.toFixed(1)}s`, '#38bdf8');
    return saved;
  }

  public removeReplay(id: string): void {
    this.replays = deleteReplay(id);
    this.callbacks.onReplaysChange(this.replays);
  }

  public togglePause(force?: boolean): void {
    if (this.mode !== 'riding') return;
    this.paused = force !== undefined ? force : !this.paused;
    if (this.paused) this.sound.silenceContinuous();
    this.callbacks.onPauseChange(this.paused);
    this.events.emit({ type: 'pause', paused: this.paused });
  }

  public cycleCamera(): void {
    const order: CameraMode[] = ['first_person', 'chase', 'action'];
    const idx = order.indexOf(this.profile.settings.cameraMode);
    const next = order[(idx + 1) % order.length];
    this.profile.settings.cameraMode = next;
    this.bikeModel.setFirstPerson(this.mode === 'riding' && next === 'first_person');
    this.camInitialized = false;
    saveProfile(this.profile);
    this.callbacks.onProfileChange(this.profile);
    const names: Record<CameraMode, string> = {
      first_person: 'HELMET CAM',
      chase: 'CHASE CAM',
      action: 'LOW CHASE',
    };
    this.pushPopup(names[next], 0, '#e2e8f0');
  }

  /** Medal for a time on a trail at a rider level (default Easy: the trail's own medal times). */
  public getMedalFor(zoneId: ZoneId, time: number | undefined, level: Difficulty = 'easy'): Medal {
    return medalAt(zoneId, time, level);
  }

  // ============== PHYSICS EVENT HANDLERS ==============
  private handleHop(charge: number): void {
    this.sound.playHop();
    this.runStats.bunnyHops += 1;
    const s = this.physics.state;
    this.particles.burst(s.x, s.y, s.z, -s.vx * 0.15, 0.6, -s.vz * 0.15, s.surface, 8);
    this.events.emit({ type: 'hop', charge });
  }

  private handlePumpBoost(gain: number): void {
    this.sound.playPumpBoost();
    this.runStats.pumpBoosts += 1;
    this.runStats.score += 100;
    this.pushPopup(`PUMP +${Math.max(1, Math.round(gain * 3.6))} KM/H`, 100, '#38bdf8');
    this.events.emit({ type: 'pump', gain });
  }

  private handleTrick(name: string, points: number, color: string): void {
    this.sound.playTrick();
    if (name === 'BARSPIN') this.runStats.barspins += 1;
    if (name === 'WHIP') this.runStats.whips += 1;
    if (name === 'BACKFLIP') this.runStats.backflips += 1;
    if (name === 'FRONTFLIP') this.runStats.frontflips += 1;
    if (name === 'TABLETOP') this.runStats.tabletops += 1;
    if (name === '360' || name === '720' || name === '1080') this.runStats.spins += 1;
    if (name === 'NO-HANDER') this.runStats.noHanders += 1;
    this.addComboTrick(name, points, color);
    this.events.emit({ type: 'trick', name, points });
  }

  private handleManualComplete(timeSec: number, dist: number): void {
    if (timeSec > this.runStats.maxManualTime) this.runStats.maxManualTime = timeSec;
    if (dist > this.runStats.maxManualDist) this.runStats.maxManualDist = dist;
    const pts = Math.round(timeSec * 140 + dist * 6);
    this.runStats.score += pts;
    this.pushPopup(`MANUAL ${timeSec.toFixed(1)}s`, pts, '#fbbf24');
    this.events.emit({ type: 'manual', time: timeSec, dist });
  }

  private handleStoppieComplete(timeSec: number): void {
    if (timeSec > this.runStats.maxStoppieTime) this.runStats.maxStoppieTime = timeSec;
    const pts = Math.round(timeSec * 240);
    this.runStats.score += pts;
    this.pushPopup(`STOPPIE ${timeSec.toFixed(1)}s`, pts, '#38bdf8');
    this.events.emit({ type: 'stoppie', time: timeSec });
  }

  private handleBump(severity: number): void {
    this.camShake = Math.max(this.camShake, Math.min(0.5, severity * 1.6));
    this.camKick = Math.max(this.camKick, severity * 0.5);
    if (severity > 0.1) this.sound.playLanding(Math.min(1, severity * 2.5), this.physics.state.surface);
  }

  private handleLanding(
    quality: 'stomped' | 'clean' | 'sketchy',
    impactSpeed: number,
    airHeight: number,
    airTime: number,
    isDrop: boolean,
    heavy = 0
  ): void {
    const s = this.physics.state;
    this.sound.playLanding(impactSpeed / 12, s.surface);
    // The crowd likes a big one landed well.
    if (airHeight > 2.2 && quality !== 'sketchy') this.sound.playCheer(Math.min(0.8, airHeight / 6));
    this.camShake = Math.max(this.camShake, Math.min(0.45, impactSpeed * 0.03));
    this.camKick = Math.max(this.camKick, Math.min(0.5, impactSpeed * 0.035));
    this.rumble(Math.min(1, impactSpeed / 11), 140);
    this.particles.burst(s.x, s.y, s.z, s.vx * 0.2, 1.0, s.vz * 0.2, s.surface, quality === 'sketchy' ? 22 : 14);

    if (airHeight > this.runStats.maxAirHeight) this.runStats.maxAirHeight = airHeight;
    if (airTime > this.runStats.maxAirTime) this.runStats.maxAirTime = airTime;

    const scoreBefore = this.runStats.score;
    if (airHeight > 1.6) this.addComboTrick(`${airHeight.toFixed(1)} m AIR`, Math.round(airHeight * 80), '#fb923c');

    if (quality !== 'sketchy') {
      this.runStats.cleanLandings += 1;
      if (isDrop) {
        this.runStats.dropStomps += 1;
        this.addComboTrick('DROP', 200, '#f97316');
      }
      if (this.runStats.comboScore > 0) {
        const mult = Math.min(4, 1 + (this.runStats.comboCount - 1) * 0.35);
        const banked = Math.round(this.runStats.comboScore * mult * (quality === 'stomped' ? 1.25 : 1));
        this.runStats.score += banked;
        if (banked > 0) this.checkComboChallenge(banked);
        const tricks = this.runStats.comboTricks.filter((t) => !t.endsWith('AIR') && t !== 'DROP').length;
        const label = (quality === 'stomped' ? 'STOMPED' : 'CLEAN') + (tricks >= 2 ? ` · ${tricks}-TRICK COMBO` : '');
        this.pushPopup(label, banked, quality === 'stomped' ? '#a3e635' : '#4ade80');
      } else if (quality === 'stomped' && airTime > 0.5) {
        this.runStats.score += 80;
        this.pushPopup('STOMPED', 80, '#a3e635');
      }
    } else {
      const banked = Math.round(this.runStats.comboScore * 0.4);
      this.runStats.score += banked;
      this.pushPopup(heavy > 0.3 ? 'HEAVY LANDING' : 'SKETCHY', banked, heavy > 0.3 ? '#f97316' : '#f59e0b');
    }
    this.runStats.comboScore = 0;
    this.runStats.comboCount = 0;
    this.runStats.comboTricks = [];
    this.events.emit({ type: 'landing', quality, impactSpeed, airHeight, airTime, isDrop, banked: this.runStats.score - scoreBefore });
  }

  private handleCrash(reason: string): void {
    this.sound.playCrash();
    this.camShake = 0.8;
    this.flash = 1;
    this.rumble(1, 380);
    this.runStats.crashes += 1;
    this.runStats.comboScore = 0;
    this.runStats.comboCount = 0;
    this.runStats.comboTricks = [];
    const s = this.physics.state;
    this.particles.burst(s.x, s.y + 0.3, s.z, s.vx * 0.3, 2.2, s.vz * 0.3, s.surface, 34);
    this.pushPopup(reason.toUpperCase(), 0, '#f87171');
    this.events.emit({ type: 'crash', reason });
  }

  /** Controller vibration, where the browser and pad support it. */
  private rumble(strength: number, ms: number): void {
    if (!this.input.getLastState().usingGamepad || strength < 0.15) return;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        const act = (pad as unknown as { vibrationActuator?: { playEffect?: (type: string, params: object) => Promise<unknown> } } | null)?.vibrationActuator;
        void act?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.6 })?.catch(() => undefined);
      }
    } catch {
      // No vibration support: nothing to do.
    }
  }

  private addComboTrick(name: string, points: number, color: string): void {
    this.runStats.comboScore += points;
    this.runStats.comboCount += 1;
    this.runStats.comboTricks.push(name);
    this.pushPopup(name, points, color);
  }

  private pushPopup(text: string, points: number, color: string): void {
    this.trickPopups.unshift({ id: this.nextPopupId++, text, points, color, timeLeft: 2.2 });
    if (this.trickPopups.length > 4) this.trickPopups.pop();
  }

  private pushToast(title: string, subtitle: string, accent: string): void {
    this.toasts.unshift({ id: this.nextToastId++, title, subtitle, accent, timeLeft: 3.8 });
    if (this.toasts.length > 3) this.toasts.pop();
  }

  // ============== MAIN LOOP ==============
  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;
    this.worldTime += this.captureHold === 'photo' ? 0 : rawDt;

    this.watchFrameRate(rawDt);
    this.tickNet(rawDt);

    if (this.captureHold === 'photo') {
      // Photo mode: the world holds still and the capture code moves the camera.
    } else if (this.mode === 'riding') {
      if (this.debugAutoRide > 0) this.runDebug = true;
      this.updateRiding(rawDt, this.debugAutoRide > 0 ? this.autoRideInput(rawDt) : undefined);
    }
    else if (this.mode === 'menu') {
      if (!this.updateSpectating(rawDt)) this.updateMenuCamera(rawDt);
    }
    else if (this.mode === 'garage') this.updateGarageCamera(rawDt);
    else if (this.mode === 'replay') this.updateReplay(rawDt);
    if (this.mode !== 'menu' && this.specOn) this.stopSpectating(false);
    if (this.mode !== 'riding' && !this.specOn && this.remotes.count > 0) this.remotes.hideAll();
    // Drives the rider's smoothed motion (body absorption, hands, spin lead). Frozen while paused
    // (except in a race, where the world keeps running under the pause overlay).
    if ((!this.paused || this.mpRace) && this.captureHold !== 'photo') this.bikeModel.update(rawDt);

    const bp = this.bikeModel.root.position;
    if (this.world) this.world.updateVisuals(this.worldTime, rawDt, bp);
    this.sky.update(this.camera.position, this.worldTime);
    // The shadow map follows the action in whole texels, so shadow edges do not crawl.
    const sc = this.sunLight.shadow.camera;
    snapShadowFocus(bp, this.sunDir, (sc.right - sc.left) / this.sunLight.shadow.mapSize.x, this.shadowFocus);
    this.sunLight.position.copy(this.shadowFocus).addScaledVector(this.sunDir, 220);
    this.sunLight.target.position.copy(this.shadowFocus);
    this.sunLight.target.updateMatrixWorld();
    updateAtmosphere(this.sunDir, this.sunLight, this.hemi, this.scene.fog as THREE.Fog | null, this.camera.position.y, this.world?.theme.look?.haze);
    // Light shafts when the sun is in or near the frame.
    const sp = this.shadowFocus.copy(this.camera.position).addScaledVector(this.sunDir, 1000).project(this.camera);
    const off = Math.max(Math.abs(sp.x), Math.abs(sp.y));
    const shafts = sp.z < 1 && off < 1.5 ? (this.world?.theme.look?.rays ?? 0.5) * Math.min(1, this.sunLight.intensity / 2.4) * Math.min(1, (1.5 - off) * 2.5) : 0;
    this.post.setSun(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5, shafts);
    if (this.headLamp.visible) {
      const yaw = this.bikeModel.root.rotation.y;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      this.headLamp.position.set(bp.x + fx * 0.55, bp.y + 1.08, bp.z + fz * 0.55);
      this.headLamp.target.position.set(bp.x + fx * 13, bp.y - 0.9, bp.z + fz * 13);
      this.headLamp.target.updateMatrixWorld();
    }

    if (!this.garageFillLit && this.garageFill.visible) {
      this.garageFill.visible = false;
      this.garageFill.intensity = 0;
    }
    this.garageFillLit = false;
    this.flash = Math.max(0, this.flash - rawDt * 1.6);
    this.post.setFlash(this.flash * 0.7);
    if (this.captureHold !== 'photo') this.particles.update(rawDt);
    this.events.emitFrame(rawDt);
    this.post.render();
  };

  /**
   * A hidden tab gets no animation frames, so the room session would fall silent: after 3-4 s the
   * others would mark us away and, if we host, elect a new host; after 20 s they'd drop us. Someone
   * glancing at another app shouldn't do that to the room, so while hidden the session is ticked
   * from a timer instead (browsers run those about once a second in background tabs). A tab that is
   * frozen or closed still goes quiet and is handled by the session's own timeouts.
   */
  private hiddenNetTimer = 0;
  private onVisibilityChange = (): void => {
    window.clearInterval(this.hiddenNetTimer);
    this.hiddenNetTimer = 0;
    if (!document.hidden) return;
    let last = performance.now();
    this.hiddenNetTimer = window.setInterval(() => {
      const now = performance.now();
      this.tickNet(Math.min(0.05, (now - last) / 1000));
      last = now;
    }, 500);
  };

  /** Room session housekeeping (pings, timeouts, phase changes). Runs every frame in every mode. */
  private tickNet(dt: number): void {
    try {
      this.net.update(dt);
    } catch (err) {
      if (!this.netErrorLogged) console.error('net update', err);
      this.netErrorLogged = true;
    }
  }

  /**
   * Keep the game smooth on slower machines: if frames run long for a sustained stretch, step the
   * render cost down (resolution first, then bloom, then shadows). It never steps back up within a
   * session, so it cannot oscillate.
   */
  private watchFrameRate(dt: number): void {
    if (document.hidden || this.paused || this.captureHold) return;
    if (this.qualityHold > 0) {
      this.qualityHold -= dt;
      return;
    }
    this.frameAccum += dt;
    this.frameCount++;
    if (this.frameAccum < 1.6) return;
    const avg = this.frameAccum / this.frameCount;
    this.frameAccum = 0;
    this.frameCount = 0;
    // Stop stepping down once a step has not bought anything (a browser capped at 30 fps would
    // otherwise sink to the floor for no gain).
    if (avg > 1 / 43 && this.qualityLevel < 6 && !(this.lastQualityAvg > 0 && avg > this.lastQualityAvg * 0.92)) {
      this.lastQualityAvg = avg;
      this.qualityLevel++;
      this.applyQuality();
      this.qualityHold = 1.2;
    }
  }

  private applyQuality(): void {
    const q = this.qualityLevel;
    const ratio = [1, 0.8, 0.66, 0.66, 0.55, 0.55, 0.45][q] * this.basePixelRatio;
    this.renderer.setPixelRatio(Math.max(0.5, ratio));
    this.post.setBloom(q < 3);
    if (q >= 4) this.sunLight.shadow.mapSize.set(1024, 1024);
    if (q >= 4 && this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
      this.sunLight.shadow.map = null;
    }
    this.post.enabled = this.profile.settings.postFx && q < 5;
    // The cheap look for machines that are struggling: plain fog and plain ground.
    setLookLow(q >= 4);
    if (q >= 6) {
      this.renderer.shadowMap.enabled = false;
      this.sunLight.castShadow = false;
    }
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.post.setSize(window.innerWidth, window.innerHeight, this.renderer.getPixelRatio());
  }

  /** Hand a physics state to the model, shifting the root so each pivot mode sits on its wheel. */
  private applyToModel(s: BikePhysicsState): void {
    this.bikeModel.applyPhysicsState(modelPose(s, this.physics_wheelbase(), this.modelState));
  }

  private physics_wheelbase(): number {
    return this.activeWheelbase;
  }

  /** Test hook: run the ride forward without rendering, with optional scripted input. */
  public debugSim(seconds: number, override: Partial<InputState> = {}, autopilotCap = 0): void {
    const steps = Math.round(seconds * 60);
    if (this.mode === 'riding') this.runDebug = true;
    let spec: BikeSpec | undefined;
    for (let i = 0; i < steps; i++) {
      const o: Partial<InputState> = { ...override };
      if (autopilotCap > 0 && this.world) {
        // The reference rider's line and `judged` speed policy (src/engine/Autopilot.ts): the hill
        // gives the speed, pedals only up to `autopilotCap`, brakes to each lip's design speed and
        // for corners. Any control in `override` wins.
        spec ??= this.getActiveBikeSpec();
        const a = this.debugPilot.step(this.world, this.physics.state, spec, this.difficulty, 1 / 60, { pedalTo: autopilotCap, lane: this.debugLane });
        if (override.steer === undefined) o.steer = a.steer;
        if (override.lean === undefined) o.lean = a.lean;
        if (override.throttle === undefined) o.throttle = a.throttle;
        if (override.brake === undefined) o.brake = a.brake;
        if (override.hopHeld === undefined && a.hopHeld) o.hopHeld = true;
        if (override.hopJustReleased === undefined && a.hopJustReleased) o.hopJustReleased = true;
        if (override.hopCharge === undefined && (a.hopHeld || a.hopJustReleased)) o.hopCharge = a.hopCharge;
      }
      this.updateRiding(1 / 60, o);
    }
  }

  /**
   * Test hook: let the debugSim autopilot ride in real time (frames rendered as a player sees them), for
   * recording and frame-rate checks. 0 = off; otherwise the pedalling cap in m/s, as in `debugSim`.
   */
  public debugAutoRide = 0;
  /** Test hook for `debugAutoRide`: throw a whip off every jump, -1 left / 1 right (0 = none). */
  public debugAutoWhip = 0;

  private autoRideInput(dt: number): Partial<InputState> {
    if (!this.world || this.paused) return {};
    const a = this.debugPilot.step(this.world, this.physics.state, this.getActiveBikeSpec(), this.difficulty, Math.min(dt, 1 / 20), { pedalTo: this.debugAutoRide, lane: this.debugLane });
    const o: Partial<InputState> = { steer: a.steer, lean: a.lean, throttle: a.throttle, brake: a.brake };
    // Optional whips, thrown as the skills park teaches: lean from just before the lip, let go at the top.
    if (this.debugAutoWhip !== 0) {
      const st = this.physics.state;
      let nearLip = false;
      for (const f of this.world.trail.feats) {
        if (f.lipAt === undefined) continue;
        const d = f.s0 + f.lipAt - st.trailS;
        if (d > -0.5 && d < Math.max(1.5, st.speed * 0.25)) nearLip = true;
      }
      if ((st.grounded && nearLip) || (!st.grounded && st.vy > 0.3)) o.lean = this.debugAutoWhip;
    }
    if (a.hopHeld) o.hopHeld = true;
    if (a.hopJustReleased) o.hopJustReleased = true;
    if (a.hopHeld || a.hopJustReleased) o.hopCharge = a.hopCharge;
    return o;
  }

  /** Test hook: put the rider on the trail at distance s (see `placeAt`). */
  public debugWarp(s: number, speed = 8): void {
    this.placeAt(s, speed);
  }

  /**
   * Put the bike on the ground at distance `s`, rolling at `speed` m/s along the trail. Inside a
   * split it goes in a lane (default the safe one), never on the island.
   */
  public placeAt(s: number, speed = 0, lane: LanePref = 'safe'): void {
    if (!this.world) return;
    const trail = this.world.trail;
    const at = Math.max(0, Math.min(trail.length, s));
    placeRider(this.physics, this.world, at, speed, trail.laneLat(at, lane));
    // Anywhere on the trail, ahead too: not a ride for the world boards.
    if (this.mode === 'riding') this.proofRec?.disqualify('Moved along the trail');
    this.poseEpoch++;
    this.prevTrailS = at;
    if (this.run) this.run.lastSafeS = at;
    this.wrongWayTimer = 0;
    this.camInitialized = false;
  }

  private updateRiding(dt: number, override?: Partial<InputState>): void {
    const input = this.input.poll(dt, this.profile.settings);
    if (override) Object.assign(input, override);
    const mp = this.mpRace;

    if (input.pausePressed) {
      this.togglePause();
      if (!mp) return;
    }
    if (this.paused) {
      if (!mp) return;
      // In a race the world keeps running under the pause overlay; the bike just gets no input.
      this.neutraliseInput(input);
    }

    // Multiplayer start: hold on the grid until the shared clock reaches GO.
    let held = false;
    if (mp && !this.runStarted) {
      const rc = this.net.raceClock();
      if (rc >= 0) {
        this.runStarted = true;
        this.sound.playCheckpoint();
        this.events.emit({ type: 'run_go' });
        // The race countdown overlay draws the big GO for the first 0.9 s; only a rider who loads in
        // later than that (slow device) gets the small popup instead, so there's never two.
        if (rc >= 0.9) this.pushPopup('GO', 0, '#a3e635');
      } else {
        held = true;
        this.neutraliseInput(input);
        input.brake = 1;
        this.pendHop = false;
        this.pendBarspin = false;
      }
    }
    if (mp) input.restartPressed = false;
    if (mp && input.bellPressed && !this.paused) this.ringBell();

    if (input.cameraTogglePressed) this.cycleCamera();
    if (input.checkpointPressed) this.respawnAtCheckpoint();
    if (input.restartPressed) {
      this.restartRun();
      return;
    }
    if (input.setMarkerPressed) {
      const st = this.physics.state;
      if (st.grounded && !st.crashed) {
        this.sessionMarker = { x: st.x, y: st.y, z: st.z, yaw: st.yaw };
        this.pushPopup('MARKER SET', 0, '#a3e635');
      }
    }
    if (input.gotoMarkerPressed && this.sessionMarker) {
      const m = this.sessionMarker;
      this.physics.reset(m.x, m.y + 0.05, m.z, m.yaw);
      this.proofRec?.disqualify('Went back to a marker');
      this.poseEpoch++;
      this.camInitialized = false;
      this.pushPopup('BACK TO MARKER', 0, '#38bdf8');
    }

    const fixedDt = FIXED_DT;
    this.physicsAccum = Math.min(0.1, this.physicsAccum + dt);
    const prevX = this.physics.state.x;
    const prevZ = this.physics.state.z;
    let first = true;
    const run = this.run;
    if (this.world && run) {
      // Edge-triggered inputs fire on exactly one sub-step. On displays faster than the physics
      // rate some frames run no sub-step at all, so the edge is held until one does.
      if (input.hopJustReleased) {
        this.pendHop = true;
        this.pendHopCharge = input.hopCharge;
      }
      if (input.barspinPressed) this.pendBarspin = true;
      // (A solo run's gusts follow its step clock, set in run.step; a race's follow the race clock.)
      if (mp && this.world.wind) this.world.wind.t = this.runStats.elapsedTime;
      while (this.physicsAccum >= fixedDt) {
        input.hopJustReleased = first && this.pendHop;
        input.barspinPressed = first && this.pendBarspin;
        if (input.hopJustReleased) input.hopCharge = this.pendHopCharge;
        // Quantises the input, steps the physics, and (solo) finds GO, checkpoints and the finish.
        const flags = run.step(input);
        this.physicsAccum -= fixedDt;
        if (first) {
          this.pendHop = false;
          this.pendBarspin = false;
        }
        first = false;
        if (!mp) this.afterSoloStep(run, flags);
      }
    }

    let s = this.physics.state;

    if (held && this.mpGrid) {
      // Brakes on, no input: if the bike still creeps or falls over, put it back on its slot.
      const g = this.mpGrid;
      if (s.crashed || Math.hypot(s.x - g.x, s.z - g.z) > 0.3) {
        this.placeOnGrid();
        s = this.physics.state;
      }
    }

    if (s.crashed && s.crashTimer > 2.1) {
      // Stuck rule: crashing at the same spot again and again (solo) carries the rider past it.
      if (this.runStarted && this.stuck.crashAt(s.trailS, !!mp) === 'past') this.carryPastStuck(s.trailS);
      else this.respawnAtCheckpoint();
    }

    // ---- start gate & timer ------------------------------------------------------------------
    if (mp) {
      // Race time runs from GO on the shared clock, for everyone. Own sim time wins when it runs
      // ahead (fast-forwarded tests); the session clock wins when frames stall (sleeping tab).
      const rc = this.net.raceClock();
      if (this.runStarted) this.mpClock = Math.max(this.mpClock + dt, Number.isFinite(rc) ? rc : -Infinity);
      else this.mpClock = Number.isFinite(rc) ? rc : this.mpClock + dt;
      if (this.runStarted && !this.runStats.finished) this.runStats.elapsedTime = Math.max(0, this.mpClock);
    }
    // (Solo: the start gate and the clock run on the physics steps, see afterSoloStep.)

    // ---- progress, wrong way (the safe respawn point is kept per step: SoloRun.lastSafeS) -------
    if (s.trailS >= 0 && !s.crashed) {
      const ds = s.trailS - this.prevTrailS;
      if (ds < -0.02 && s.speed > 2.5 && !this.runStats.finished) this.wrongWayTimer += dt;
      else if (ds > 0.01) this.wrongWayTimer = 0;
      this.wrongWay = this.wrongWayTimer > 1.2;
      this.prevTrailS = s.trailS;
    }
    // Stuck rule (src/engine/StuckWatch.ts): rewind hint, then an automatic rewind in solo runs
    // (stuck again in the same place: put just past the obstacle).
    const stuckLive = this.runStarted && !this.runStats.finished && !this.paused && this.currentZoneId !== 'skills_park';
    if (!this.runStarted) this.stuck.newRun();
    const stuckAct = this.stuck.update({ dt, trailS: s.trailS, crashed: s.crashed, live: stuckLive, level: this.difficulty, multiplayer: !!mp });
    if (stuckAct === 'rewind') this.respawnAtCheckpoint();
    else if (stuckAct === 'past') this.carryPastStuck(s.trailS);

    const kmh = Math.abs(s.speed) * 3.6;
    if (kmh > this.runStats.maxSpeedKmh) this.runStats.maxSpeedKmh = kmh;
    if (s.manualActive) {
      if (s.manualDist > this.runStats.maxManualDist) this.runStats.maxManualDist = s.manualDist;
      if (s.manualTime > this.runStats.maxManualTime) this.runStats.maxManualTime = s.manualTime;
    }
    if (s.stoppieActive && s.stoppieTime > this.runStats.maxStoppieTime) this.runStats.maxStoppieTime = s.stoppieTime;
    if (!s.grounded && !s.crashed) {
      if (s.airTime > this.runStats.maxAirTime) this.runStats.maxAirTime = s.airTime;
      if (s.airPeakHeight > this.runStats.maxAirHeight) this.runStats.maxAirHeight = s.airPeakHeight;
    }

    this.checkHopLogs(s);
    const line = this.world ? this.lines.update(this.world.trail, s, this.runStats) : null;
    if (line) {
      this.runStats.score += line.points;
      if (line.text) this.pushPopup(line.text, line.points, line.color);
      if (line.points) this.sound.playTrick();
      this.events.emit(line.event);
    }

    const stepDist = Math.hypot(s.x - prevX, s.z - prevZ);
    if (s.grounded && !s.crashed && stepDist > 0.001 && stepDist < 3) {
      if (s.surface === 'mud') this.runStats.mudDistance += stepDist;
      if (s.surface === 'wood') this.runStats.woodDistance += stepDist;
    }

    this.emitTrailParticles(dt, s);
    // (Solo runs find their checkpoints step by step, in afterSoloStep.)
    if (mp && !this.runStats.finished && this.world && checkpointPassed(this.world, s, this.runStats.currentCheckpoint)) this.reachCheckpoint(this.runStats.currentCheckpoint);
    this.tutorial.update(dt);
    this.checkCargoTags(s);
    this.evaluateZoneChallenges();

    this.applyToModel(s);
    (this.bikeModel as unknown as { update?: (dt: number) => void }).update?.(dt);
    if (!this.paused) this.sound.updateContinuous(s, s.pedalCadence > 0.3 && s.grounded);
    if (this.runStarted) this.recorder.record(this.runStats.elapsedTime, dt, this.modelState);
    this.setVisorMud(this.profile.settings.cameraMode === 'first_person' ? s.mudVisorAmount : 0);

    this.updateRidingCamera(dt, s, this.profile.settings.cameraMode);
    this.ghost.update(
      this.runStats.elapsedTime,
      dt,
      this.runStarted && !this.runStats.finished && this.profile.settings.ghost && !mp,
      s.x,
      s.z
    );

    // ---- multiplayer: broadcast our pose (until results), draw everyone else -------------------
    if (mp || this.remotes.count > 0) {
      const t = mp ? this.mpClock : (this.soloPoseClock += dt);
      const pose = packPose(this.modelState, t, this.poseEpoch);
      if (mp && !mp.closed) {
        try {
          this.net.sendPose(pose, this.netProgress(), this.runStats.score);
        } catch (err) {
          if (!this.netErrorLogged) console.error('net sendPose', err);
          this.netErrorLogged = true;
        }
      }
      this.remotes.echoInput(pose, dt);
      this.remotes.update(dt, this.camera, this.world ? this.world.theme.fogFar : 600);
    }

    for (let i = this.trickPopups.length - 1; i >= 0; i--) {
      this.trickPopups[i].timeLeft -= dt;
      if (this.trickPopups[i].timeLeft <= 0) this.trickPopups.splice(i, 1);
    }
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      this.toasts[i].timeLeft -= dt;
      if (this.toasts[i].timeLeft <= 0) this.toasts.splice(i, 1);
    }
    if (this.splitDelta) {
      this.splitDelta.timeLeft -= dt;
      if (this.splitDelta.timeLeft <= 0) this.splitDelta = null;
    }

    this.hudTickAccum += dt;
    if (this.hudTickAccum >= 0.033) {
      this.hudTickAccum = 0;
      this.hint = this.computeHint(s);
      this.callbacks.onHudUpdate();
    }
  }

  /** Coaching: say the one thing that matters for what is coming up in the next couple of seconds. */
  private computeHint(s: BikePhysicsState): string {
    if (!this.world || !this.profile.settings.showKeyHints) return '';
    if (this.tutorial.active) return ''; // the skills park coaches on its own card
    if (s.crashed || this.runStats.finished) return '';
    if (this.mpRace && !this.runStarted) return 'On the grid — brakes on until <b>GO</b>, then <kbd>W</kbd> to pedal';
    if (!this.runStarted) return '<kbd>W</kbd> pedal &nbsp; <kbd>A</kbd><kbd>D</kbd> steer &nbsp; <kbd>S</kbd> brake — the clock starts at the gate';
    if (!s.grounded) {
      return s.airTime > 0.35 && s.airPeakHeight > 1.2
        ? '<kbd>←</kbd><kbd>→</kbd> whip, <kbd>A</kbd><kbd>D</kbd> bars into it, let go at the top &nbsp; <kbd>F</kbd> barspin &nbsp; <kbd>G</kbd> tabletop &nbsp; <kbd>H</kbd> no-hander &nbsp; <kbd>↓</kbd><kbd>↑</kbd> flip &nbsp; <kbd>SHIFT</kbd>+<kbd>←</kbd> 360'
        : '';
    }
    if (s.pivotMode === 'rear' && s.balance > 0.15) return 'Feather <kbd>↓</kbd> to hold the green zone · <kbd>S</kbd> drops the front wheel';
    if (s.pivotMode === 'front' && s.balance < -0.15) return 'Ease off <kbd>S</kbd> if the rear climbs too high';
    if (s.trailS < 0) return '';
    const trail = this.world.trail;
    const ahead = 10 + Math.abs(s.speed) * 1.9;
    const lh = laneHint(trail, s, ahead); // split lines: name the lanes, describe the rider's lane
    if (lh !== null) return lh;
    const th = trailHint(trail, s, ahead); // speed-designed pieces and flat corners on the main line
    if (th !== null) return th;
    for (const f of trail.feats) {
      if (f.lane !== undefined) continue;
      const d = f.s0 - s.trailS;
      if (d < -f.len || d > ahead) continue;
      if (d < -2 && f.kind !== 'rollers' && f.kind !== 'mud' && f.kind !== 'rocks' && f.kind !== 'roots') continue;
      switch (f.kind) {
        case 'log':
          return 'Hold <kbd>SPACE</kbd> to crouch, release just before the log to hop it — or take the gap beside it';
        case 'rollers':
          return 'Hold <kbd>SHIFT</kbd> down the back of each roller to pump for free speed';
        case 'table':
          return 'Tabletop — stay off the brakes and land on the far slope';
        case 'double':
          return 'Gap jump — commit. Too slow and you will come up short';
        case 'ledge':
          return 'Drop — keep your speed, stay level, land both wheels together';
        case 'mud':
          return 'Mud — slow and slippery, keep it straight';
        case 'rocks':
          return 'Rock garden — stay loose and off the brakes';
        case 'roots':
          return 'Roots — light on the bars, no sudden steering';
        case 'mound':
          return '';
      }
    }
    for (const st of this.world.structures) {
      if (st.id === 'start_deck') continue;
      const d = Math.hypot(st.x - s.x, st.z - s.z) - st.length * 0.5;
      if (d < ahead && d > -2) return st.kind === 'kicker' ? 'Wooden kicker — hit it straight' : 'Timber bridge — it is narrow, look where you want to go';
    }
    const i = Math.min(trail.pts.length - 1, Math.max(0, Math.round(s.trailS + ahead * 0.6)));
    if (Math.abs(trail.pts[i].curv) > 0.045) return 'Berm — steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip';
    if (s.speed > 5 && this.runStats.maxManualTime < 2) return 'Clear straight: hold <kbd>↓</kbd> to lift the front wheel into a manual';
    if (s.speed > 6 && this.runStats.maxStoppieTime < 1) return 'Try a stoppie: hold <kbd>↑</kbd> and squeeze <kbd>S</kbd>';
    return '';
  }

  private emitTrailParticles(dt: number, s: BikePhysicsState): void {
    if (!s.grounded || s.crashed) return;
    const v = Math.abs(s.speed);
    if (v < 3) return;
    const fwdX = Math.sin(s.yaw);
    const fwdZ = Math.cos(s.yaw);
    const rate = s.surface === 'mud' ? 46 : s.sliding > 0.25 ? 60 * s.sliding : s.surface === 'wood' ? 0 : 3 + v * 0.7;
    this.dustAccum += rate * dt;
    while (this.dustAccum >= 1) {
      this.dustAccum -= 1;
      const back = this.physics_wheelbase() * 0.5;
      this.particles.emit(
        s.x - fwdX * back,
        s.y + 0.06,
        s.z - fwdZ * back,
        -s.vx * 0.12,
        s.surface === 'mud' ? 2.6 : 0.7 + s.sliding * 1.2,
        -s.vz * 0.12,
        s.surface,
        s.sliding > 0.25 || s.surface === 'mud' ? 1.4 : 1
      );
    }
  }

  private checkHopLogs(s: BikePhysicsState): void {
    if (!this.world || this.world.hopLogs.length === 0 || s.crashed || s.trailS < 0) return;
    for (const log of this.world.hopLogs) {
      if (this.clearedLogIds.has(log.id)) continue;
      const d = s.trailS - log.s;
      // Track the lowest wheel clearance while passing over the log (going round it does not count).
      if (d > -0.9 && d < 0.9) {
        const loc = this.world.trail.locate(s.x, s.z, 12);
        if (!loc || loc.lat * log.side > log.edge - 0.1) {
          this.logState.set(log.id, -1);
          continue;
        }
        const clearance = s.y - log.y;
        const prev = this.logState.get(log.id);
        this.logState.set(log.id, prev === undefined ? clearance : Math.min(prev, clearance));
      } else if (d >= 0.9 && d < 6) {
        const min = this.logState.get(log.id);
        if (min !== undefined) {
          this.logState.delete(log.id);
          if (min >= log.height * 0.9) {
            this.clearedLogIds.add(log.id);
            this.runStats.logsCleared += 1;
            this.events.emit({ type: 'log_clear', id: log.id });
            this.runStats.score += 220;
            this.sound.playTrick();
            this.pushPopup(`CLEARED ${log.label.toUpperCase()}`, 220, '#a3e635');
          }
        }
      }
    }
  }

  /** After each physics step of a solo run: the start gate, the clock and checkpoints, on the step clock. */
  private afterSoloStep(run: SoloRun, flags: number): void {
    if (flags & STEP_GO) {
      this.runStarted = true;
      this.sound.playCheckpoint();
      this.pushPopup('GO', 0, '#a3e635');
      this.events.emit({ type: 'run_go' });
    }
    // Whole steps since GO: exactly the time the server computes from the run's proof.
    if (this.runStarted && !this.runStats.finished) this.runStats.elapsedTime = run.elapsed;
    if (flags & STEP_CHECKPOINT && this.mode === 'riding' && !this.runStats.finished) this.reachCheckpoint(run.lastCheckpoint);
  }

  /** The rider went through checkpoint `cpIdx` (the last one is the finish). */
  private reachCheckpoint(cpIdx: number): void {
    if (!this.world || this.runStats.finished || cpIdx >= this.world.checkpoints.length) return;
    const cp = this.world.checkpoints[cpIdx];
    this.runStats.currentCheckpoint = cpIdx + 1;
    this.splitTimes.push(this.runStats.elapsedTime);
    const best = this.mpRace || !this.conditionHome ? undefined : splitsAt(this.profile, this.currentZoneId, this.difficulty);
    const delta = best && best[cpIdx] !== undefined ? this.runStats.elapsedTime - best[cpIdx] : null;
    this.splitDelta = { value: delta, label: cp.label ?? '', timeLeft: 3.2 };

    if (cp.isFinish) {
      this.runStats.finished = true;
      // Rolling out past the line is never judged: the rider level applies to the timed run only.
      this.physics.setDifficulty('easy');
      this.runStats.finishTime = this.runStats.elapsedTime;
      this.sound.playFinish();
      this.sound.playCheer(1);
      if (this.mpRace) {
        // Race times run from GO, solo times from the gate: they never touch solo records.
        this.finishNetRace();
        return;
      }
      // This run's proof for the world boards, ready before anyone hears about the finish.
      this.worldRun = this.makeWorldRun();
      if (this.currentZoneId === 'skills_park') {
        // The skills park keeps no records (best time, ghost, medal, replay): the tutorial shows its own card.
        this.events.emit({ type: 'finish', stats: { ...this.runStats }, newRecord: false, race: false });
        return;
      }
      if (!this.conditionHome) {
        // Another condition: its own best only (src/ui/conditionsStore.ts); standard records untouched.
        const coins = 40 + Math.round(this.runStats.score * 0.02) + recordConditionFinish(this.profile, this.currentZoneId, this.condition, this.runStats.finishTime, this.runStats.score, Date.now(), this.difficulty).bonus;
        this.lastMedal = null;
        this.awardMudCoins(coins);
        this.runCoinsEarned += coins;
        this.saveCurrentRunReplay();
        saveProfile(this.profile);
        this.callbacks.onProfileChange(this.profile);
        this.callbacks.onRunFinished({ ...this.runStats }, false, this.runCoinsEarned);
        this.events.emit({ type: 'finish', stats: { ...this.runStats }, newRecord: false, race: false });
        return;
      }

      // Best time, splits, score and ghost at the level ridden and every easier one (src/ui/levelsStore.ts).
      const newRecord = recordLevelFinish(this.profile, this.currentZoneId, this.difficulty, this.runStats.finishTime, this.splitTimes, this.runStats.score, this.recorder.getFrames()).newRecord;

      this.lastMedal = this.getMedalFor(this.currentZoneId, this.runStats.finishTime, this.difficulty);
      const medalBonus = this.lastMedal === 'gold' ? 150 : this.lastMedal === 'silver' ? 90 : this.lastMedal === 'bronze' ? 50 : 0;
      const finishCoins = 40 + medalBonus + Math.round(this.runStats.score * 0.02);
      this.awardMudCoins(finishCoins);
      this.runCoinsEarned += finishCoins;

      this.evaluateZoneChallenges();
      this.saveCurrentRunReplay();
      saveProfile(this.profile);
      this.callbacks.onProfileChange(this.profile);
      this.callbacks.onRunFinished({ ...this.runStats }, newRecord, this.runCoinsEarned);
      this.events.emit({ type: 'finish', stats: { ...this.runStats }, newRecord, race: false });
    } else {
      this.sound.playCheckpoint();
      this.runStats.score += 150;
      this.events.emit({ type: 'checkpoint', index: cpIdx, time: this.runStats.elapsedTime });
    }
  }

  private checkCargoTags(s: BikePhysicsState): void {
    if (!this.world || this.world.cargoTags.length === 0) return;
    for (const tag of this.world.cargoTags) {
      if (this.profile.collectedTags[tag.id]) continue;
      const dx = s.x - tag.x;
      const dy = s.y + 0.8 - tag.y;
      const dz = s.z - tag.z;
      if (dx * dx + dy * dy * 0.6 + dz * dz < 2.3 * 2.3) {
        this.profile.collectedTags[tag.id] = true;
        this.runStats.collectedTagIds.push(tag.id);
        const mesh = this.world.cargoTagMeshes.get(tag.id);
        if (mesh) mesh.visible = false;
        this.sound.playCargoTag();
        this.particles.burst(tag.x, tag.y, tag.z, 0, 2.0, 0, 'sparkle', 26);
        this.awardMudCoins(45);
        this.runCoinsEarned += 45;
        this.runStats.score += 350;
        const count = this.world.cargoTags.filter((t) => this.profile.collectedTags[t.id]).length;
        this.pushToast('COWBELL', `${tag.label} (${count}/${this.world.cargoTags.length}) · +45 credits`, '#facc15');
        saveProfile(this.profile);
        this.callbacks.onProfileChange(this.profile);
      }
    }
  }

  private checkComboChallenge(bankedScore: number): void {
    if (!this.conditionHome) return; // tasks count in the trail's home condition only
    const meta = getZoneMeta(this.currentZoneId);
    for (const ch of meta.challenges) {
      if (ch.type === 'combo_score' && !this.profile.completedChallenges[ch.id] && bankedScore >= ch.target) {
        this.completeChallenge(ch);
      }
    }
  }

  private evaluateZoneChallenges(): void {
    if (!this.conditionHome) return; // tasks count in the trail's home condition only
    const meta = getZoneMeta(this.currentZoneId);
    const rs = this.runStats;
    const tags = this.world ? this.world.cargoTags.filter((t) => this.profile.collectedTags[t.id]).length : 0;
    for (const ch of meta.challenges) {
      if (this.profile.completedChallenges[ch.id]) continue;
      let passed = false;
      switch (ch.type) {
        case 'speed':
          passed = rs.maxSpeedKmh >= ch.target;
          break;
        case 'air_height':
          passed = rs.maxAirHeight >= ch.target;
          break;
        case 'air_time':
          passed = rs.maxAirTime >= ch.target;
          break;
        case 'bunny_hop':
          passed = rs.bunnyHops >= ch.target;
          break;
        case 'manual_time':
          passed = rs.maxManualTime >= ch.target;
          break;
        case 'manual_dist':
          passed = rs.maxManualDist >= ch.target;
          break;
        case 'stoppie_time':
          passed = rs.maxStoppieTime >= ch.target;
          break;
        case 'log_clear':
          passed = rs.logsCleared >= ch.target;
          break;
        case 'barspin':
          passed = rs.barspins >= ch.target;
          break;
        case 'whip':
          passed = rs.whips >= ch.target;
          break;
        case 'backflip':
          passed = rs.backflips >= ch.target;
          break;
        case 'frontflip':
          passed = rs.frontflips >= ch.target;
          break;
        case 'tabletop':
          passed = rs.tabletops >= ch.target;
          break;
        case 'spin':
          passed = rs.spins >= ch.target;
          break;
        case 'nohander':
          passed = rs.noHanders >= ch.target;
          break;
        case 'pump_boosts':
          passed = rs.pumpBoosts >= ch.target;
          break;
        case 'clean_landings':
          passed = rs.cleanLandings >= ch.target;
          break;
        case 'drop_stomp':
          passed = rs.dropStomps >= ch.target;
          break;
        case 'mud_traverse':
          passed = rs.mudDistance >= ch.target;
          break;
        case 'wood_ride':
          passed = rs.woodDistance >= ch.target;
          break;
        case 'total_score':
          passed = rs.score >= ch.target;
          break;
        case 'cargo_tags':
          passed = tags >= ch.target;
          break;
        case 'finish_run':
          passed = rs.finished;
          break;
        case 'finish_time':
          passed = rs.finished && rs.finishTime <= ch.target;
          break;
        case 'no_crash_finish':
          passed = rs.finished && rs.crashes === 0;
          break;
        case 'combo_score':
          break;
      }
      if (passed) this.completeChallenge(ch);
    }
  }

  private completeChallenge(ch: ChallengeDef): void {
    this.profile.completedChallenges[ch.id] = true;
    this.awardMudCoins(ch.reward);
    this.runCoinsEarned += ch.reward;
    this.sound.playChallengeComplete();
    this.pushToast('CHALLENGE COMPLETE', `${ch.title} · +${ch.reward} credits`, '#a3e635');
    saveProfile(this.profile);
    this.callbacks.onProfileChange(this.profile);
  }

  private awardMudCoins(amount: number): void {
    this.profile.mudCoins += amount;
  }

  // ============== CAMERA SYSTEMS ==============
  private updateRidingCamera(dt: number, s: BikePhysicsState, mode: CameraMode): void {
    this.camShake = Math.max(0, this.camShake - dt * 2.4);
    this.camKick = Math.max(0, this.camKick - dt * 3.2);
    const v = Math.abs(s.speed);
    const rough = s.grounded && !s.crashed ? (s.surface === 'rock' ? 0.03 : s.surface === 'wood' ? 0.012 : 0.006) * smoothstep(2, 14, v) : 0;
    const shake = this.camShake * 0.07 + rough;
    const shakeX = (Math.random() - 0.5) * shake;
    const shakeY = (Math.random() - 0.5) * shake - this.camKick * 0.12;

    const baseFov = mode === 'first_person' ? this.profile.settings.fov : this.profile.settings.fov - 22;
    const targetFov = baseFov + Math.min(13, Math.max(0, (v - 7) * 0.85));
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 5);
    this.camera.updateProjectionMatrix();
    this.post.setSpeed(smoothstep(11, 24, v) * (mode === 'first_person' ? 0.7 : 0.4));

    const fwdX = Math.sin(s.yaw);
    const fwdZ = Math.cos(s.yaw);

    // Thrown off the bike: pull the camera out of the helmet so the crash is watchable.
    const fpTarget = mode === 'first_person' && !s.crashed ? 1 : 0;
    this.fpBlend += (fpTarget - this.fpBlend) * Math.min(1, dt * (fpTarget ? 12 : 5));

    if (mode === 'first_person' && !s.crashed) {
      this.bikeModel.getHelmetWorldTransform(this.headPos, this.headQuat);

      const flipping = Math.abs(s.flipAccumulator) > 0.7 || (!s.grounded && Math.abs(wrapPi(s.pitch)) > 1.0);
      const rel = s.grounded ? s.pitch - s.groundPitch : 0;
      const whipAmt = !s.grounded ? Math.min(1, Math.abs(s.whipAngle) / 1.57) : 0;
      const pitchTarget = flipping
        ? s.pitch - 0.1
        : s.grounded
          ? s.groundPitch * 0.72 + rel * 0.42 - 0.17
          : wrapPi(s.pitch) * 0.5 - 0.2 - whipAmt * 0.24;
      // Unwrap so a full flip doesn't snap the view.
      let dp = pitchTarget - this.fpPitch;
      if (flipping) dp = wrapPi(dp);
      this.fpPitch += dp * Math.min(1, dt * (flipping ? 18 : 9));
      if (!flipping) this.fpPitch = wrapPi(this.fpPitch);
      // (In a whip the bike lays over under a head that stays level: only a little of its roll reaches the view.)
      const rollTarget = s.roll * (0.26 - 0.17 * whipAmt) + tabletopSide(s.whipAngle) * s.tabletopAmount * 0.32 * (1 - 0.5 * whipAmt);
      this.fpRoll += (rollTarget - this.fpRoll) * Math.min(1, dt * 8);
      // Calm, damped eye lead into turns (no snappy camera whip).
      const lead = Math.max(-0.18, Math.min(0.18, s.yawVel * 0.085 + s.steerAngle * 0.14));
      this.fpYawLead += (lead - this.fpYawLead) * Math.min(1, dt * 3.8);

      // The head stays looking down the trail through a whip: the bars and frame swing out underneath the view.
      const yaw = s.yaw + this.fpYawLead + s.whipAngle * 0.04 + s.spinAngle;
      const cosP = Math.cos(this.fpPitch);
      const sinP = Math.sin(this.fpPitch);
      const lx = Math.sin(yaw) * cosP;
      const ly = sinP;
      const lz = Math.cos(yaw) * cosP;
      const rx = -Math.cos(yaw);
      const rz = Math.sin(yaw);
      const cosR = Math.cos(this.fpRoll);
      const sinR = Math.sin(this.fpRoll);
      this.camera.position.set(this.headPos.x + shakeX, this.headPos.y + 0.04 + shakeY, this.headPos.z);
      this.camera.up.set(-Math.sin(yaw) * sinP * cosR + rx * sinR, cosP * cosR, -Math.cos(yaw) * sinP * cosR + rz * sinR).normalize();
      this.camera.lookAt(this.camera.position.x + lx * 10, this.camera.position.y + ly * 10, this.camera.position.z + lz * 10);
      this.camPos.copy(this.camera.position);
      this.camLook.set(s.x + fwdX * 4, s.y + 1, s.z + fwdZ * 4);
      this.chaseYaw = s.yaw;
      this.camInitialized = true;
      return;
    }

    this.camera.up.set(0, 1, 0);
    const low = mode === 'action';
    const crashView = s.crashed;
    const dist = crashView ? 5.2 : low ? 2.9 : 5.0;
    const height = crashView ? 2.4 : low ? 1.25 : 2.3;
    const lookAhead = crashView ? 0 : low ? 3.5 : 4.5;

    // Follow the direction of travel, not the handlebars, so whips and slides read on screen.
    const travel = v > 2 && !s.crashed ? Math.atan2(s.vx, s.vz) : s.yaw;
    if (!this.camInitialized) this.chaseYaw = s.yaw;
    this.chaseYaw += wrapPi(travel * 0.6 + s.yaw * 0.4 - this.chaseYaw + (Math.abs(wrapPi(travel - s.yaw)) > 2 ? 0 : 0)) * Math.min(1, dt * 4.5);
    const cx = Math.sin(this.chaseYaw);
    const cz = Math.cos(this.chaseYaw);

    const desiredPos = new THREE.Vector3(s.x - cx * dist, s.y + height + (s.grounded ? 0 : 0.4), s.z - cz * dist);
    if (this.world) {
      const camGround = this.world.sampleGround(desiredPos.x, desiredPos.z, desiredPos.y + 3).height;
      if (desiredPos.y < camGround + 0.9) desiredPos.y = camGround + 0.9;
    }
    const desiredLook = new THREE.Vector3(s.x + cx * lookAhead, s.y + 0.95, s.z + cz * lookAhead);

    if (!this.camInitialized) {
      this.camPos.copy(desiredPos);
      this.camLook.copy(desiredLook);
      this.camInitialized = true;
    } else {
      this.camPos.x += (desiredPos.x - this.camPos.x) * Math.min(1, dt * (low ? 11 : 7.5));
      this.camPos.z += (desiredPos.z - this.camPos.z) * Math.min(1, dt * (low ? 11 : 7.5));
      this.camPos.y += (desiredPos.y - this.camPos.y) * Math.min(1, dt * 5.5);
      this.camLook.lerp(desiredLook, Math.min(1, dt * 12));
    }
    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
    this.camera.lookAt(this.camLook);
  }

  private updateMenuCamera(dt: number): void {
    const bp = this.bikeModel.root.position;
    this.applyToModel(this.physics.state);
    (this.bikeModel as unknown as { update?: (dt: number) => void }).update?.(dt);
    const yaw = this.physics.state.yaw;
    const angle = yaw + Math.PI * 0.78 + Math.sin(this.worldTime * 0.16) * 0.38;
    const radius = 4.6;
    this.camera.fov += (48 - this.camera.fov) * Math.min(1, dt * 4);
    this.camera.updateProjectionMatrix();
    this.camera.up.set(0, 1, 0);
    this.camera.position.set(bp.x + Math.sin(angle) * radius, bp.y + 1.25 + Math.sin(this.worldTime * 0.23) * 0.12, bp.z + Math.cos(angle) * radius);
    this.camera.lookAt(bp.x - Math.cos(yaw) * 0.9, bp.y + 1.0, bp.z + Math.sin(yaw) * 0.9);
  }

  private updateGarageCamera(dt: number): void {
    const bp = this.bikeModel.root.position;
    this.applyToModel(this.physics.state);
    (this.bikeModel as unknown as { update?: (dt: number) => void }).update?.(dt);
    const radius = window.innerWidth > 760 ? 3.1 : 3.3;
    const yaw = this.physics.state.yaw + this.garageYaw;
    const horiz = radius * Math.cos(this.garagePitch);
    this.camera.fov += (40 - this.camera.fov) * Math.min(1, dt * 4);
    // Slide the picture left so the bike sits clear of the garage panel.
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w > 760) this.camera.setViewOffset(w, h, w * 0.19, 0, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.camera.up.set(0, 1, 0);
    this.camera.position.set(bp.x + Math.sin(yaw) * horiz, bp.y + 0.85 + radius * Math.sin(this.garagePitch), bp.z + Math.cos(yaw) * horiz);
    this.camera.lookAt(bp.x, bp.y + 0.82, bp.z);
    this.updateShowroomFill(dt, 1.05);
  }

  /**
   * Garage light: the side of the bike being looked at is never left in shade. Less fill when the
   * camera is already on the sunny side, so paint colours stay true.
   */
  private updateShowroomFill(dt: number, strength: number): void {
    const bp = this.bikeModel.root.position;
    const cam = this.camera.position;
    this.garageFill.position.set(cam.x, cam.y + 1.2, cam.z);
    this.garageFill.target.position.set(bp.x, bp.y + 0.6, bp.z);
    this.garageFill.target.updateMatrixWorld();
    const fx = cam.x - bp.x;
    const fy = cam.y - bp.y - 0.82;
    const fz = cam.z - bp.z;
    const sunny = Math.max(0, (fx * this.sunDir.x + fy * this.sunDir.y + fz * this.sunDir.z) / Math.max(0.01, Math.hypot(fx, fy, fz)));
    this.garageFill.visible = true;
    this.garageFill.intensity += (strength * (1 - 0.7 * sunny) - this.garageFill.intensity) * Math.min(1, dt * 5);
    this.garageFillLit = true;
  }

  private updateReplay(dt: number): void {
    if (!this.activeReplay || this.activeReplay.frames.length === 0) return;
    const frames = this.activeReplay.frames;
    const maxT = frames[frames.length - 1].t;
    if (this.replayPlaying) {
      this.replayTime += dt * this.replaySpeed;
      if (this.replayTime > maxT) this.replayTime = frames[0].t;
    }
    if (this.replayTime < frames[0].t) this.replayTime = frames[0].t;

    interpolateReplayFrame(frames, this.replayTime, this.replayState);
    this.bikeModel.applyPhysicsState(this.replayState);
    (this.bikeModel as unknown as { update?: (dt: number) => void }).update?.(dt);
    const s = this.replayState;

    if (this.replayCam === 'helmet') {
      this.updateRidingCamera(dt, s, 'first_person');
    } else if (this.replayCam === 'orbit') {
      this.camera.up.set(0, 1, 0);
      const a = this.worldTime * 0.5;
      this.camera.position.set(s.x + Math.sin(a) * 5, s.y + 2.1, s.z + Math.cos(a) * 5);
      this.camera.lookAt(s.x, s.y + 0.9, s.z);
    } else if (this.replayCam === 'trackside') {
      this.camera.up.set(0, 1, 0);
      // Leapfrog a fixed camera down the trail every few seconds.
      const slot = Math.floor(this.replayTime / 3.2);
      const anchor = this.replayState;
      if (!this.camInitialized || this.tracksideSlot !== slot) {
        this.tracksideSlot = slot;
        const ahead = 16 + Math.abs(s.speed) * 1.1;
        const sideSign = slot % 2 === 0 ? 1 : -1;
        const px = anchor.x + Math.sin(anchor.yaw) * ahead - Math.cos(anchor.yaw) * 5.5 * sideSign;
        const pz = anchor.z + Math.cos(anchor.yaw) * ahead + Math.sin(anchor.yaw) * 5.5 * sideSign;
        const gy = this.world ? this.world.sampleGround(px, pz, 1e6).height : anchor.y;
        this.camPos.set(px, gy + 1.5, pz);
        this.camInitialized = true;
      }
      this.camera.position.copy(this.camPos);
      this.camera.fov += (38 - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(s.x, s.y + 0.9, s.z);
    } else {
      this.updateRidingCamera(dt, s, 'chase');
    }
    this.post.setSpeed(0);

    this.hudTickAccum += dt;
    if (this.hudTickAccum >= 0.06) {
      this.hudTickAccum = 0;
      this.callbacks.onHudUpdate();
    }
  }
  private tracksideSlot = -1;
  private activeWheelbase = 1.2;
  private qualityLevel = 0;
  private frameAccum = 0;
  private frameCount = 0;
  private qualityHold = 3;
  private basePixelRatio = 1;
  /** The debugSim autopilot (src/engine/Autopilot.ts). */
  private debugPilot = new Autopilot();
  /** Test hook: which lane of a split line the debugSim autopilot rides. */
  public debugLane: LanePref = 'safe';
  private lines = new LineTracker();

  /** No rider input this frame (paused in a race, or held on the grid). Keeps the camera toggle. */
  private neutraliseInput(input: InputState): void {
    input.throttle = 0;
    input.brake = 0;
    input.steer = 0;
    input.pitch = 0;
    input.lean = 0;
    input.hopHeld = false;
    input.hopJustReleased = false;
    input.hopCharge = 0;
    input.pumpHeld = false;
    input.barspinPressed = false;
    input.tabletopHeld = false;
    input.noHandHeld = false;
    input.checkpointPressed = false;
    input.restartPressed = false;
    input.setMarkerPressed = false;
    input.gotoMarkerPressed = false;
  }

  private setVisorMud(amount: number): void {
    if (!this.visorMudEl) return;
    this.visorMudEl.style.opacity = String(Math.min(0.88, amount * 0.9));
  }

  private onResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.post.setSize(window.innerWidth, window.innerHeight, this.renderer.getPixelRatio());
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.sound.unlock();
    if (this.mode === 'garage' && (e.target as HTMLElement)?.id === 'game-canvas') {
      this.garageDragging = true;
      this.garageLastX = e.clientX;
      this.garageLastY = e.clientY;
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.garageDragging) return;
    const dx = e.clientX - this.garageLastX;
    const dy = e.clientY - this.garageLastY;
    this.garageLastX = e.clientX;
    this.garageLastY = e.clientY;
    this.garageYaw -= dx * 0.01;
    this.garagePitch = Math.max(0.04, Math.min(0.9, this.garagePitch + dy * 0.008));
  };

  private onPointerUp = (): void => {
    this.garageDragging = false;
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    for (const off of this.netUnsub) off();
    this.remotes.dispose();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.clearInterval(this.hiddenNetTimer);
    this.input.dispose();
    this.renderer.dispose();
  }
}
