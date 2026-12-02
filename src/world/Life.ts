import * as THREE from 'three';
import { hash1, hash2, makeRng } from './noise';
import { merge, part, windUniforms } from './Scenery';
import { ZoneTheme } from './Themes';
import { Trail } from './Trail';

const mat4 = (px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(px, py, pz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz)
  );

// ---------------------------------------------------------------------------------------------
// Spectators: a handful of cheering figures at the features and the finish.
// ---------------------------------------------------------------------------------------------

const SHIRTS = [0xe8552d, 0x3d8fc4, 0xf2c94c, 0x7bd66a, 0xb48cff, 0xf4f1ea, 0xff8fb0, 0x2f6b4f];

export function buildSpectators(
  group: THREE.Group,
  trail: Trail,
  groundAt: (x: number, z: number) => number,
  seed: number,
  keepOut: { x: number; z: number; r: number }[]
): void {
  const rng = makeRng(seed * 131 + 7);
  const spots: { s: number; n: number }[] = [];
  for (const m of trail.markers) {
    if (m.kind === 'finish') spots.push({ s: m.s - 3, n: 14 }, { s: m.s + 6, n: 8 });
    if (m.kind === 'checkpoint') spots.push({ s: m.s + 2, n: 4 });
  }
  for (const f of trail.feats) {
    if (f.lipAt === undefined || f.peak < 1.7) continue;
    spots.push({ s: f.s0 + f.len * 0.85, n: 3 + Math.floor(rng() * 3) });
  }
  spots.push({ s: 13, n: 5 });

  const places: { x: number; y: number; z: number; yaw: number; shirt: number; h: number }[] = [];
  for (const sp of spots) {
    for (let i = 0; i < sp.n; i++) {
      const side = rng() < 0.5 ? -1 : 1;
      const s = sp.s + (rng() - 0.5) * 9;
      const pose = trail.poseAt(s);
      const off = pose.halfW + 5.4 + rng() * 2.6;
      const x = pose.x + pose.rx * side * off;
      const z = pose.z + pose.rz * side * off;
      // Face the trail.
      const yaw = Math.atan2(pose.x - x, pose.z - z) + (rng() - 0.5) * 0.5;
      places.push({ x, y: groundAt(x, z), z, yaw, shirt: SHIRTS[Math.floor(rng() * SHIRTS.length)], h: 0.88 + rng() * 0.22 });
      keepOut.push({ x, z, r: 1.3 });
    }
  }
  if (places.length === 0) return;

  const skin = 0xe8b48c;
  const body = merge([
    part(new THREE.BoxGeometry(0.4, 0.56, 0.24), 0xffffff, mat4(0, 1.12, 0)),
    part(new THREE.BoxGeometry(0.11, 0.5, 0.11), 0xffffff, mat4(-0.3, 1.52, 0, 0, 0, 0.5)),
    part(new THREE.BoxGeometry(0.11, 0.5, 0.11), 0xffffff, mat4(0.3, 1.52, 0, 0, 0, -0.5)),
  ]);
  const rest = merge([
    part(new THREE.BoxGeometry(0.15, 0.84, 0.17), 0x2a2d33, mat4(-0.11, 0.42, 0)),
    part(new THREE.BoxGeometry(0.15, 0.84, 0.17), 0x2a2d33, mat4(0.11, 0.42, 0)),
    part(new THREE.IcosahedronGeometry(0.15, 0), skin, mat4(0, 1.58, 0)),
    part(new THREE.BoxGeometry(0.1, 0.1, 0.1), skin, mat4(-0.43, 1.76, 0)),
    part(new THREE.BoxGeometry(0.1, 0.1, 0.1), skin, mat4(0.43, 1.76, 0)),
  ]);

  const make = (geo: THREE.BufferGeometry, tinted: boolean): THREE.InstancedMesh => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
    // Everyone bounces on the spot, out of step with their neighbours.
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = windUniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 sBase = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float sPh = sBase.x * 1.7 + sBase.z * 2.3;
            transformed.y += abs(sin(uTime * (4.0 + fract(sPh) * 2.0) + sPh)) * 0.14;
          #endif`
        );
    };
    const mesh = new THREE.InstancedMesh(geo, m, places.length);
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    places.forEach((p, i) => {
      d.position.set(p.x, p.y, p.z);
      d.rotation.set(0, p.yaw, 0);
      d.scale.set(p.h, p.h, p.h);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
      mesh.setColorAt(i, tinted ? c.setHex(p.shirt) : c.setRGB(1, 1, 1));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    return mesh;
  };
  group.add(make(body, true), make(rest, false));
}

// ---------------------------------------------------------------------------------------------
// Trail dressing: make rock gardens, root webs, mud and hazards visible before you feel them.
// ---------------------------------------------------------------------------------------------

