import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aberrationShader, haloFragment, haloVertex, shellFragment, shellVertex } from './shaders';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface Params {
  /** How fast the noise field evolves. */
  speed: number;
  amp: number;
  freq: number;
  twist: number;
  ripple: number;
  scale: number;
  breath: number;
  intensity: number;
  fresnel: number;
  core: number;
  halo: number;
  hueSpeed: number;
  spin: number;
  aberration: number;
  bloom: number;
}

const STATES: Record<OrbState, Params> = {
  // slow, hypnotic breathing
  idle: { speed: 0.3, amp: 0.085, freq: 1.15, twist: 0, ripple: 0, scale: 1, breath: 0.035, intensity: 0.95, fresnel: 2.4, core: 1, halo: 0.3, hueSpeed: 0.018, spin: 0.06, aberration: 0.006, bloom: 0.55 },
  // tighter, brighter rim, leaning in to every keystroke
  listening: { speed: 0.42, amp: 0.055, freq: 1.4, twist: 0, ripple: 0, scale: 0.9, breath: 0.012, intensity: 1.1, fresnel: 3.4, core: 0.8, halo: 0.4, hueSpeed: 0.03, spin: 0.1, aberration: 0.008, bloom: 0.62 },
  // high-frequency churn, swirling, split channels
  thinking: { speed: 1.9, amp: 0.13, freq: 2.2, twist: 1.7, ripple: 0, scale: 0.95, breath: 0.01, intensity: 1.2, fresnel: 2, core: 1.1, halo: 0.5, hueSpeed: 0.14, spin: 1.1, aberration: 0.04, bloom: 0.75 },
  // a steady base; the rhythm comes from pulse() on every streamed word
  speaking: { speed: 0.75, amp: 0.095, freq: 1.3, twist: 0.2, ripple: 0.012, scale: 1, breath: 0.02, intensity: 1.1, fresnel: 2.4, core: 1, halo: 0.45, hueSpeed: 0.05, spin: 0.25, aberration: 0.01, bloom: 0.65 },
};

/** sRGB hex, converted to linear by THREE.Color. */
const PALETTE = ['#4a3aff', '#2fd2ff', '#9259ff', '#e046ff'];

const FOV = 35;
const CAMERA_Z = 10;
/** Shell radius as a share of the slot's half-size, leaving room for the halo. */
const RADIUS_IN_SLOT = 0.6;

export interface OrbOptions {
  reducedMotion: boolean;
  lowPower: boolean;
}

