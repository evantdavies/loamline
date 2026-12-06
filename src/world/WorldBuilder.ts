import * as THREE from 'three';
import { CargoTagDef, CheckpointDef, GroundInfo, HopLogDef, ZoneId } from '../types';
import { Birds, buildCourseTape, buildLanterns, buildSpectators, buildTrailDressing, Motes } from './Life';
import { buildLandmarks } from './Landmarks';
import { SHORE_DEPTH, waterLook } from './Look';
import { hash2 } from './noise';
import { buildScenery, KeepOut, merge, part, windUniforms } from './Scenery';
import { buildSplitDressing } from './SplitDressing';
import { buildTerrain } from './Terrain';
import { THEMES, ZoneTheme } from './Themes';
import { Trail } from './Trail';
import { buildDetailMeshes } from './TrailDetail';
import { getZoneDesign } from './Zones';
import {
  buildStructureMesh,
  kickerHeight,
  RideableStructure,
  sampleStructureSurface,
  SolidObstacle,
  SURFACE_PROPS,
  WorldData,
} from './ZoneStructures';

const flat = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...extra });

export function buildWorld(zoneId: ZoneId): WorldData {
  const design = getZoneDesign(zoneId);
  const theme = THEMES[design.theme];
  const trail = design.build();
  const terrain = buildTerrain(trail, theme, design.seed, design.hill);
  const group = new THREE.Group();
  group.add(terrain.mesh, terrain.ribbon, terrain.farMesh);

  const obstacles: SolidObstacle[] = [];
  const structures: RideableStructure[] = [];
  const checkpoints: CheckpointDef[] = [];
  const cargoTags: CargoTagDef[] = [];
  const hopLogs: HopLogDef[] = [];
  const cargoTagMeshes = new Map<string, THREE.Object3D>();
  const keepOut: KeepOut[] = [];
  const animated: { obj: THREE.Object3D; kind: 'token' | 'flag' | 'pennant'; phase: number; baseY: number }[] = [];

  // ---- timber structures --------------------------------------------------------------------
  const addStructure = (st: RideableStructure): void => {
    structures.push(st);
    keepOut.push({ x: st.x, z: st.z, r: st.length * 0.5 + 2.5 });
  };

  // Start deck: a short timber platform the rider drops in from.
  {
    const pose = trail.poseAt(6.5);
    addStructure({
      id: 'start_deck',
      kind: 'bridge',
      x: pose.x,
      y: pose.y,
      z: pose.z,
      yaw: pose.yaw,
      grade: trail.pts[pose.i].grade,
      length: 13,
      width: pose.halfW * 2 + 0.6,
      height: 0.32,
      rampIn: 0,
      rampOut: 3.5,
      lipDeg: 0,
    });
  }

  for (const m of trail.markers) {
    if (m.kind !== 'bridge' && m.kind !== 'kicker') continue;
    // Lane structures (a skinny in one lane of a split) sit off the centreline.
    const pose = trail.poseAt(m.s, m.lat);
    const len = m.data.len;
    // Anchor the deck line to the trail at both ends so the ramp starts flush with the dirt.
    const yIn = trail.poseAt(m.s - len / 2).y;
    const yOut = trail.poseAt(m.s + len / 2).y;
    addStructure({
      id: `${m.kind}_${Math.round(m.s)}`,
      kind: m.kind,
      x: pose.x,
      y: (yIn + yOut) / 2,
      z: pose.z,
      yaw: pose.yaw,
      grade: (yOut - yIn) / len,
      length: len,
      width: m.data.deckW,
      height: m.kind === 'kicker' ? kickerHeight(len, m.data.lip) : m.data.h,
      rampIn: m.data.rampIn ?? 0,
      rampOut: m.data.rampOut ?? 0,
      lipDeg: m.data.lip ?? 0,
    });
  }
  const structRadius = structures.map((st) => Math.hypot(st.length, st.width) * 0.5 + 0.5);

  // ---- unified ground query (terrain + timber) ----------------------------------------------
  const sampleGround = (x: number, z: number, currentY?: number): GroundInfo => {
    const ts = terrain.sample(x, z);

    for (let i = 0; i < structures.length; i++) {
      const st = structures[i];
      const r = structRadius[i];
      if (Math.abs(x - st.x) > r || Math.abs(z - st.z) > r) continue;
      const hit = sampleStructureSurface(st, x, z, currentY);
      if (hit && hit.height >= ts.height - 0.03) {
        return {
          height: hit.height,
          nx: hit.nx,
          ny: hit.ny,
          nz: hit.nz,
          surface: 'wood',
          grip: SURFACE_PROPS.wood.grip,
          drag: SURFACE_PROPS.wood.drag,
          onTrail: true,
          trailS: ts.trailS,
          trailLat: ts.trailLat,
          trailOff: 0,
          onStructure: true,
        };
      }
    }

    // The ground's slope, not a rock's or a root's: those meet the tyres in the physics (wheel envelope).
    const e = 0.3;
    const dx = (terrain.smoothHeightAt(x + e, z) - terrain.smoothHeightAt(x - e, z)) / (2 * e);
    const dz = (terrain.smoothHeightAt(x, z + e) - terrain.smoothHeightAt(x, z - e)) / (2 * e);
    const inv = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
    const props = SURFACE_PROPS[ts.surface];
    return {
      height: ts.height,
      nx: -dx * inv,
      ny: inv,
      nz: -dz * inv,
      surface: ts.surface,
      grip: props.grip,
      drag: props.drag,
      onTrail: ts.onTrail,
      trailS: ts.trailS,
      trailLat: ts.trailLat,
      trailOff: ts.trailOff,
      onStructure: false,
    };
  };

  for (const st of structures) group.add(buildStructureMesh(st, terrain.heightAt));

  // ---- rocks and roots on the tread: two merged meshes, exactly where the physics has them ----
  if (trail.detail) {
    const dm = buildDetailMeshes(trail.detail, theme, terrain.smoothHeightAt);
    for (const m of [dm.rocks, dm.roots]) {
      if (!m) continue;
      m.name = 'trail-detail';
      group.add(m);
    }
  }

  // ---- course furniture -----------------------------------------------------------------------
  const furniture = new THREE.Group();
  group.add(furniture);
  const timber = flat(0x7a5632);
  const timberDark = flat(0x513720);
  const night = !!theme.night;
  const accent = flat(theme.accent, { roughness: 0.6, emissive: night ? theme.accent : 0x000000, emissiveIntensity: night ? 0.9 : 0 });
  const white = flat(0xf4f1ea, { roughness: 0.7, emissive: night ? 0xdfe8ff : 0x000000, emissiveIntensity: night ? 0.3 : 0 });
  const dark = flat(0x23262b, { roughness: 0.7 });

  const groundY = (x: number, z: number): number => sampleGround(x, z).height;

  const addArch = (s: number, finish: boolean): void => {
    const pose = trail.poseAt(s);
    const half = pose.halfW + 1.1;
    const h = finish ? 4.6 : 3.9;
    const arch = new THREE.Group();
    arch.position.set(pose.x, 0, pose.z);
    arch.rotation.y = pose.yaw;
    for (const side of [-1, 1]) {
      const px = pose.x + pose.rx * side * half;
      const pz = pose.z + pose.rz * side * half;
      const gy = groundY(px, pz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, h + 0.6, 14), timber);
      // Local X of the arch points to the rider's LEFT (world +X at yaw 0), right vector is -X.
      post.position.set(-side * half, gy + h * 0.5 - 0.3, 0);
      post.castShadow = true;
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 10), timberDark);
      brace.position.set(-side * (half - 0.55), gy + h - 0.75, 0);
      brace.rotation.z = -side * 0.75;
      arch.add(post, brace);
    }
    const topY = pose.y + h;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 0.7, 0.2, 0.22), timber);
    beam.position.y = topY;
    beam.castShadow = true;
    arch.add(beam);
    // Banner: accent panel, or chequers at the finish.
    const bannerH = finish ? 0.95 : 0.7;
    if (finish) {
      const cols = 14;
      const w = (half * 2 - 0.4) / cols;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < cols; c++) {
          const sq = new THREE.Mesh(new THREE.BoxGeometry(w, bannerH / 2, 0.05), (r + c) % 2 === 0 ? white : dark);
          sq.position.set(-half + 0.2 + w * (c + 0.5), topY - 0.2 - (bannerH / 2) * (r + 0.5), 0);
          arch.add(sq);
        }
      }
    } else {
      const banner = new THREE.Mesh(new THREE.BoxGeometry(half * 2 - 0.4, bannerH, 0.05), accent);
      banner.position.y = topY - 0.2 - bannerH / 2;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(half * 2 - 0.4, 0.12, 0.06), white);
      stripe.position.y = topY - 0.2 - bannerH + 0.14;
      arch.add(banner, stripe);
    }
    furniture.add(arch);
    keepOut.push({ x: pose.x, z: pose.z, r: half + 1.5 });
  };

  const addFeatherFlag = (x: number, z: number, yaw: number, color: THREE.Material, height: number, phase: number): void => {
    const g = new THREE.Group();
    const gy = groundY(x, z);
    g.position.set(x, gy, z);
    g.rotation.y = yaw;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, height, 10), dark);
    pole.position.y = height * 0.5;
    const sail = new THREE.Group();
    sail.position.y = height * 0.58;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.03, height * 0.72, 0.46), color);
    cloth.position.z = -0.25;
    cloth.castShadow = true;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.035, height * 0.14, 0.46), white);
    tip.position.set(0, -height * 0.27, -0.25);
    sail.add(cloth, tip);
    g.add(pole, sail);
    furniture.add(g);
    animated.push({ obj: sail, kind: 'flag', phase, baseY: 0 });
  };

  // Start gate (the timer starts when the rider passes it).
  const startS = 11;
  addArch(startS, false);
  keepOut.push({ x: trail.pts[0].x, z: trail.pts[0].z, r: 9 });

  let cpIndex = 0;
  for (const m of trail.markers) {
    if (m.kind !== 'checkpoint' && m.kind !== 'finish') continue;
    const pose = trail.poseAt(m.s);
    const g = sampleGround(pose.x, pose.z);
    const isFinish = m.kind === 'finish';
    checkpoints.push({
      index: cpIndex++,
      x: pose.x,
      y: g.height,
      z: pose.z,
      yaw: pose.yaw,
      width: pose.halfW * 2 + 5,
      isFinish,
      label: isFinish ? 'FINISH' : m.label || `Split ${cpIndex}`,
      s: m.s,
    });
    if (isFinish) {
      addArch(m.s, true);
      for (let i = 0; i < 4; i++) {
        for (const side of [-1, 1]) {
          const p = trail.poseAt(m.s - 6 - i * 5.5, side * (pose.halfW + 1.3));
          addFeatherFlag(p.x, p.z, p.yaw, i % 2 === 0 ? accent : white, 3.3, i + side);
        }
      }
    } else {
      for (const side of [-1, 1]) {
        const p = trail.poseAt(m.s, side * (pose.halfW + 0.9));
        addFeatherFlag(p.x, p.z, p.yaw, accent, 3.8, m.s + side);
        keepOut.push({ x: p.x, z: p.z, r: 1.2 });
      }
    }
  }

  // Lip markers: stakes with pennants so jumps read clearly from the saddle.
  const stakeGeo = new THREE.CylinderGeometry(0.03, 0.04, 1.5, 10);
  const pennantGeo = new THREE.BufferGeometry();
  pennantGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.16, 0, 0, -0.16, 0, 0, 0, -0.5, 0, -0.16, 0, 0, 0.16, 0, 0, 0, -0.5], 3));
  pennantGeo.computeVertexNormals();
  for (const f of trail.feats) {
    if (f.lipAt === undefined) continue;
    const pose = trail.poseAt(f.s0 + f.lipAt - 0.3);
    // A lane jump gets its stakes at the lane's own edges: the outer verge and the island side.
    const sp = f.split !== undefined ? trail.splits[f.split] : null;
    const ih = sp ? trail.splitGeom(sp, f.s0 + f.lipAt).ih : 0;
    for (const side of [-1, 1]) {
      const lat = sp && f.lane !== undefined ? (side === f.lane ? f.lane * (pose.halfW + 0.5) : f.lane * Math.max(0.3, ih - 0.3)) : side * (pose.halfW + 0.5);
      const p = trail.poseAt(f.s0 + f.lipAt - 0.3, lat);
      const gy = groundY(p.x, p.z);
      const stake = new THREE.Mesh(stakeGeo, white);
      stake.position.set(p.x, gy + 0.7, p.z);
      const pennant = new THREE.Mesh(pennantGeo, accent);
      pennant.position.set(p.x, gy + 1.28, p.z);
      pennant.rotation.y = p.yaw;
      furniture.add(stake, pennant);
      animated.push({ obj: pennant, kind: 'pennant', phase: f.s0 + side, baseY: p.yaw });
    }
  }

  // Hop logs: they stop short of one trail edge so there is always a way round.
  for (const m of trail.markers) {
    if (m.kind !== 'log') continue;
    const r = m.data.height / 2;
    const side = m.data.side;
    const pose0 = trail.poseAt(m.s);
    const far = -(pose0.halfW + 0.9); // buried in the verge on the closed side
    const near = m.data.edge;
    const width = near - far;
    const pose = trail.poseAt(m.s, side * (far + near) * 0.5);
    const log = new THREE.Mesh(
      merge([
        part(new THREE.CylinderGeometry(r * 1.04, r * 1.08, width, 20, 3), 0x6a4526),
        part(new THREE.CylinderGeometry(r * 0.88, r * 0.88, width + 0.016, 20, 1), 0xc49f70),
        part(new THREE.CylinderGeometry(r * 0.68, r * 0.68, width + 0.026, 20, 1), 0xd9b88a),
      ]),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true })
    );
    log.rotation.set(0, pose.yaw, Math.PI / 2);
    log.position.set(pose.x, pose0.y + r, pose.z);
    log.castShadow = true;
    log.receiveShadow = true;
    furniture.add(log);
    hopLogs.push({
      id: `log_${Math.round(m.s)}`,
      x: pose.x,
      y: pose0.y,
      z: pose.z,
      yaw: pose.yaw,
      width,
      height: m.data.height,
      label: m.label,
      s: m.s,
      side,
      edge: near,
    });
  }

  // Collectible cowbells.
  let tokenIndex = 0;
  for (const m of trail.markers) {
    if (m.kind !== 'token') continue;
    const pose = trail.poseAt(m.s, m.lat);
    const gy = sampleGround(pose.x, pose.z, 1e6).height;
    const id = `${zoneId}_bell_${++tokenIndex}`;
    const obj = buildCowbell();
    obj.position.set(pose.x, gy + m.up, pose.z);
    furniture.add(obj);
    cargoTagMeshes.set(id, obj);
    cargoTags.push({ id, x: pose.x, y: gy + m.up, z: pose.z, label: m.label });
    animated.push({ obj, kind: 'token', phase: tokenIndex * 1.7, baseY: gy + m.up });
  }

  // ---- water ----------------------------------------------------------------------------------
  let waterY: number | undefined;
  let water: THREE.Mesh | null = null;
  if (theme.water) {
    let minY = Infinity;
    for (const p of trail.pts) if (p.y < minY) minY = p.y;
    waterY = minY + theme.water.level;
    const waterMat = new THREE.MeshStandardMaterial({ color: theme.water.color, roughness: 0.16, metalness: 0.25 });
    // How deep the water stands over the ground, on a coarse grid: shallows and the foam line (rendering only).
    const tb = terrain.bounds;
    const SHORE = 192;
    const shore = new Uint8Array(SHORE * SHORE);
    for (let iz = 0; iz < SHORE; iz++) {
      for (let ix = 0; ix < SHORE; ix++) {
        const gx = tb.minX + ((ix + 0.5) / SHORE) * (tb.maxX - tb.minX);
        const gz = tb.minZ + ((iz + 0.5) / SHORE) * (tb.maxZ - tb.minZ);
        shore[iz * SHORE + ix] = Math.round(255 * Math.min(1, Math.max(0, (waterY - terrain.naturalHeight(gx, gz)) / SHORE_DEPTH)));
      }
    }
    waterLook(waterMat, windUniforms.uTime, { data: shore, size: SHORE, minX: tb.minX, minZ: tb.minZ, spanX: tb.maxX - tb.minX, spanZ: tb.maxZ - tb.minZ }, theme.look?.waves ?? 1);
    water = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000, 1, 1).rotateX(-Math.PI / 2), waterMat);
    water.position.set(0, waterY, 0);
    water.receiveShadow = true;
    group.add(water);
  }

  // ---- scenery --------------------------------------------------------------------------------
  buildSpectators(group, trail, terrain.heightAt, design.seed, keepOut);
  buildLandmarks({ group, themeId: design.theme, trail, heightAt: terrain.heightAt, seed: design.seed, keepOut, waterY });
  buildScenery(group, trail, terrain, theme, design.seed, obstacles, keepOut, waterY);
  // The shared dressing spreads features across the full width; lane features are dressed by the split
  // dressing instead, so it sees a view of the trail without them.
  // (Rough pieces bring their own rocks and roots: no scattered dressing on top of them.)
  const mainFeats = trail.feats.filter((f) => f.lane === undefined && f.rough === undefined);
  const dressView = mainFeats.length === trail.feats.length ? trail : (Object.create(trail, { feats: { value: mainFeats } }) as Trail);
  buildTrailDressing(group, dressView, theme, groundY, design.seed);
  buildSplitDressing(group, trail, theme, groundY, obstacles, design.seed);
  buildCourseTape(group, trail, theme, groundY, !!theme.night);
  if (theme.night) buildLanterns(group, trail, theme.night.lantern, groundY);
  const motes = new Motes(theme.motes);
  group.add(motes.points);
  const birds = new Birds(trail, theme.birds, 0x2a2d33);
  group.add(birds.group);

  const spawnPose = trail.poseAt(3);
  const spawn = {
    x: spawnPose.x,
    y: sampleGround(spawnPose.x, spawnPose.z, 1e6).height + 0.02,
    z: spawnPose.z,
    yaw: spawnPose.yaw,
  };

  const updateVisuals = (time: number, _dt: number, focus: THREE.Vector3): void => {
    windUniforms.uTime.value = time;
    motes.update(time, focus);
    birds.update(time);
    for (const a of animated) {
      if (a.kind === 'token') {
        if (!a.obj.visible) continue;
        a.obj.rotation.y = time * 1.6 + a.phase;
        a.obj.position.y = a.baseY + Math.sin(time * 2.4 + a.phase) * 0.14;
        a.obj.rotation.z = Math.sin(time * 5 + a.phase) * 0.18;
      } else if (a.kind === 'pennant') {
        a.obj.rotation.y = a.baseY + Math.sin(time * 3.1 + a.phase) * 0.35 + Math.sin(time * 7.3 + a.phase) * 0.1;
      } else {
        a.obj.rotation.y = Math.sin(time * 2.3 + a.phase) * 0.22 + Math.sin(time * 5.1 + a.phase * 2) * 0.06;
      }
    }
    if (water) {
      water.position.x = focus.x;
      water.position.z = focus.z;
    }
  };

  const dispose = (): void => {
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat) mat.dispose();
    });
  };

  return {
    zoneId,
    group,
    theme,
    trail,
    terrain,
    structures,
    obstacles,
    checkpoints,
    cargoTags,
    hopLogs,
    cargoTagMeshes,
    spawn,
    startS,
    bounds: terrain.bounds,
    waterY,
    sampleGround,
    updateVisuals,
    dispose,
  };
}

function buildCowbell(): THREE.Group {
  const outer = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({
    color: 0xf2b632,
    emissive: 0xa86a08,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.6,
    flatShading: true,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.5, 14, 2), brass);
  body.scale.z = 0.72;
  body.castShadow = true;
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 8, 18, Math.PI), flat(0xb5452c, { roughness: 0.7 }));
  strap.position.y = 0.25;
  const clapper = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 1), flat(0x3a2a1a));
  clapper.position.y = -0.3;
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.035, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.55 })
  );
  halo.rotation.x = Math.PI / 2;
  outer.add(body, strap, clapper, halo);
  outer.scale.setScalar(1.25);
  void hash2;
  return outer;
}

export type { ZoneTheme, Trail };
