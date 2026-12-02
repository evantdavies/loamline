import * as THREE from 'three';
import { hash1, hash2, ridged } from '../world/noise';
import { merge, part } from '../world/Scenery';
import { ZoneTheme } from '../world/Themes';

/** Gradient sky dome with a sun, drifting low-poly clouds and a ring of hazy backdrop peaks. */
export class Sky {
  public group = new THREE.Group();
  private dome: THREE.Mesh;
  private uniforms = {
    top: { value: new THREE.Color() },
    mid: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunColor: { value: new THREE.Color() },
  };
  private clouds: THREE.Mesh | null = null;
  private peaks: THREE.Mesh | null = null;
  private baseY = 0;

  constructor() {
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 top;
        uniform vec3 mid;
        uniform vec3 horizon;
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.24, h));
          col = mix(col, top, smoothstep(0.16, 0.8, h));
          float sd = max(dot(d, sunDir), 0.0);
          // Warm bloom around the sun bleeding into the horizon haze.
          col += sunColor * (pow(sd, 6.0) * 0.16 + pow(sd, 48.0) * 0.4);
          col = mix(col, sunColor * 5.0, smoothstep(0.99965, 0.99985, sd));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 18), mat);
    this.dome.renderOrder = -10;
    this.dome.frustumCulled = false;
    this.group.add(this.dome);
  }

  public apply(theme: ZoneTheme, baseY: number): void {
    this.baseY = baseY;
    this.uniforms.top.value.setHex(theme.skyTop);
    this.uniforms.mid.value.setHex(theme.skyMid);
    this.uniforms.horizon.value.setHex(theme.skyHorizon);
    this.uniforms.sunDir.value.set(...theme.sunDir).normalize();
    this.uniforms.sunColor.value.setHex(theme.sunDisc);

    for (const m of [this.clouds, this.peaks]) {
      if (!m) continue;
      this.group.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.clouds = this.buildClouds(theme);
    this.peaks = this.buildPeaks(theme);
    this.group.add(this.clouds, this.peaks);
  }

  private buildClouds(theme: ZoneTheme): THREE.Mesh {
    const parts: THREE.BufferGeometry[] = [];
    const lit = new THREE.Color(theme.cloudColor);
    const shade = new THREE.Color(theme.cloudShade);
    for (let c = 0; c < theme.cloudCount; c++) {
      const a = hash1(c * 3.1 + 1) * Math.PI * 2;
      const r = 700 + hash1(c * 7.7 + 2) * 2300;
      const y = 330 + hash1(c * 5.3 + 3) * 420 + r * 0.06;
      const size = 70 + hash1(c * 2.9 + 4) * 150;
      const puffs = 4 + Math.floor(hash1(c * 1.3 + 5) * 5);
      for (let p = 0; p < puffs; p++) {
        const px = (p - (puffs - 1) / 2) * size * 0.55 + (hash2(c, p) - 0.5) * size * 0.3;
        const pr = size * (0.45 + hash2(p, c) * 0.4) * (1 - Math.abs(p - (puffs - 1) / 2) / puffs);
        const m = new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(a) * r + Math.sin(a) * px, y + pr * 0.18, Math.sin(a) * r - Math.cos(a) * px),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, hash2(c, p + 9) * 6, 0)),
          new THREE.Vector3(pr * 1.5, pr * 0.5, pr * 1.1)
        );
        const g = part(new THREE.IcosahedronGeometry(1, 1), 0xffffff, m);
        // Light tops, shaded bellies.
        const pos = g.attributes.position as THREE.BufferAttribute;
        const col = g.attributes.color as THREE.BufferAttribute;
        const tmp = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          const t = THREE.MathUtils.clamp((pos.getY(i) - (y - pr * 0.3)) / (pr * 0.75), 0, 1);
          tmp.copy(shade).lerp(lit, t);
          col.setXYZ(i, tmp.r, tmp.g, tmp.b);
        }
        parts.push(g);
      }
    }
    const mesh = new THREE.Mesh(merge(parts), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
    mesh.frustumCulled = false;
    mesh.renderOrder = -8;
    return mesh;
  }

  private buildPeaks(theme: ZoneTheme): THREE.Mesh {
    const segs = 150;
    const rows = 7;
    const pos: number[] = [];
    const col: number[] = [];
    const base = new THREE.Color(theme.peaks.color);
    const haze = new THREE.Color(theme.skyHorizon);
    const snow = theme.peaks.snow !== null ? new THREE.Color(theme.peaks.snow) : null;
    const H = theme.peaks.height;

    const vert = (ai: number, ri: number): [number, number, number] => {
      const a = (ai / segs) * Math.PI * 2;
      const t = ri / rows;
      const r = 1500 + t * 2100 + (ri > 0 && ri < rows ? (hash2(ai, ri) - 0.5) * 110 : 0);
      const env = Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5);
      let h = ridged(Math.cos(a) * 3.1 + 7, Math.sin(a) * 3.1 + t * 1.4, 1, 4);
      h = Math.pow(h, 1.5) * (0.55 + 0.9 * ridged(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 1, 2));
      if (theme.peaks.mesa) h = Math.min(h, 0.34 + 0.1 * Math.round(hash1(Math.round(a * 5)) * 2)) * 1.6;
      return [Math.cos(a) * r, -140 + env * h * H * (0.5 + t * 0.9), Math.sin(a) * r];
    };

    const c = new THREE.Color();
    const tri = (p1: [number, number, number], p2: [number, number, number], p3: [number, number, number], depth: number): void => {
      const y = (p1[1] + p2[1] + p3[1]) / 3;
      c.copy(base);
      if (snow && y > H * 0.52 + (hash2(p1[0], p1[2]) - 0.5) * H * 0.2) c.copy(snow);
      // Shade facets by orientation toward the sun for form, then sink them into the haze.
      const ux = p2[0] - p1[0];
      const uy = p2[1] - p1[1];
      const uz = p2[2] - p1[2];
      const vx = p3[0] - p1[0];
      const vy = p3[1] - p1[1];
      const vz = p3[2] - p1[2];
      const n = new THREE.Vector3(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize();
      if (n.y < 0) n.negate();
      const sun = new THREE.Vector3(...theme.sunDir).normalize();
      c.multiplyScalar(0.62 + 0.5 * Math.max(0, n.dot(sun)));
      c.lerp(haze, theme.peaks.haze + depth * 0.22);
      for (const p of [p1, p2, p3]) {
        pos.push(p[0], p[1], p[2]);
        col.push(c.r, c.g, c.b);
      }
    };
    for (let ri = 0; ri < rows; ri++) {
      for (let ai = 0; ai < segs; ai++) {
        const a = vert(ai, ri);
        const b = vert(ai + 1, ri);
        const d = vert(ai, ri + 1);
        const e = vert(ai + 1, ri + 1);
        tri(a, d, b, ri / rows);
        tri(b, d, e, ri / rows);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
    mesh.frustumCulled = false;
    mesh.renderOrder = -9;
    return mesh;
  }

  public update(cam: THREE.Vector3, time: number): void {
    this.dome.position.copy(cam);
    if (this.peaks) this.peaks.position.set(cam.x, this.baseY, cam.z);
    if (this.clouds) {
      this.clouds.position.set(cam.x, this.baseY, cam.z);
      this.clouds.rotation.y = time * 0.0035;
    }
  }
}
