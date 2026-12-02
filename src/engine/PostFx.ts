import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uVignette: { value: 0.3 },
    uSpeed: { value: 0 },
    uSaturation: { value: 1.12 },
    uContrast: { value: 1.05 },
    uFlash: { value: 0 },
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
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSaturation);
      col = (col - 0.18) * uContrast + 0.18;
      col *= 1.0 - uVignette * smoothstep(0.1, 0.62, r2);
      col = mix(col, vec3(1.0, 0.35, 0.25) * l * 1.6, uFlash * smoothstep(0.02, 0.5, r2));
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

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
    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(w, h);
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
