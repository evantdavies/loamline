import * as THREE from 'three';
import { hash1, hash2, ridged } from '../world/noise';
import { detailTexture } from '../world/Look';
import { ZoneTheme } from '../world/Themes';

/** Shared by the dome and the clouds so both agree on what colour the sky is in any direction. */
const SKY_GRADIENT = `
  uniform vec3 top;
  uniform vec3 mid;
  uniform vec3 horizon;
  uniform vec3 warm;
  uniform vec2 sunAz;
  uniform float warmAmt;
  vec3 skyGradient(vec3 d) {
    float h = d.y;
    vec2 az = normalize(d.xz + vec2(1e-5));
    float toward = dot(az, sunAz) * 0.5 + 0.5;
    float t2 = toward * toward;
    float away = (1.0 - toward) * (1.0 - toward);
    // Low sun: a warm band toward the sun, a cooler dusky one opposite it.
    vec3 hz = mix(horizon, warm, warmAmt * t2);
    hz = mix(hz, mid, 0.3 * warmAmt * away);
    vec3 col = mix(hz, mid, smoothstep(-0.02, 0.24 + 0.1 * warmAmt * t2, h));
    col = mix(col, top, smoothstep(0.16, 0.8, h));
    return col;
  }
`;

const HAZE_RADIUS = 1450;

/**
 * Gradient sky dome with a sun or moon, drifting low-poly cumulus, three layered ranges of backdrop
 * peaks and a thin haze band that sinks their feet into the horizon.
 */
