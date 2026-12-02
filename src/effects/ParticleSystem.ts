import * as THREE from 'three';
import { SurfaceType } from '../types';

type Kind = SurfaceType | 'sparkle';

const COLORS: Record<Kind, [number, number, number]> = {
  dirt: [0.62, 0.44, 0.28],
  mud: [0.25, 0.16, 0.09],
  wood: [0.76, 0.58, 0.36],
  rock: [0.62, 0.64, 0.66],
  metal: [0.75, 0.82, 0.9],
  grass: [0.5, 0.56, 0.3],
  concrete: [0.72, 0.74, 0.76],
  sparkle: [1.0, 0.86, 0.3],
};

/**
 * Two layers: chunky low-poly clods that arc and fall (roost, landings, crashes), and soft dust
 * puffs that hang and fade (the plume behind the rear wheel).
 */
export class ParticleSystem {
  public object = new THREE.Group();

  private maxClods = 260;
  private clods: THREE.InstancedMesh;
  private clodData: Float32Array; // x y z vx vy vz life maxLife size spin
  private clodCount = 0;
  private clodCursor = 0;

  private maxDust = 220;
  private dust: THREE.Points;
  private dustPos: Float32Array;
  private dustCol: Float32Array;
  private dustInfo: Float32Array; // size, alpha
  private dustData: Float32Array; // vx vy vz life maxLife baseSize
  private dustCursor = 0;

  private dummy = new THREE.Object3D();
  private color = new THREE.Color();

  constructor() {
    const geo = new THREE.OctahedronGeometry(0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
    this.clods = new THREE.InstancedMesh(geo, mat, this.maxClods);
    this.clods.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.maxClods * 3), 3);
    this.clods.frustumCulled = false;
    this.clods.castShadow = false;
    this.clods.count = 0;
    this.clodData = new Float32Array(this.maxClods * 10);
    this.object.add(this.clods);