export class OrbEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private readonly aberration: ShaderPass;
  private readonly group = new THREE.Group();
  private readonly shell: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly aura: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly halo: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;

  private state: OrbState = 'idle';
  private readonly current: Params = { ...STATES.idle };
  private phase = Math.random() * 100;
  private hue = 0.05;
  private time = 0;
  private readonly start = performance.now();
  private kick = 0;
  private energy = 0;
  private readonly leanDir = new THREE.Vector3(0, -1, 0);
  private readonly pointer = new THREE.Vector2();
  private slot: HTMLElement | null = null;
  private readonly place = { x: 0, y: 0, r: 0, ready: false };
  private frame = 0;
  private last = performance.now();

  constructor(
    container: HTMLElement,
    private readonly options: OrbOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.renderer.domElement.className = 'orb-canvas';
    container.appendChild(this.renderer.domElement);

    this.camera.position.z = CAMERA_Z;
    // a scene background goes through colour management once; a clear colour would be encoded twice by OutputPass
    this.scene.background = new THREE.Color('#050508');

    const palette = PALETTE.map((hex) => new THREE.Color(hex));
    const geometry = this.sphere(options.lowPower ? 28 : 44);

    this.shell = new THREE.Mesh(geometry, this.shellMaterial(palette));
    this.aura = new THREE.Mesh(geometry, this.shellMaterial(palette));
    this.aura.scale.setScalar(1.14);

    this.halo = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 6),
      new THREE.ShaderMaterial({
        vertexShader: haloVertex,
        fragmentShader: haloFragment,
        uniforms: {
          uPalette: { value: palette },
          uPhase: { value: 0 },
          uHue: { value: 0 },
          uStrength: { value: 0 },
          uHeart: { value: 0 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.halo.renderOrder = -1;

    this.group.add(this.halo, this.aura, this.shell);
    this.scene.add(this.group);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0, 0.28);
    // keep the glow near the orb: the widest mips would wash the whole void grey once encoded to sRGB
    this.bloom.compositeMaterial.uniforms.bloomFactors.value = [1, 0.55, 0.22, 0.05, 0];
    this.bloom.enabled = !options.lowPower;
    this.composer.addPass(this.bloom);
    this.aberration = new ShaderPass(aberrationShader);
    this.aberration.uniforms.uCenter.value = new THREE.Vector2(0.5, 0.5);
    this.composer.addPass(this.aberration);
    this.composer.addPass(new OutputPass());

    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    this.frame = requestAnimationFrame(this.tick);
  }

  /** Icosphere with shared vertices, so each vertex is displaced once per frame, not six times. */
  private sphere(detail: number) {
    const ico = new THREE.IcosahedronGeometry(1, detail);
    ico.deleteAttribute('normal');
    ico.deleteAttribute('uv');
    const merged = mergeVertices(ico);
    ico.dispose();
    return merged;
  }

  private shellMaterial(palette: THREE.Color[]) {
    return new THREE.ShaderMaterial({
      vertexShader: shellVertex,
      fragmentShader: shellFragment,
      uniforms: {
        uPalette: { value: palette },
        uPhase: { value: 0 },
        uAmp: { value: 0 },
        uFreq: { value: 1 },
        uTwist: { value: 0 },
        uRipple: { value: 0 },
        uLean: { value: new THREE.Vector3() },
        uHue: { value: 0 },
        uIntensity: { value: 0 },
        uFresnel: { value: 2.4 },
        uEnergy: { value: 0 },
        uCore: { value: 1 },
      },
      side: THREE.DoubleSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
    });
  }

  setState(state: OrbState) {
    this.state = state;
  }

  /** The DOM element whose box the orb should fill. Read every frame, so CSS transitions carry the orb. */
  setSlot(slot: HTMLElement | null) {
    this.slot = slot;
  }

  /** A keystroke: a small swell toward the input, from a slightly different angle each time. */
  keystroke() {
    if (this.options.reducedMotion) return;
    this.kick = Math.min(this.kick + 0.55, 1.3);
    this.leanDir.set((Math.random() - 0.5) * 0.9, -1, 0.35 + Math.random() * 0.3).normalize();
  }

  /** A word was spoken. */
  pulse(strength = 1) {
    this.energy = Math.min(this.energy + 0.3 * strength, 1);
  }

  private onPointer = (event: PointerEvent) => {
    this.pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
  };

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.options.lowPower ? 1.5 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.time += dt;

    const motion = this.options.reducedMotion ? 0.2 : 1;
    const target = STATES[this.state];
    const ease = 1 - Math.exp(-dt * (this.state === 'thinking' ? 4.5 : 3));
    for (const key of Object.keys(target) as (keyof Params)[]) {
      this.current[key] += (target[key] - this.current[key]) * ease;
    }
    const c = this.current;

    this.phase += c.speed * dt * motion;
    this.hue += c.hueSpeed * dt * motion;
    this.kick *= Math.exp(-dt * 6);
    this.energy *= Math.exp(-dt * 5);
    const birth = Math.min(1, (now - this.start) / 2200);
    const born = 1 - Math.pow(1 - birth, 3);

    this.follow(dt);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const unitsPerPx = (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z) / h;
    const breathe = 1 + c.breath * Math.sin(this.time * 1.1) * motion;
    const swell = 1 + this.kick * 0.045 + this.energy * 0.05;
    this.group.position.set((this.place.x - w / 2) * unitsPerPx, -(this.place.y - h / 2) * unitsPerPx - this.kick * 0.03, 0);
    this.group.scale.setScalar(this.place.r * RADIUS_IN_SLOT * unitsPerPx * c.scale * breathe * swell * (0.55 + 0.45 * born));

    // follow the pointer a little, like it's paying attention
    const tilt = this.options.reducedMotion ? 0 : 1;
    const look = 1 - Math.exp(-dt * 2);
    this.group.rotation.x += (this.pointer.y * 0.22 * tilt - this.group.rotation.x) * look;
    this.group.rotation.y += (this.pointer.x * 0.3 * tilt - this.group.rotation.y) * look;
    this.shell.rotation.y += c.spin * dt * motion;
    this.shell.rotation.z += c.spin * 0.3 * dt * motion;
    this.aura.rotation.y -= c.spin * 0.6 * dt * motion;
    this.aura.rotation.x += c.spin * 0.2 * dt * motion;

    const twist = c.twist * Math.sin(this.phase * 0.35) * motion;
    const lean = this.kick * 0.09;
    this.updateShell(this.shell, c, this.phase, twist, lean, born, 1);
    this.updateShell(this.aura, c, this.phase + 7.3, -twist * 0.6, lean * 0.6, born, 0.25);

    const hu = this.halo.material.uniforms;
    hu.uPhase.value = this.phase;
    hu.uHue.value = this.hue;
    hu.uStrength.value = c.halo * born * (1 + this.energy * 0.25);
    hu.uHeart.value = (0.1 + this.energy * 0.35 + this.kick * 0.15) * born;

    const jitter = this.state === 'thinking' && !this.options.reducedMotion ? 1 + 0.4 * Math.sin(this.time * 17) : 1;
    this.aberration.uniforms.uAmount.value = c.aberration * jitter * motion;
    (this.aberration.uniforms.uCenter.value as THREE.Vector2).set(this.place.x / w, 1 - this.place.y / h);
    this.bloom.strength = c.bloom * (1 + this.energy * 0.2);

    this.composer.render(dt);
  };

  private updateShell(
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>,
    c: Params,
    phase: number,
    twist: number,
    lean: number,
    born: number,
    gain: number,
  ) {
    const u = mesh.material.uniforms;
    const aura = gain < 1;
    u.uPhase.value = phase;
    u.uAmp.value = (c.amp + this.energy * 0.05 + this.kick * 0.02) * (aura ? 1.6 : 1);
    u.uFreq.value = c.freq * (aura ? 0.8 : 1);
    u.uTwist.value = twist;
    u.uRipple.value = c.ripple * (1 + this.energy * 2);
    u.uHue.value = this.hue + (aura ? 0.18 : 0);
    u.uIntensity.value = c.intensity * gain * born;
    u.uFresnel.value = c.fresnel + (aura ? 1.2 : 0);
    u.uEnergy.value = this.energy;
    u.uCore.value = aura ? 0.25 : c.core;
    // lean is given in the shell's own (rotating) space
    const local = this.leanDir.clone().applyQuaternion(mesh.quaternion.clone().invert());
    (u.uLean.value as THREE.Vector3).copy(local.multiplyScalar(lean));
  }

  private follow(dt: number) {
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.4;
    let r = Math.min(window.innerWidth, window.innerHeight) * 0.2;
    if (this.slot) {
      const box = this.slot.getBoundingClientRect();
      x = box.left + box.width / 2;
      y = box.top + box.height / 2;
      r = Math.min(box.width, box.height) / 2;
    }
    const p = this.place;
    if (!p.ready) {
      Object.assign(p, { x, y, r, ready: true });
      return;
    }
    const k = 1 - Math.exp(-dt * 5);
    p.x += (x - p.x) * k;
    p.y += (y - p.y) * k;
    p.r += (r - p.r) * k;
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointer);
    this.shell.geometry.dispose();
    this.shell.material.dispose();
    this.aura.material.dispose();
    this.halo.geometry.dispose();
    this.halo.material.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