export class Sky {
  public group = new THREE.Group();
  private dome: THREE.Mesh;
  private uniforms = {
    top: { value: new THREE.Color() },
    mid: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    warm: { value: new THREE.Color() },
    sunAz: { value: new THREE.Vector2(1, 0) },
    warmAmt: { value: 0 },
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunColor: { value: new THREE.Color() },
    stars: { value: 0 },
    night: { value: 0 },
    time: { value: 0 },
    discEdge: { value: 0.99965 },
    // High cloud: thin streaks painted on the dome above the cumulus.
    uDetail: { value: detailTexture() },
    cirrus: { value: 0 },
    cirrusLit: { value: new THREE.Color() },
  };
  private cloudUniforms = {
    lit: { value: new THREE.Color() },
    shade: { value: new THREE.Color() },
    rim: { value: new THREE.Color() },
  };
  private clouds: THREE.Mesh | null = null;
  private peaks: THREE.Mesh | null = null;
  private haze: THREE.Mesh | null = null;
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
        ${SKY_GRADIENT}
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        uniform float stars;
        uniform float night;
        uniform float time;
        uniform float discEdge;
        uniform sampler2D uDetail;
        uniform float cirrus;
        uniform vec3 cirrusLit;
        varying vec3 vDir;
        float hash3(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        }
        // One possible star per cell of a grid wrapped round the sky.
        vec3 starLayer(vec3 d, float scale, float thresh) {
          vec3 q = d * scale;
          vec3 cell = floor(q);
          float pick = hash3(cell);
          float mag = hash3(cell + 3.3);
          vec3 centre = cell + 0.5 + (vec3(hash3(cell + 1.7), hash3(cell + 5.3), hash3(cell + 9.1)) - 0.5) * 0.5;
          float rad = 0.07 + 0.13 * mag * mag;
          float s = smoothstep(rad, rad * 0.25, length(q - centre)) * step(thresh, pick);
          float tw = 0.76 + 0.24 * sin(time * (1.4 + 4.0 * mag) + pick * 60.0);
          vec3 tint = mix(vec3(1.0, 0.8, 0.62), vec3(0.72, 0.84, 1.0), smoothstep(0.12, 0.55, hash3(cell + 7.7)));
          return tint * s * tw * (0.3 + 2.6 * mag * mag);
        }
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = skyGradient(d);
          float sd = max(dot(d, sunDir), 0.0);
          // Warm bloom around the sun bleeding into the horizon haze, plus a tight halo for the bloom pass.
          float glow = pow(sd, 6.0) * 0.16 + pow(sd, 48.0) * 0.4 + pow(sd, 700.0) * 0.7;
          col += sunColor * glow * mix(1.0, 0.45, night);
          if (cirrus > 0.0 && h > 0.01) {
            // A flat layer far overhead, seen in perspective: long wisps combed along the wind.
            vec2 cu = d.xz / (h + 0.14);
            float c1 = texture2D(uDetail, cu * vec2(0.045, 0.1) + time * vec2(0.0007, 0.0002)).g;
            float c2 = texture2D(uDetail, cu * vec2(0.16, 0.42) + time * vec2(0.0012, 0.0)).r;
            float c3 = texture2D(uDetail, cu * vec2(0.012, 0.02) + 0.3).g;
            float wisp = smoothstep(0.5, 0.82, c1 + (c2 - 0.5) * 0.26 + (c3 - 0.5) * 0.5) * smoothstep(0.01, 0.16, h) * (1.0 - 0.5 * smoothstep(0.35, 0.8, h)) * cirrus;
            vec3 cc = mix(cirrusLit + sunColor * pow(sd, 5.0) * 0.5, col * 1.25 + vec3(0.03, 0.04, 0.07), night);
            col = mix(col, cc, wisp * 0.52);
          }
          if (stars > 0.0) {
            float above = smoothstep(0.015, 0.2, h) * (1.0 - smoothstep(0.985, 0.9985, sd));
            // A soft band of denser stars tilted across the sky.
            float bd = dot(d, vec3(0.44, 0.36, -0.82));
            float band = exp(-bd * bd * 13.0);
            float patchy = 0.8 + 0.2 * sin(d.x * 9.0 + d.z * 7.0) * sin(d.y * 11.0 + d.x * 5.0);
            vec3 st = starLayer(d, 85.0, 0.9 - 0.07 * band) + starLayer(d, 170.0, 0.94 - 0.3 * band) * 0.55;
            col += (st + vec3(0.04, 0.052, 0.1) * band * patchy) * stars * above;
          }
          if (night > 0.5) {
            // Moon: limb shading and a few mare patches on a disc facing the viewer.
            vec3 tx = normalize(cross(vec3(0.0, 1.0, 0.0), sunDir));
            vec3 ty = cross(sunDir, tx);
            vec2 uv = vec2(dot(d, tx), dot(d, ty)) / sqrt(max(1.0 - discEdge * discEdge, 1e-6));
            float r = length(uv);
            if (r < 1.0 && sd > 0.0) {
              float mare = smoothstep(0.42, 0.24, length(uv - vec2(-0.28, 0.32)));
              mare += smoothstep(0.33, 0.18, length(uv - vec2(0.22, 0.4)));
              mare += smoothstep(0.3, 0.16, length(uv - vec2(0.4, -0.04)));
              mare += smoothstep(0.25, 0.13, length(uv - vec2(-0.1, -0.36)));
              mare += smoothstep(0.15, 0.07, length(uv - vec2(-0.52, -0.1)));
              mare = min(mare, 1.0);
              float limb = 0.6 + 0.4 * sqrt(1.0 - r * r);
              vec3 moon = sunColor * 1.9 * limb * (1.0 - 0.45 * mare);
              col = mix(col, moon, smoothstep(1.0, 0.96, r));
            }
          } else {
            col = mix(col, sunColor * 5.0, smoothstep(discEdge, discEdge + 0.00012, sd));
          }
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
    const u = this.uniforms;
    u.top.value.setHex(theme.skyTop);
    u.mid.value.setHex(theme.skyMid);
    u.horizon.value.setHex(theme.skyHorizon);
    u.sunDir.value.set(...theme.sunDir).normalize();
    u.sunColor.value.setHex(theme.sunDisc);
    u.stars.value = theme.night ? theme.night.stars : 0;
    u.cirrus.value = THREE.MathUtils.clamp(theme.cloudCount / 14, 0.35, 1);
    u.cirrusLit.value.setHex(theme.cloudColor).lerp(new THREE.Color(theme.sunColor), 0.25);
    u.night.value = theme.night ? 1 : 0;
    // The moon is drawn about twice the size of the sun.
    u.discEdge.value = theme.night ? 0.9989 : 0.99965;
    // The lower the sun, the stronger the warm band toward it.
    const sun = u.sunDir.value;
    u.warmAmt.value = theme.night ? 0 : THREE.MathUtils.clamp((0.5 - sun.y) / 0.3, 0, 1);
    u.sunAz.value.set(sun.x, sun.z);
    if (u.sunAz.value.lengthSq() < 1e-6) u.sunAz.value.set(1, 0);
    u.sunAz.value.normalize();
    const hsl = { h: 0, s: 0, l: 0 };
    u.warm.value.setHex(theme.skyHorizon).lerp(new THREE.Color(theme.sunColor), 0.35).getHSL(hsl);
    u.warm.value.setHSL(hsl.h, Math.min(1, hsl.s * 1.2 + 0.05), Math.min(0.8, hsl.l * 1.04));