    this.dustPos = new Float32Array(this.maxDust * 3);
    this.dustCol = new Float32Array(this.maxDust * 3);
    this.dustInfo = new Float32Array(this.maxDust * 2);
    this.dustData = new Float32Array(this.maxDust * 6);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(this.dustPos, 3));
    dg.setAttribute('color', new THREE.BufferAttribute(this.dustCol, 3));
    dg.setAttribute('info', new THREE.BufferAttribute(this.dustInfo, 2));
    const dm = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uScale: { value: 600 } },
      vertexShader: `
        attribute vec2 info;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = info.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = info.x * uScale / max(0.5, -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = dot(c, c) * 4.0;
          if (d > 1.0) discard;
          gl_FragColor = vec4(vColor, vAlpha * (1.0 - d) * (1.0 - d));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    this.dust = new THREE.Points(dg, dm);
    this.dust.frustumCulled = false;
    this.object.add(this.dust);
    for (let i = 0; i < this.maxDust; i++) this.dustData[i * 6 + 3] = 1e9;
  }

  /** One dust puff (and sometimes a clod) at the rear wheel. */
  public emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, kind: Kind, amount = 1): void {
    const [r, g, b] = COLORS[kind] ?? COLORS.dirt;
    if (kind !== 'mud' && kind !== 'sparkle') {
      const i = this.dustCursor;
      this.dustCursor = (this.dustCursor + 1) % this.maxDust;
      this.dustPos[i * 3] = x + (Math.random() - 0.5) * 0.3;
      this.dustPos[i * 3 + 1] = y + Math.random() * 0.15;
      this.dustPos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.3;
      const lighten = 0.25 + Math.random() * 0.2;
      this.dustCol[i * 3] = r + (1 - r) * lighten;
      this.dustCol[i * 3 + 1] = g + (1 - g) * lighten;
      this.dustCol[i * 3 + 2] = b + (1 - b) * lighten;
      this.dustData[i * 6] = vx + (Math.random() - 0.5) * 0.8;
      this.dustData[i * 6 + 1] = 0.3 + Math.random() * 0.5 * amount;
      this.dustData[i * 6 + 2] = vz + (Math.random() - 0.5) * 0.8;
      this.dustData[i * 6 + 3] = 0;
      this.dustData[i * 6 + 4] = 0.7 + Math.random() * 0.7;
      this.dustData[i * 6 + 5] = (0.22 + Math.random() * 0.22) * amount;
    }
    if (kind === 'mud' || Math.random() < 0.3 * amount) this.spawnClod(x, y, z, vx, vy, vz, r, g, b, 1);
  }

  /** A spray of clods for hops, landings, crashes and pickups. */
  public burst(x: number, y: number, z: number, vx: number, vy: number, vz: number, kind: Kind, count: number): void {
    const [r, g, b] = COLORS[kind] ?? COLORS.dirt;
    for (let i = 0; i < count; i++) this.spawnClod(x, y, z, vx, vy, vz, r, g, b, kind === 'sparkle' ? 1.3 : 1.6);
    if (kind !== 'sparkle') for (let i = 0; i < Math.min(6, count / 3); i++) this.emit(x, y, z, vx * 0.3, 0.4, vz * 0.3, kind, 1.8);
  }

  private spawnClod(x: number, y: number, z: number, vx: number, vy: number, vz: number, r: number, g: number, b: number, spread: number): void {
    const i = this.clodCursor;
    this.clodCursor = (this.clodCursor + 1) % this.maxClods;
    if (this.clodCount < this.maxClods) this.clodCount++;
    const d = this.clodData;
    const o = i * 10;
    d[o] = x + (Math.random() - 0.5) * 0.3;
    d[o + 1] = y + Math.random() * 0.12;
    d[o + 2] = z + (Math.random() - 0.5) * 0.3;
    d[o + 3] = vx + (Math.random() - 0.5) * 2.4 * spread;
    d[o + 4] = vy + 0.8 + Math.random() * 2.4 * spread;
    d[o + 5] = vz + (Math.random() - 0.5) * 2.4 * spread;
    d[o + 6] = 0;
    d[o + 7] = 0.4 + Math.random() * 0.5;
    d[o + 8] = 0.05 + Math.random() * 0.07;
    d[o + 9] = Math.random() * 6;
    const shade = 0.75 + Math.random() * 0.4;
    this.clods.setColorAt(i, this.color.setRGB(r * shade, g * shade, b * shade));
    if (this.clods.instanceColor) this.clods.instanceColor.needsUpdate = true;
  }

  public clear(): void {
    this.clodCount = 0;
    this.clodCursor = 0;
    this.clods.count = 0;
    for (let i = 0; i < this.maxDust; i++) {
      this.dustData[i * 6 + 3] = 1e9;
      this.dustInfo[i * 2 + 1] = 0;
    }
    (this.dust.geometry.attributes.info as THREE.BufferAttribute).needsUpdate = true;
  }

  public update(dt: number): void {
    const d = this.clodData;
    for (let i = 0; i < this.clodCount; i++) {
      const o = i * 10;
      d[o + 6] += dt;
      const t = d[o + 6] / d[o + 7];
      if (t >= 1) {
        this.dummy.scale.setScalar(0);
      } else {
        d[o + 4] -= 15 * dt;
        d[o] += d[o + 3] * dt;
        d[o + 1] += d[o + 4] * dt;
        d[o + 2] += d[o + 5] * dt;
        this.dummy.position.set(d[o], d[o + 1], d[o + 2]);
        this.dummy.rotation.set(d[o + 9] + d[o + 6] * 9, d[o + 9] * 2 + d[o + 6] * 7, 0);
        this.dummy.scale.setScalar(d[o + 8] * (1 - t * t) * 2);
      }
      this.dummy.updateMatrix();
      this.clods.setMatrixAt(i, this.dummy.matrix);
    }
    this.clods.count = this.clodCount;
    this.clods.instanceMatrix.needsUpdate = true;

    const dd = this.dustData;
    for (let i = 0; i < this.maxDust; i++) {
      const o = i * 6;
      if (dd[o + 3] >= dd[o + 4]) {
        this.dustInfo[i * 2 + 1] = 0;
        continue;
      }
      dd[o + 3] += dt;
      const t = dd[o + 3] / dd[o + 4];
      const k = Math.exp(-2.2 * dt);
      dd[o] *= k;
      dd[o + 2] *= k;
      this.dustPos[i * 3] += dd[o] * dt;
      this.dustPos[i * 3 + 1] += dd[o + 1] * dt;
      this.dustPos[i * 3 + 2] += dd[o + 2] * dt;
      this.dustInfo[i * 2] = dd[o + 5] * (0.5 + t * 1.6);
      this.dustInfo[i * 2 + 1] = 0.3 * Math.sin(Math.min(1, t * 4) * Math.PI * 0.5) * (1 - t);
    }
    (this.dust.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.dust.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    (this.dust.geometry.attributes.info as THREE.BufferAttribute).needsUpdate = true;
  }
}
