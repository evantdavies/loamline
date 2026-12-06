import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { ThemeLook } from '../world/Themes';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uVignette: { value: 0.3 },
    uSpeed: { value: 0 },
    uSaturation: { value: 1.12 },
    uContrast: { value: 1.05 },
    uFlash: { value: 0 },
    uTint: { value: new THREE.Vector3(1, 1, 1) },
    uLift: { value: 0 },
    // The theme's own grade (photo mode's settings above stack on top of it).
    uShadowTint: { value: new THREE.Vector3(1, 1, 1) },
    uHighTint: { value: new THREE.Vector3(1, 1, 1) },
    uLook: { value: new THREE.Vector2(1, 1) },
    // Sun position on screen (uv) and the strength of its light shafts.
    uSun: { value: new THREE.Vector3(0.5, 0.5, 0) },
    uAspect: { value: 1 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uSpeed;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uFlash;
    uniform vec3 uTint;
    uniform float uLift;
    uniform vec3 uShadowTint;
    uniform vec3 uHighTint;
    uniform vec2 uLook;
    uniform vec3 uSun;
    uniform float uAspect;
    varying vec2 vUv;
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      // Speed: radial smear that only touches the edges of the frame, so the trail stays sharp.
      vec3 col = texture2D(tDiffuse, vUv).rgb;
      float blur = uSpeed * smoothstep(0.14, 0.5, r2);
      if (blur > 0.001) {
        vec3 acc = col;
        for (int i = 1; i <= 5; i++) {
          acc += texture2D(tDiffuse, vUv - c * blur * 0.014 * float(i)).rgb;
        }
        col = acc / 6.0;
      }
      if (uSun.z > 0.002) {
        // Light shafts: smear the brightest sky toward the viewer, away from the sun. Whatever
        // stands in front of it (trunks, crowns, a ridge) cuts the shafts.
        vec2 toSun = uSun.xy - vUv;
        vec2 stepUv = toSun / 12.0 * 0.8;
        vec2 p = vUv;
        float decay = 1.0;
        vec3 shaft = vec3(0.0);
        for (int i = 0; i < 12; i++) {
          p += stepUv;
          vec3 sc = texture2D(tDiffuse, p).rgb;
          shaft += sc * smoothstep(1.5, 3.2, dot(sc, vec3(0.2126, 0.7152, 0.0722))) * decay;
          decay *= 0.9;
        }
        float reach = 1.0 - smoothstep(0.0, 0.85, length(toSun * vec2(uAspect, 1.0)));
        col += shaft * (uSun.z * reach * reach / 12.0);
      }
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col *= mix(uShadowTint, uHighTint, smoothstep(0.02, 0.55, l));
      col = mix(vec3(l), col, uSaturation * uLook.x);
      col = (col - 0.18) * (uContrast * uLook.y) + 0.18;
      col *= uTint;
      col = col * (1.0 - uLift) + uLift * 0.22;
      col *= 1.0 - uVignette * smoothstep(0.1, 0.62, r2);
      col = mix(col, vec3(1.0, 0.35, 0.25) * l * 1.6, uFlash * smoothstep(0.02, 0.5, r2));
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

/** The grade settings photo mode reads, changes and restores. */
export interface PostState {
  enabled: boolean;
  vignette: number;
  saturation: number;
  contrast: number;
  /** Multiplies the graded colour (warm / cool looks). */
  tint: [number, number, number];
  /** Raises the blacks (faded look). 0 = off. */
  lift: number;
  speed: number;
  flash: number;
}

/** Bloom + colour grade + edge speed-blur. Falls back to plain rendering when disabled. */
export class PostFx {
  private composer: EffectComposer;
  private grade: ShaderPass;
  private bloom: UnrealBloomPass;
  public enabled = true;

  constructor(
    private renderer: THREE.WebGLRenderer,
    private scene: THREE.Scene,
    private camera: THREE.Camera
  ) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    this.composer = new EffectComposer(renderer, target);
    this.composer.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.22, 0.7, 0.92);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());
  }

  public setSize(w: number, h: number, pixelRatio: number): void {
    this.size = { w, h, pixelRatio };
    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(w, h);
    this.grade.uniforms.uAspect.value = w / Math.max(1, h);
  }

  private size = { w: 1, h: 1, pixelRatio: 1 };

  /** Everything photo mode may change, so it can put the pass back exactly. */
  public getState(): PostState {
    const u = this.grade.uniforms;
    const t = u.uTint.value as THREE.Vector3;
    return {
      enabled: this.enabled,
      vignette: u.uVignette.value,
      saturation: u.uSaturation.value,
      contrast: u.uContrast.value,
      tint: [t.x, t.y, t.z],
      lift: u.uLift.value,
      speed: u.uSpeed.value,
      flash: u.uFlash.value,
    };
  }

  public setState(s: Partial<PostState>): void {
    const u = this.grade.uniforms;
    const fin = (v: number | undefined, lo: number, hi: number): number | undefined =>
      typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : undefined;
    if (typeof s.enabled === 'boolean') this.enabled = s.enabled;
    const vig = fin(s.vignette, 0, 1.5);
    if (vig !== undefined) u.uVignette.value = vig;
    const sat = fin(s.saturation, 0, 2);
    if (sat !== undefined) u.uSaturation.value = sat;
    const con = fin(s.contrast, 0.3, 2);
    if (con !== undefined) u.uContrast.value = con;
    const lift = fin(s.lift, 0, 0.6);
    if (lift !== undefined) u.uLift.value = lift;
    const spd = fin(s.speed, 0, 4);
    if (spd !== undefined) u.uSpeed.value = spd;
    const fl = fin(s.flash, 0, 1);
    if (fl !== undefined) u.uFlash.value = fl;
    if (s.tint && s.tint.length === 3) {
      const [r, g, b] = s.tint.map((v) => fin(v, 0, 2) ?? 1);
      (u.uTint.value as THREE.Vector3).set(r, g, b);
    }
  }

  /**
   * Render one frame through the same passes into an 8-bit RGBA buffer of the given size (photo
   * capture). The composer is resized for the shot and put back afterwards; the screen is not
   * touched. Rows come back bottom-up, as WebGL reads them. The caller keeps the camera's aspect
   * equal to w / h.
   */
  public renderToPixels(w: number, h: number): Uint8Array {
    const prevTarget = this.renderer.getRenderTarget();
    const out = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthBuffer: true });
    const pixels = new Uint8Array(w * h * 4);
    try {
      // Always through the composer: a plain render into a target skips tone mapping and the
      // sRGB encode, so it would not match the screen. Photo mode keeps the pass enabled.
      this.composer.setPixelRatio(1);
      this.composer.setSize(w, h);
      this.grade.uniforms.uAspect.value = w / Math.max(1, h);
      this.composer.renderToScreen = false;
      this.composer.render();
      // The last pass (OutputPass) swapped, so the graded, tone-mapped frame is in readBuffer.
      const copy = this.copyQuad();
      copy.material.uniforms.tDiffuse.value = this.composer.readBuffer.texture;
      this.renderer.setRenderTarget(out);
      copy.quad.render(this.renderer);
      this.renderer.readRenderTargetPixels(out, 0, 0, w, h, pixels);
    } finally {
      this.composer.renderToScreen = true;
      this.renderer.setRenderTarget(prevTarget);
      this.setSize(this.size.w, this.size.h, this.size.pixelRatio);
      out.dispose();
      if (this.copy) {
        this.copy.material.dispose();
        this.copy.quad.dispose();
        this.copy = null;
      }
    }
    return pixels;
  }

  private copy: { quad: FullScreenQuad; material: THREE.ShaderMaterial } | null = null;
  private copyQuad(): { quad: FullScreenQuad; material: THREE.ShaderMaterial } {
    if (!this.copy) {
      const material = new THREE.ShaderMaterial({
        uniforms: { tDiffuse: { value: null } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main() { gl_FragColor = texture2D(tDiffuse, vUv); }',
        depthTest: false,
        depthWrite: false,
      });
      this.copy = { quad: new FullScreenQuad(material), material };
    }
    return this.copy;
  }

  /** The theme's colour grade (see `ThemeLook`); anything missing is neutral. */
  public setLook(look: ThemeLook | undefined): void {
    const u = this.grade.uniforms;
    (u.uShadowTint.value as THREE.Vector3).set(...(look?.shadowTint ?? [1, 1, 1]));
    (u.uHighTint.value as THREE.Vector3).set(...(look?.highTint ?? [1, 1, 1]));
    (u.uLook.value as THREE.Vector2).set(look?.saturation ?? 1, look?.contrast ?? 1);
  }

  /** Where the sun is on screen (uv) and how strong its shafts are this frame (0 = none). */
  public setSun(x: number, y: number, strength: number): void {
    (this.grade.uniforms.uSun.value as THREE.Vector3).set(x, y, strength);
  }

  public setBloom(on: boolean): void {
    this.bloom.enabled = on;
  }

  public setSpeed(amount: number): void {
    this.grade.uniforms.uSpeed.value = amount;
  }

  public setFlash(amount: number): void {
    this.grade.uniforms.uFlash.value = amount;
  }

  public render(): void {
    if (this.enabled) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }
}