export function buildTrailDressing(
  group: THREE.Group,
  trail: Trail,
  theme: ZoneTheme,
  groundAt: (x: number, z: number) => number,
  seed: number
): void {
  const rng = makeRng(seed * 977 + 3);
  const rockParts: THREE.BufferGeometry[] = [];
  const rootParts: THREE.BufferGeometry[] = [];
  const puddleParts: THREE.BufferGeometry[] = [];
  const signParts: THREE.BufferGeometry[] = [];
  const rockCol = new THREE.Color(theme.palette.trailRock);
  const tmp = new THREE.Color();

  for (const f of trail.feats) {
    if (f.kind === 'rocks') {
      const count = Math.round(f.len * 2.2);
      for (let i = 0; i < count; i++) {
        const s = f.s0 + 0.8 + rng() * (f.len - 1.6);
        const pose0 = trail.poseAt(s);
        const lat = (rng() * 2 - 1) * (pose0.halfW + 0.5);
        const pose = trail.poseAt(s, lat);
        const sc = 0.14 + rng() * rng() * 0.34;
        const y = groundAt(pose.x, pose.z);
        tmp.copy(rockCol).multiplyScalar(0.75 + rng() * 0.5);
        const base = rng() < 0.5 ? new THREE.DodecahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0);
        // Mostly buried: slabs and baby-heads poking a few centimetres proud.
        rockParts.push(part(base, tmp, mat4(pose.x, y - sc * 0.3, pose.z, rng() * 0.5, rng() * 6.3, rng() * 0.5, sc * (1 + rng() * 0.8), sc * 0.42, sc)));
      }
    } else if (f.kind === 'roots') {
      const pose0 = trail.poseAt(f.s0 + f.len / 2);
      const hw = pose0.halfW + 0.6;
      for (let k = -1; k < f.len * 0.42 + 1; k++) {
        let prev: THREE.Vector3 | null = null;
        for (let lat = -hw; lat <= hw + 0.01; lat += 0.45) {
          const d = (Math.PI / 2 + 2 * Math.PI * k - lat * 0.55 - Math.sin(lat * 0.9) * 0.8) / 2.4;
          if (d < 0.3 || d > f.len - 0.3) {
            prev = null;
            continue;
          }
          const p = trail.poseAt(f.s0 + d, lat);
          const v = new THREE.Vector3(p.x, groundAt(p.x, p.z) - 0.035, p.z);
          if (prev) {
            const dir = new THREE.Vector3().subVectors(v, prev);
            const len = dir.length();
            const m = new THREE.Matrix4().compose(
              prev.clone().addScaledVector(dir, 0.5),
              new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
              new THREE.Vector3(1, 1, 1)
            );
            rootParts.push(part(new THREE.CylinderGeometry(0.05, 0.062, len * 1.06, 5, 1), hash2(k, lat) > 0.5 ? 0x5a3d24 : 0x6a4a2c, m));
          }
          prev = v;
        }
      }
    } else if (f.kind === 'mud') {
      const count = Math.round(f.len / 3.2);
      for (let i = 0; i < count; i++) {
        const s = f.s0 + 2.5 + ((i + rng() * 0.6) / count) * (f.len - 5);
        const pose0 = trail.poseAt(s);
        const pose = trail.poseAt(s, (rng() * 2 - 1) * pose0.halfW * 0.5);
        const r = 0.7 + rng() * 0.9;
        const g = new THREE.CircleGeometry(r, 7);
        g.rotateX(-Math.PI / 2);
        puddleParts.push(part(g, 0x3a2c22, mat4(pose.x, groundAt(pose.x, pose.z) + 0.035, pose.z, 0, rng() * 6.3, 0, 1, 1, 0.55 + rng() * 0.4)));
      }
    }

    // Hazard boards ahead of anything you cannot simply roll.
    if (f.kind === 'ledge' || f.kind === 'double') {
      const s = f.s0 - 16;
      if (s < 20) continue;
      const pose0 = trail.poseAt(s);
      for (const side of [-1, 1]) {
        const p = trail.poseAt(s, side * (pose0.halfW + 1.3));
        const y = groundAt(p.x, p.z);
        signParts.push(part(new THREE.CylinderGeometry(0.035, 0.045, 1.5, 5, 1), 0x4a3524, mat4(p.x, y + 0.7, p.z)));
        // Diamond board facing up the trail, with a black bar across it.
        const face = p.yaw + Math.PI;
        signParts.push(part(new THREE.BoxGeometry(0.62, 0.62, 0.04), 0xf2c21c, mat4(p.x, y + 1.6, p.z, 0, face, Math.PI / 4)));
        const fx = Math.sin(face) * 0.03;
        const fz = Math.cos(face) * 0.03;
        signParts.push(part(new THREE.BoxGeometry(0.09, 0.3, 0.02), 0x14161a, mat4(p.x + fx, y + 1.66, p.z + fz, 0, face, 0)));
        signParts.push(part(new THREE.BoxGeometry(0.09, 0.09, 0.02), 0x14161a, mat4(p.x + fx, y + 1.42, p.z + fz, 0, face, 0)));
      }
    }
  }

  const add = (parts: THREE.BufferGeometry[], material: THREE.Material, cast: boolean): void => {
    if (!parts.length) return;
    const mesh = new THREE.Mesh(merge(parts), material);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  };
  add(rockParts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }), true);
  add(rootParts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), false);
  add(puddleParts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.35 }), false);
  add(signParts, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true }), true);
}