    this.cloudUniforms.lit.value.setHex(theme.cloudColor);
    this.cloudUniforms.shade.value.setHex(theme.cloudShade);
    this.cloudUniforms.rim.value.setHex(theme.night ? theme.sunDisc : theme.sunColor);

    for (const m of [this.clouds, this.peaks, this.haze]) {
      if (!m) continue;
      this.group.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.clouds = this.buildClouds(theme);
    this.peaks = this.buildPeaks(theme);
    this.haze = this.buildHaze(theme);
    this.group.add(this.clouds, this.peaks, this.haze);
  }

  /** CPU copy of the shader's horizon colour for the direction (x, z), which need not be normalised. */
  private horizonAt(x: number, z: number, out: THREE.Color): THREE.Color {
    const u = this.uniforms;
    const len = Math.hypot(x, z) || 1;
    const toward = ((x * u.sunAz.value.x + z * u.sunAz.value.y) / len) * 0.5 + 0.5;
    const away = (1 - toward) * (1 - toward);
    return out
      .copy(u.horizon.value)
      .lerp(u.warm.value, u.warmAmt.value * toward * toward)
      .lerp(u.mid.value, 0.3 * u.warmAmt.value * away);
  }

  private buildClouds(theme: ZoneTheme): THREE.Mesh {
    const pos: number[] = [];
    const nrm: number[] = [];
    const hgt: number[] = [];
    const ico = new THREE.IcosahedronGeometry(1, 1);
    const src = ico.attributes.position as THREE.BufferAttribute;
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const n = new THREE.Vector3();
    const mid = new THREE.Vector3();
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const eul = new THREE.Euler();

    /** One faceted puff, cut flat at `floor`, with facet normals and a 0..1 height within its cloud. */
    const puff = (centre: THREE.Vector3, scale: THREE.Vector3, yaw: number, tilt: number, floor: number, tall: number): void => {
      m.compose(centre, q.setFromEuler(eul.set(tilt, yaw, tilt * 0.6)), scale);
      for (let i = 0; i < src.count; i += 3) {
        for (let k = 0; k < 3; k++) {
          v[k].fromBufferAttribute(src, i + k).applyMatrix4(m);
          if (v[k].y < floor) v[k].y = floor;
        }
        n.crossVectors(e1.subVectors(v[1], v[0]), e2.subVectors(v[2], v[0]));
        mid.copy(v[0]).add(v[1]).add(v[2]).multiplyScalar(1 / 3);
        if (n.lengthSq() < 1e-6) n.set(0, -1, 0);
        else {
          n.normalize();
          if (n.dot(e1.subVectors(mid, centre)) < 0) n.negate();
        }
        const fh = THREE.MathUtils.clamp((mid.y - floor) / tall, 0, 1);
        for (let k = 0; k < 3; k++) {
          pos.push(v[k].x, v[k].y, v[k].z);
          nrm.push(n.x, n.y, n.z);
          hgt.push(fh);
        }
      }
    };

    const c3 = new THREE.Vector3();
    const s3 = new THREE.Vector3();
    for (let c = 0; c < theme.cloudCount; c++) {
      const a = hash1(c * 3.1 + 1) * Math.PI * 2;
      // Biased outward, so the sky is busiest low down and thins out overhead.
      const r = 750 + Math.pow(hash1(c * 7.7 + 2), 0.7) * 2500;
      const floor = 350 + hash1(c * 5.3 + 3) * 260 + r * 0.05;
      const size = (75 + hash1(c * 2.9 + 4) * 135) * (0.75 + r / 2600);
      const tx = Math.sin(a);
      const tz = -Math.cos(a);
      const base = 3 + Math.floor(hash1(c * 1.3 + 5) * 2.99);
      const tops = 1 + Math.floor(hash1(c * 4.1 + 6) * 1.99);
      const tall = size * 1.15;
      for (let p = 0; p < base; p++) {
        const off = (p - (base - 1) / 2) / base;
        const px = off * size * 2.1 + (hash2(c, p) - 0.5) * size * 0.3;
        const pr = size * (0.5 + hash2(p, c) * 0.3) * (1 - Math.abs(off) * 0.9);
        const pd = (hash2(c + 3, p) - 0.5) * size * 0.4;
        c3.set(Math.cos(a) * (r + pd) + tx * px, floor + pr * 0.22, Math.sin(a) * (r + pd) + tz * px);
        puff(c3, s3.set(pr * 1.5, pr * 0.8, pr * 1.15), Math.PI / 2 - a + (hash2(c, p + 9) - 0.5), (hash2(p + 5, c) - 0.5) * 0.5, floor, tall);
      }
      for (let p = 0; p < tops; p++) {
        const px = (hash2(c + 11, p) - 0.5) * size * 0.9;
        const pr = size * (0.36 + hash2(p + 2, c + 7) * 0.2);
        c3.set(Math.cos(a) * r + tx * px, floor + size * (0.5 + 0.2 * p), Math.sin(a) * r + tz * px);
        puff(c3, s3.set(pr * 1.25, pr * 0.95, pr * 1.05), -a + hash2(c + 5, p) * 3, (hash2(p, c + 13) - 0.5) * 0.6, floor, tall);
      }
    }
    // High, thin streaks.
    const streaks = Math.ceil(theme.cloudCount * 0.35);
    for (let c = 0; c < streaks; c++) {
      const a = hash1(c * 6.3 + 21) * Math.PI * 2;
      const r = 1300 + hash1(c * 2.7 + 22) * 1900;
      const y = 760 + hash1(c * 9.1 + 23) * 220 + r * 0.07;
      const len = 420 + hash1(c * 3.7 + 24) * 420;
      for (let p = 0; p < 2; p++) {
        const px = (p - 0.5) * len * 0.9;
        c3.set(Math.cos(a) * r + Math.sin(a) * px, y + p * 9, Math.sin(a) * r - Math.cos(a) * px + p * len * 0.12);
        puff(c3, s3.set(len * (0.8 - p * 0.25), 6 + p * 3, len * (0.07 - p * 0.02)), Math.PI / 2 - a + 0.1, 0, y - 5, 16);
      }
    }
    ico.dispose();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('faceN', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('faceH', new THREE.Float32BufferAttribute(hgt, 1));
    const u = this.uniforms;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        top: u.top,
        mid: u.mid,
        horizon: u.horizon,
        warm: u.warm,
        sunAz: u.sunAz,
        warmAmt: u.warmAmt,
        sunDir: u.sunDir,
        night: u.night,
        ...this.cloudUniforms,
      },
      vertexShader: `
        ${SKY_GRADIENT}
        attribute vec3 faceN;
        attribute float faceH;
        uniform vec3 sunDir;
        uniform vec3 lit;
        uniform vec3 shade;
        uniform vec3 rim;
        uniform float night;
        varying vec3 vCol;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec3 n = normalize(mat3(modelMatrix) * faceN);
          vec3 d = normalize(wp.xyz - cameraPosition);
          float sdc = max(dot(d, sunDir), 0.0);
          vec3 sky = skyGradient(d) + rim * (pow(sdc, 6.0) * 0.16 + pow(sdc, 48.0) * 0.4) * mix(1.0, 0.45, night);
          float ndl = dot(n, sunDir);
          float light = clamp(0.5 + 0.5 * ndl, 0.0, 1.0);
          // Lit toward the sun and upward; flat bellies stay in shade.
          float t = clamp(0.3 * faceH + 0.7 * light, 0.0, 1.0) * (0.45 + 0.55 * smoothstep(-0.85, -0.1, n.y));
          vec3 c = mix(shade, lit, t);
          c += rim * (pow(max(ndl, 0.0), 3.0) * 0.3 + pow(sdc, 10.0) * 0.22);
          // Distant clouds sink into the horizon haze.
          c = mix(c, sky, (1.0 - smoothstep(0.03, 0.27, d.y)) * 0.72);
          // At night: the sky itself plus a little moonlight, so a cloud is never a dark hole.
          vec3 nc = sky * 1.04 + rim * (0.01 + 0.06 * pow(max(ndl, 0.0), 2.0) + 0.025 * faceH * light);
          vCol = mix(c, nc, night);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vCol;
        void main() {
          gl_FragColor = vec4(vCol, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -8;
    return mesh;
  }

  /** Three ranges, each a faceted curtain: near ones lower, darker and sharper, far ones tall and pale. */
  private buildPeaks(theme: ZoneTheme): THREE.Mesh {
    const pos: number[] = [];
    const col: number[] = [];
    const base = new THREE.Color(theme.peaks.color);
    const snow = theme.peaks.snow !== null ? new THREE.Color(theme.peaks.snow) : null;
    const H = theme.peaks.height;
    const mesa = theme.peaks.mesa;
    const sun = new THREE.Vector3(...theme.sunDir).normalize();
    const FOOT = -170;
    const rows = mesa ? [0, 0.3, 0.9, 1] : [0, 0.4, 0.74, 1];
    const lean = mesa ? [1, 0.4, 0.07, 0] : [1, 0.6, 0.26, 0];
    const ranges = [
      { r: 1520, segs: 132, skip: 1, hs: 0.5, freq: 4.3, seed: 3.1, dark: 0.7, haze: theme.peaks.haze * 0.32 },
      { r: 2350, segs: 132, skip: 0, hs: 0.95, freq: 3.1, seed: 11.7, dark: 0.86, haze: theme.peaks.haze * 0.68 + 0.03 },
      { r: 3350, segs: 120, skip: 0, hs: 1.5, freq: 2.2, seed: 23.3, dark: 1, haze: theme.peaks.haze * 0.95 + 0.06 },
    ];
    type P = [number, number, number];
    const n = new THREE.Vector3();
    const c = new THREE.Color();
    const hz = new THREE.Color();
    const cv = new THREE.Color();

    for (const rg of ranges) {
      const top = H * rg.hs;
      const crest = (ai: number): number => {
        const i = ((ai % rg.segs) + rg.segs) % rg.segs;
        const a = (i / rg.segs) * Math.PI * 2;
        const cx = Math.cos(a);
        const sz = Math.sin(a);
        if (mesa) {
          // Flat-topped buttes at a few stepped heights, with open desert between them.
          const raw = ridged(cx * rg.freq * 0.8 + rg.seed, sz * rg.freq * 0.8 + rg.seed * 0.37, 1, 2);
          const level = 0.5 + 0.2 * Math.round(hash1(Math.floor(a * rg.freq * 1.3) + rg.seed) * 2);
          const plateau = THREE.MathUtils.smoothstep(raw, 0.42, 0.5);
          return (0.07 + 0.04 * hash2(i, rg.seed) + plateau * level) * top;
        }
        let h = ridged(cx * rg.freq + rg.seed, sz * rg.freq + rg.seed * 0.37, 1, 4);
        h = Math.pow(h, 1.6) * (0.5 + 0.95 * ridged(cx * 1.3 + rg.seed, sz * 1.3, 1, 2));
        return (0.1 + h * (0.82 + 0.36 * hash2(i, rg.seed))) * top;
      };
      const vert = (ai: number, ri: number): P => {
        const i = ((ai % rg.segs) + rg.segs) % rg.segs;
        const inner = ri > 0 && ri < rows.length - 1;
        const cr = crest(i);
        const a = ((i + (inner ? (hash2(i + 7, ri + rg.seed) - 0.5) * 0.6 : 0)) / rg.segs) * Math.PI * 2;
        const width = cr * 0.9 + 70;
        const r = rg.r - lean[ri] * width + (inner ? (hash2(i, ri + rg.seed) - 0.5) * width * 0.3 : 0);
        const y = FOOT + (cr - FOOT) * rows[ri] + (inner && !mesa ? (hash2(ri + rg.seed, i) - 0.5) * cr * 0.16 : 0);
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      };
      const snowLine = H * (0.34 + 0.26 * rg.hs);
      const tri = (p1: P, p2: P, p3: P): void => {
        const mx = (p1[0] + p2[0] + p3[0]) / 3;
        const my = (p1[1] + p2[1] + p3[1]) / 3;
        const mz = (p1[2] + p2[2] + p3[2]) / 3;
        c.copy(base).multiplyScalar(rg.dark);
        const snowy = snow !== null && my > snowLine + (hash2(p1[0], p1[2]) - 0.5) * H * 0.16;
        if (snowy && snow) c.copy(snow);
        // Facets face the viewer in the middle; shade them by the sun for form.
        const ux = p2[0] - p1[0];
        const uy = p2[1] - p1[1];
        const uz = p2[2] - p1[2];
        const vx = p3[0] - p1[0];
        const vy = p3[1] - p1[1];
        const vz = p3[2] - p1[2];
        n.set(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize();
        if (n.x * mx + n.z * mz > 0) n.negate();
        c.multiplyScalar((snowy ? 0.66 : 0.6) + 0.56 * Math.max(0, n.dot(sun)));
        for (const p of [p1, p2, p3]) {
          // Feet dissolve into the horizon colour for that bearing; crests stay crisp.
          const yn = THREE.MathUtils.clamp((p[1] - FOOT) / (top - FOOT), 0, 1);
          const k = THREE.MathUtils.clamp(rg.haze + (1 - yn) * (1 - yn) * 0.4, 0, 0.94);
          cv.copy(c).lerp(this.horizonAt(p[0], p[2], hz), k);
          pos.push(p[0], p[1], p[2]);
          col.push(cv.r, cv.g, cv.b);
        }
      };
      for (let ri = rg.skip; ri < rows.length - 1; ri++) {
        for (let ai = 0; ai < rg.segs; ai++) {
          const a = vert(ai, ri);
          const b = vert(ai + 1, ri);
          const d = vert(ai, ri + 1);
          const e = vert(ai + 1, ri + 1);
          // Alternate the diagonal so the facets do not all lean one way.
          if ((ai + ri) % 2 === 0) {
            tri(a, d, b);
            tri(b, d, e);
          } else {
            tri(a, d, e);
            tri(a, e, b);
          }
        }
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

  /** A translucent band at eye level, in front of the peaks, coloured like the horizon behind it. */
  private buildHaze(theme: ZoneTheme): THREE.Mesh {
    const segs = 48;
    const ys = [-320, 0, 45, 135];
    const strength = THREE.MathUtils.clamp(0.34 + theme.peaks.haze * 0.5, 0, 0.9);
    const alpha = [strength, strength * 0.8, strength * 0.3, 0];
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    const put = (ai: number, ri: number): void => {
      const a = (ai / segs) * Math.PI * 2;
      const x = Math.cos(a) * HAZE_RADIUS;
      const z = Math.sin(a) * HAZE_RADIUS;
      this.horizonAt(x, z, c);
      pos.push(x, ys[ri], z);
      col.push(c.r, c.g, c.b, alpha[ri]);
    };
    for (let ri = 0; ri < ys.length - 1; ri++) {
      for (let ai = 0; ai < segs; ai++) {
        put(ai, ri);
        put(ai, ri + 1);
        put(ai + 1, ri);
        put(ai + 1, ri);
        put(ai, ri + 1);
        put(ai + 1, ri + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true })
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = -8.5;
    return mesh;
  }

  public update(cam: THREE.Vector3, time: number): void {
    this.uniforms.time.value = time;
    this.dome.position.copy(cam);
    // Far ranges barely shift with the rider's altitude, so they mostly follow the eye.
    if (this.peaks) this.peaks.position.set(cam.x, this.baseY + (cam.y - this.baseY) * 0.7, cam.z);
    if (this.haze) this.haze.position.copy(cam);
    if (this.clouds) {
      this.clouds.position.set(cam.x, this.baseY, cam.z);
      this.clouds.rotation.y = time * 0.0035;
    }
  }
}
