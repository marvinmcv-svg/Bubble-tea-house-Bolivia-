import gsap from "gsap";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Flavour } from "@/lib/data";

const PX = 100; // píxeles por unidad en z = 0
const CAM = 13;

type Pearl = { mesh: THREE.Mesh; home: THREE.Vector3; vel: THREE.Vector3; seed: number };
type Actor = { f: Flavour; group: THREE.Group; cup: THREE.Mesh; props: THREE.Mesh[]; pearl: THREE.Color };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Plano curvado: al girar, la foto del vaso se comporta como un cilindro. */
function curvedPlane() {
  const g = new THREE.PlaneGeometry(1, 1, 32, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getX(i) * Math.PI) * 0.35);
  return g;
}

export class HeroScene {
  scroll = 0;
  /** Posición del carrusel: 1.4 es estar a medio camino entre el sabor 1 y el 2. Da la vuelta sin fin. */
  pos = 0;
  private lastPos = 0;
  private intro = 1;
  private dead = false;
  private actors: (Actor | null)[] = [];
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  private loader = new THREE.TextureLoader();
  private textures = new Map<string, Promise<THREE.Texture>>();
  private pearls: Pearl[] = [];
  private pearlMat = new THREE.MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 });
  private cupGeo = curvedPlane();
  private flatGeo = new THREE.PlaneGeometry(1, 1);
  private slotBox = { x: 0, y: 0, w: 4, h: 6 };
  private size = { w: 14, h: 9 };
  private pointer = new THREE.Vector2(0, 0);
  private look = new THREE.Vector2(0, 0);
  private clock = 0;
  private last = 0;
  private raf = 0;
  private observer: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement, private host: HTMLElement, private slot: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environmentIntensity = 0.3;
    const key = new THREE.DirectionalLight("#ffffff", 2.6);
    key.position.set(-4, 6, 8);
    this.scene.add(key);
    this.camera.position.z = CAM;

    const geo = new THREE.SphereGeometry(1, 40, 28);
    const count = innerWidth < 720 ? 13 : 24;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, this.pearlMat);
      this.scene.add(mesh);
      this.pearls.push({ mesh, home: new THREE.Vector3(), vel: new THREE.Vector3(), seed: Math.random() * 100 });
    }
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
  }

  private texture(src: string) {
    let t = this.textures.get(src);
    if (!t) {
      t = this.loader.loadAsync(src).then((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        this.renderer.initTexture(tex);
        return tex;
      });
      this.textures.set(src, t);
    }
    return t;
  }

  private resize() {
    const r = this.host.getBoundingClientRect();
    const s = this.slot.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.renderer.setSize(r.width, r.height, false);
    this.size = { w: r.width / PX, h: r.height / PX };
    this.camera.aspect = r.width / r.height;
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(this.size.h / 2 / CAM));
    this.camera.updateProjectionMatrix();
    this.slotBox = {
      x: (s.left - r.left + s.width / 2 - r.width / 2) / PX,
      y: -(s.top - r.top + s.height / 2 - r.height / 2) / PX,
      w: s.width / PX,
      h: s.height / PX,
    };
    const { x, y, h } = this.slotBox;
    const reach = Math.min(this.size.w / 2 - 0.3, h * 0.62);
    this.pearls.forEach((p, i) => {
      const a = (i / this.pearls.length) * Math.PI * 2 + 0.4;
      const front = i % 3 === 0;
      const k = front ? rand(0.7, 0.95) : rand(0.62, 1.08);
      p.home.set(x + Math.cos(a) * reach * k, y + Math.sin(a) * h * 0.52 * k, front ? rand(1, 2.4) : rand(-3, -0.8));
      p.mesh.scale.setScalar(h * (front ? rand(0.028, 0.045) : rand(0.022, 0.05)));
      if (!p.mesh.position.lengthSq()) p.mesh.position.set(x, y, p.home.z);
    });
    this.actors.forEach((a) => a && this.place(a));
  }

  private place(a: Actor) {
    const f = a.f;
    const { x, y, w, h } = this.slotBox;
    const ch = Math.min(h, w / f.ratio);
    a.group.position.set(x, y, 0);
    a.cup.userData = { w: ch * f.ratio, h: ch };
    const unit = Math.min(this.size.h, this.size.w * 1.02);
    a.props.forEach((m, i) => {
      const p = f.props[i];
      const ph = unit * p.size;
      const pw = ph * p.ratio;
      const sx = p.side === "l" ? -1 : 1;
      m.scale.set(pw * (p.flip ? -1 : 1), ph, 1);
      const half = (Math.abs(Math.cos(p.rot)) * pw + Math.abs(Math.sin(p.rot)) * ph) / 2;
      const edge = (this.size.w / 2) * ((CAM + 0.6) / CAM); // borde visible a esa profundidad
      m.userData.home = { x: sx * (edge - half * (p.bleed ?? 0.84)) - x, y: -p.y * this.size.h - y, side: sx };
      m.position.set(m.userData.home.x, m.userData.home.y, -0.6);
      m.rotation.z = p.rot;
    });
  }

  private async build(f: Flavour): Promise<Actor> {
    const [cupT, ...propT] = await Promise.all([f.cup, ...f.props.map((p) => p.src)].map((s) => this.texture(s)));
    const mat = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const cup = new THREE.Mesh(this.cupGeo, mat(cupT));
    const group = new THREE.Group();
    const props = propT.map((t) => new THREE.Mesh(this.flatGeo, mat(t)));
    cup.renderOrder = 2;
    group.add(cup, ...props);
    return { f, group, cup, props, pearl: new THREE.Color(f.pearl) };
  }

  /** Carga primero el sabor visible y después el resto. */
  async load(all: Flavour[], first: number, ready: () => void) {
    this.actors = all.map(() => null);
    const add = async (i: number) => {
      const a = await this.build(all[i]);
      if (this.dead) return;
      this.actors[i] = a;
      this.place(a);
      this.scene.add(a.group);
    };
    await add(first);
    if (this.dead) return;
    ready();
    gsap.to(this, { intro: 0, duration: 1.4, ease: "expo.out" });
    await Promise.allSettled(all.map((_, i) => (i === first ? null : add(i))));
  }

  point(nx: number, ny: number) {
    this.pointer.set(nx, ny);
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const loop = (t: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min((t - this.last) / 1000, 0.033);
      this.last = t;
      this.tick(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private tick(dt: number) {
    this.clock += dt;
    const t = this.clock;
    this.look.lerp(this.pointer, 1 - Math.exp(-5 * dt));
    const s = this.scroll;
    const px = (this.look.x * this.size.w) / 2;
    const py = (this.look.y * this.size.h) / 2;

    const n = this.actors.length || 1;
    const span = this.size.w * 0.78;
    this.actors.forEach((a, i) => {
      if (!a) return;
      const o = THREE.MathUtils.euclideanModulo(i - this.pos + n / 2, n) - n / 2;
      const d = Math.abs(o);
      a.group.visible = d < 1;
      if (!a.group.visible) return;
      const g = a.group;
      g.rotation.set(-this.look.y * 0.1, this.look.x * 0.22, Math.sin(t * 0.8) * 0.018 - s * 0.22);
      g.position.y = this.slotBox.y + Math.sin(t * 1.1) * 0.07 + s * this.size.h * 0.22;
      a.cup.position.set(o * span, -d * 0.7 + this.intro * this.size.h * 0.95, 0);
      a.cup.rotation.set(0, o * 0.9, -o * 0.42 + this.intro * 0.25);
      const k = 1 - d * 0.22;
      a.cup.scale.set(a.cup.userData.w * k, a.cup.userData.h * k, 1);
      const out = Math.max(d, this.intro);
      a.props.forEach((m, j) => {
        m.position.x = m.userData.home.x + m.userData.home.side * out * this.size.w * 0.55;
        m.position.y = m.userData.home.y + Math.sin(t * 0.7 + j * 2) * 0.1 + s * this.size.h * (0.35 + j * 0.25);
      });
    });
    const near = this.actors[THREE.MathUtils.euclideanModulo(Math.round(this.pos), n)];
    if (near) this.pearlMat.color.lerp(near.pearl, 1 - Math.exp(-9 * dt));
    // Las perlas acusan el tirón del carrusel.
    const pull = THREE.MathUtils.clamp(this.pos - this.lastPos, -0.12, 0.12);
    this.lastPos = this.pos;
    if (Math.abs(pull) > 0.0005) this.pearls.forEach((p, i) => { p.vel.x -= pull * (26 + (p.seed % 22)); p.vel.y += pull * ((i % 5) - 2) * 9; });
    for (const p of this.pearls) {
      const m = p.mesh.position;
      const tx = p.home.x + Math.sin(t * 0.5 + p.seed) * 0.16 + this.look.x * p.home.z * 0.2;
      const ty = p.home.y + Math.cos(t * 0.7 + p.seed) * 0.2 - s * this.size.h * (0.35 + (p.seed % 10) / 14);
      const dx = m.x - px;
      const dy = m.y - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < 2.2) p.vel.add(new THREE.Vector3(dx, dy, 0).multiplyScalar((2.2 - d2) * 14 * dt));
      p.vel.x += (tx - m.x) * 16 * dt;
      p.vel.y += (ty - m.y) * 16 * dt;
      p.vel.z += (p.home.z - m.z) * 16 * dt;
      p.vel.multiplyScalar(Math.exp(-3.4 * dt));
      m.addScaledVector(p.vel, dt);
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.dead = true;
    gsap.killTweensOf(this);
    this.stop();
    this.observer.disconnect();
    this.actors.forEach((a) => a && [a.cup, ...a.props].forEach((m) => (m.material as THREE.Material).dispose()));
    this.textures.forEach((t) => t.then((x) => x.dispose(), () => {}));
    this.pearls[0]?.mesh.geometry.dispose();
    this.cupGeo.dispose();
    this.flatGeo.dispose();
    this.pearlMat.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