// ---------------------------------------------------------------------------------------------
// Ambient motes: pollen, dust, spores or snow drifting through the air around the rider.
// ---------------------------------------------------------------------------------------------

export interface MoteStyle {
  color: number;
  count: number;
  size: number;
  drift: [number, number, number];
  opacity: number;
}

export class Motes {
  public points: THREE.Points;
  private uniforms = {
    uTime: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uDrift: { value: new THREE.Vector3() },
    uSize: { value: 0.07 },
    uColor: { value: new THREE.Color() },
    uOpacity: { value: 0.7 },
    uScale: { value: 600 },
  };

  constructor(style: MoteStyle) {
    const n = style.count;
    const seeds = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      seeds[i * 3] = hash1(i * 3.1 + 0.3);
      seeds[i * 3 + 1] = hash1(i * 7.3 + 1.7);
      seeds[i * 3 + 2] = hash1(i * 5.7 + 4.1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
    this.uniforms.uDrift.value.set(...style.drift);
    this.uniforms.uSize.value = style.size;
    this.uniforms.uColor.value.setHex(style.color);
    this.uniforms.uOpacity.value = style.opacity;
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float uTime;
        uniform vec3 uCam;
        uniform vec3 uDrift;
        uniform float uSize;
        uniform float uScale;
        varying float vFade;
        const vec3 BOX = vec3(46.0, 18.0, 46.0);
        void main() {
          // Each mote lives at a fixed spot in the world, wrapped into a box that follows the camera.
          vec3 wobble = vec3(sin(uTime * 0.7 + position.y * 40.0), cos(uTime * 0.5 + position.x * 31.0), sin(uTime * 0.6 + position.z * 27.0)) * 0.35;
          vec3 p = position * BOX + uDrift * uTime + wobble;
          vec3 rel = mod(p - uCam, BOX) - BOX * 0.5;
          vec4 mv = viewMatrix * vec4(uCam + rel, 1.0);
          float dist = length(rel);
          vFade = smoothstep(23.0, 14.0, dist) * smoothstep(0.6, 2.2, dist);
          gl_PointSize = uSize * uScale / max(0.5, -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vFade;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = dot(c, c) * 4.0;
          if (d > 1.0) discard;
          gl_FragColor = vec4(uColor, uOpacity * vFade * (1.0 - d));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
  }

  public update(time: number, cam: THREE.Vector3): void {
    this.uniforms.uTime.value = time;
    this.uniforms.uCam.value.copy(cam);
  }
}

// ---------------------------------------------------------------------------------------------
// Birds wheeling overhead.
// ---------------------------------------------------------------------------------------------

export class Birds {
  public group = new THREE.Group();
  private birds: { root: THREE.Group; l: THREE.Mesh; r: THREE.Mesh; radius: number; speed: number; phase: number; cx: number; cz: number; y: number }[] = [];

  constructor(trail: Trail, count: number, color: number) {
    const wing = new THREE.BufferGeometry();
    wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.14, 0, 0, -0.14, 0.75, 0, -0.02], 3));
    wing.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    for (let i = 0; i < count; i++) {
      const p = trail.pts[Math.floor(hash1(i * 9.7 + 2) * (trail.pts.length - 1))];
      const root = new THREE.Group();
      const l = new THREE.Mesh(wing, mat);
      const r = new THREE.Mesh(wing, mat);
      r.scale.x = -1;
      root.add(l, r);
      root.scale.setScalar(1.3 + hash1(i * 3.3) * 0.9);
      this.group.add(root);
      this.birds.push({
        root,
        l,
        r,
        radius: 22 + hash1(i * 5.1) * 40,
        speed: (0.16 + hash1(i * 2.7) * 0.14) * (i % 2 ? 1 : -1),
        phase: hash1(i * 8.3) * 6.28,
        cx: p.x + (hash1(i * 4.4) - 0.5) * 60,
        cz: p.z + (hash1(i * 6.6) - 0.5) * 60,
        y: p.y + 24 + hash1(i * 1.9) * 30,
      });
    }
  }

  public update(time: number): void {
    for (const b of this.birds) {
      const a = b.phase + time * b.speed;
      b.root.position.set(b.cx + Math.cos(a) * b.radius, b.y + Math.sin(time * 0.4 + b.phase) * 2.5, b.cz + Math.sin(a) * b.radius);
      b.root.rotation.y = -a + (b.speed > 0 ? Math.PI : 0) + Math.PI / 2;
      const flap = Math.sin(time * 7 + b.phase) * 0.55;
      b.l.rotation.z = flap;
      b.r.rotation.z = -flap;
    }
  }
}
