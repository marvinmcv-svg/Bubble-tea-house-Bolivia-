import gsap from "gsap";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Flavour } from "@/lib/data";

const PX = 100; // píxeles por unidad en z = 0
const CAM = 13;

type Pearl = { mesh: THREE.Mesh; home: THREE.Vector3; vel: THREE.Vector3; seed: number };
type Actor = { group: THREE.Group; cup: THREE.Mesh; props: THREE.Mesh[] };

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
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  private loader = new THREE.TextureLoader();
  private textures = new Map<string, Promise<THREE.Texture>>();
  private pearls: Pearl[] = [];
  private pearlMat = new THREE.MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 });
  private cupGeo = curvedPlane();
  private flatGeo = new THREE.PlaneGeometry(1, 1);
  private actor: Actor | null = null;
  private slotBox = { x: 0, y: 0, w: 4, h: 6 };
  private size = { w: 14, h: 9 };
  private pointer = new THREE.Vector2(0, 0);
  private look = new THREE.Vector2(0, 0);
  private clock = 0;
  private last = 0;
  private raf = 0;
  private token = 0;
  private world!: Flavour;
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

  preload(all: Flavour[]) {
    return Promise.all(all.flatMap((f) => [f.cup, ...f.props.map((p) => p.src)]).map((s) => this.texture(s)));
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
    if (this.actor && this.world) this.place(this.actor, this.world);
  }

  private place(a: Actor, f: Flavour) {
    const { x, y, w, h } = this.slotBox;
    const ch = Math.min(h, w / f.ratio);
    a.group.position.set(x, y, 0);
    a.cup.scale.set(ch * f.ratio, ch, 1);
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
    return { group, cup, props };
  }

  private drop(a: Actor) {
    this.scene.remove(a.group);
    [a.cup, ...a.props].forEach((m) => (m.material as THREE.Material).dispose());
  }

  async go(f: Flavour, dir: 1 | -1, first = false) {
    const token = ++this.token;
    const next = await this.build(f);
    if (token !== this.token) return;
    const prev = this.actor;
    this.actor = next;
    this.world = f;
    this.place(next, f);
    this.scene.add(next.group);

    const span = this.size.w * 0.75;
    if (prev) {
      gsap.killTweensOf([prev.cup.position, prev.cup.rotation, ...prev.props.map((p) => p.position)]);
      gsap.to(prev.cup.position, { x: -dir * span, y: -0.6, duration: 0.6, ease: "power3.in", onComplete: () => this.drop(prev) });
      gsap.to(prev.cup.rotation, { z: dir * 0.5, y: -dir * 0.9, duration: 0.6, ease: "power3.in" });
      prev.props.forEach((m) => gsap.to(m.position, { x: m.userData.home.x + m.userData.home.side * 5, duration: 0.5, ease: "power2.in" }));
    }
    const delay = prev ? 0.24 : 0;
    if (first) gsap.from(next.cup.position, { y: this.size.h * 0.95, duration: 1.3, ease: "expo.out" });
    else gsap.from(next.cup.position, { x: dir * span, y: -0.6, duration: 1.15, delay, ease: "expo.out" });
    gsap.from(next.cup.rotation, { z: first ? 0.25 : -dir * 0.55, y: dir * 1.1, duration: 1.4, delay, ease: "expo.out" });
    next.props.forEach((m, i) => gsap.from(m.position, { x: m.userData.home.x + m.userData.home.side * 5, duration: 1.2, delay: delay + 0.12 + i * 0.08, ease: "expo.out" }));

    const c = new THREE.Color(f.pearl);
    gsap.to(this.pearlMat.color, { r: c.r, g: c.g, b: c.b, duration: first ? 0 : 0.7 });
    this.pearls.forEach((p) => p.vel.add(new THREE.Vector3(-dir * rand(4, 11), rand(-3, 9), rand(-1, 1))));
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

    if (this.actor) {
      const g = this.actor.group;
      g.rotation.set(-this.look.y * 0.1, this.look.x * 0.22, Math.sin(t * 0.8) * 0.018 - s * 0.22);
      g.position.y = this.slotBox.y + Math.sin(t * 1.1) * 0.07 + s * this.size.h * 0.22;
      this.actor.props.forEach((m, i) => {
        m.position.y = m.userData.home.y + Math.sin(t * 0.7 + i * 2) * 0.1 + s * this.size.h * (0.35 + i * 0.25);
      });
    }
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
    this.token++;
    this.stop();
    this.observer.disconnect();
    if (this.actor) this.drop(this.actor);
    this.textures.forEach((t) => t.then((x) => x.dispose(), () => {}));
    this.pearls[0]?.mesh.geometry.dispose();
    this.cupGeo.dispose();
    this.flatGeo.dispose();
    this.pearlMat.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
