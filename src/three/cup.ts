import gsap from "gsap";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Recipe = { low: string; high: string; topping: string; temperatura: string; hielo: string; extras: string[] };

const H = 3.5;
const wall = (y: number) => 0.74 + (y / H) * 0.32; // radio del vaso a cada altura

// Azar con semilla: el vaso no "baraja" sus perlas en cada clic.
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function lathe(inset: number, from: number, to: number) {
  const pts = [new THREE.Vector2(0, from), new THREE.Vector2(wall(from) - inset - 0.1, from), new THREE.Vector2(wall(from) - inset - 0.03, from + 0.03), new THREE.Vector2(wall(from) - inset, from + 0.1)];
  for (let i = 1; i <= 8; i++) {
    const y = from + 0.1 + ((to - from - 0.1) * i) / 8;
    pts.push(new THREE.Vector2(wall(y) - inset, y));
  }
  return pts;
}

export class CupScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  private cup = new THREE.Group();
  private parts = new THREE.Group();
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private raf = 0;
  private spin = 0;
  private drag: number | null = null;
  private observer: ResizeObserver;
  private low = new THREE.Color();
  private high = new THREE.Color();
  private ready = false;
  private off: () => void;

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    pmrem.dispose();
    this.scene.environmentIntensity = 0.5;
    const key = new THREE.DirectionalLight("#fff", 1.1);
    key.position.set(-3, 5, 6);
    this.scene.add(key, this.cup);
    this.cup.position.y = -H / 2 - 0.1;

    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    this.ctx = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.wrapS = THREE.RepeatWrapping;

    const liquid = new THREE.Mesh(new THREE.LatheGeometry(lathe(0.07, 0.05, H - 0.35), 72), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.55 }));
    const top = new THREE.Mesh(new THREE.CircleGeometry(wall(H - 0.35) - 0.07, 64), new THREE.MeshStandardMaterial({ roughness: 0.4 }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = H - 0.35;
    top.name = "top";
    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#fff", transparent: true, opacity: 0.16, roughness: 0.06, clearcoat: 1, depthWrite: false });
    const glass = new THREE.Mesh(new THREE.LatheGeometry(lathe(0, 0, H), 72), glassMat);
    glass.renderOrder = 3;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(wall(H), 0.045, 14, 80), new THREE.MeshPhysicalMaterial({ color: "#fff", transparent: true, opacity: 0.75, roughness: 0.1, clearcoat: 1 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = H;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.3, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: "#0c0c0c", roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide }));
    straw.position.set(0.2, H + 0.02, -0.15);
    straw.rotation.z = -0.16;
    this.cup.add(liquid, top, glass, rim, straw, this.parts);

    new THREE.TextureLoader().load("/img/logo.webp", (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      // Sticker: parche del mismo cono del vaso, apenas por fuera.
      const y0 = 1.25, size = 1.3, arc = size / (wall(y0 + size / 2) + 0.012);
      const g = new THREE.CylinderGeometry(wall(y0 + size) + 0.012, wall(y0) + 0.012, size, 40, 1, true, -arc / 2, arc);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true }));
      m.position.y = y0 + size / 2;
      m.renderOrder = 4;
      this.cup.add(m);
      if (still) this.render();
    });

    const down = (e: PointerEvent) => { this.drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (this.drag === null) return;
      this.cup.rotation.y += (e.clientX - this.drag) * 0.011;
      this.spin = (e.clientX - this.drag) * 0.011;
      this.drag = e.clientX;
      if (still) this.render();
    };
    const up = () => { this.drag = null; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    this.off = () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas.parentElement!);
    this.resize();
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(14));
    this.camera.position.set(0, 1.2, Math.max(5.9 / 2 / tan, 3 / 2 / tan / this.camera.aspect));
    this.camera.lookAt(0, 0.42, 0);
    this.camera.updateProjectionMatrix();
    this.render();
  }

  private paint() {
    const { ctx } = this;
    const { width: w, height: h } = ctx.canvas;
    const lo = `#${this.low.getHexString()}`;
    const hi = `#${this.high.getHexString()}`;
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, lo);
    g.addColorStop(0.35, lo);
    g.addColorStop(0.85, hi);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Hilos de leche bajando por la pared
    const r = seeded(7);
    ctx.filter = "blur(9px)";
    ctx.fillStyle = hi;
    for (let i = 0; i < 15; i++) {
      const x = r() * w, len = h * (0.3 + r() * 0.45), t = 12 + r() * 30;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(x - t, 0);
      ctx.bezierCurveTo(x - t, len * 0.5, x + t * 1.6, len * 0.6, x, len);
      ctx.bezierCurveTo(x + t * 2, len * 0.7, x + t * 0.4, len * 0.4, x + t, 0);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.filter = "none";
    this.tex.needsUpdate = true;
    const top = this.cup.getObjectByName("top") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    top.material.color.copy(this.high);
  }

  private clear() {
    this.parts.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    this.parts.clear();
  }

  private scatter(kind: string, layers: number, from: number, seed: number) {
    const r = seeded(seed);
    const size = kind === "bobas" ? 0.125 : kind === "popping" ? 0.09 : 0.11;
    const geo = kind === "gellys" ? new THREE.BoxGeometry(size * 1.5, size * 1.5, size * 1.5) : new THREE.SphereGeometry(size, 24, 18);
    const look = { bobas: { color: "#1c0d08", roughness: 0.18 }, popping: { color: "#ff8a1c", roughness: 0.08 }, gellys: { color: "#f6fbf0", roughness: 0.15 } }[kind] ?? { color: "#1c0d08", roughness: 0.18 };
    const mat = new THREE.MeshPhysicalMaterial({ ...look, clearcoat: 1, clearcoatRoughness: 0.1 });
    const spots: THREE.Vector3[] = [];
    for (let l = 0; l < layers; l++) {
      const y = from + l * size * 1.75;
      const rad = wall(y) - 0.02 - size;
      const n = Math.floor((Math.PI * 2 * rad) / (size * 2.12));
      for (let i = 0; i < n; i++) {
        if (l >= layers - 2 && r() < 0.35 + (l - layers + 2) * 0.3) continue;
        const a = ((i + (l % 2) / 2 + r() * 0.25) / n) * Math.PI * 2;
        spots.push(new THREE.Vector3(Math.sin(a) * rad, y + r() * 0.05, Math.cos(a) * rad));
      }
    }
    const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
    const o = new THREE.Object3D();
    spots.forEach((p, i) => {
      o.position.copy(p);
      o.rotation.set(r() * 3, r() * 3, r() * 3);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    this.parts.add(mesh);
  }

  update(rx: Recipe) {
    this.clear();
    const lo = new THREE.Color(rx.low);
    const hi = new THREE.Color(rx.high);
    const has = (id: string) => rx.extras.includes(id);

    this.scatter(rx.topping, has(`x-${rx.topping}`) ? 7 : 4, 0.19, 11);
    if (rx.topping !== "bobas" && has("x-bobas")) this.scatter("bobas", 3, 1.05, 23);
    if (rx.topping !== "popping" && has("x-popping")) this.scatter("popping", 3, 1.15, 31);
    if (rx.topping !== "gellys" && has("x-gellys")) this.scatter("gellys", 3, 1.15, 41);

    const r = seeded(5);
    const y = H - 0.35;
    if (rx.temperatura !== "caliente" && rx.hielo !== "sin") {
      const mat = new THREE.MeshPhysicalMaterial({ color: "#fff", transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1 });
      const small = rx.temperatura === "frappe";
      const n = (rx.hielo === "menos" ? 4 : 8) * (small ? 5 : 1);
      for (let i = 0; i < n; i++) {
        const s = small ? 0.16 : 0.4;
        const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat.clone());
        const a = (i / n) * Math.PI * 2 + r() * 0.5, d = r() * 0.35 + 0.35;
        m.position.set(Math.sin(a) * d, y + (small ? r() * 0.14 : r() * 0.1 - 0.02), Math.cos(a) * d);
        m.rotation.set(r() * 3, r() * 3, r() * 3);
        this.parts.add(m);
      }
      mat.dispose();
    }
    const disc = (color: string, h: number, rough: number) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(wall(y + h) - 0.05, wall(y - 0.12) - 0.05, h + 0.12, 64), new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: rough < 0.3 ? 1 : 0 }));
      m.position.y = y + h / 2 - 0.06;
      this.parts.add(m);
    };
    let surface = y;
    if (has("x-cheese")) { disc("#fff3c9", 0.2, 0.55); surface += 0.2; }
    if (has("x-brulee")) { disc("#e08a1e", surface > y ? 0.26 : 0.16, 0.12); surface = y + (surface > y ? 0.26 : 0.16); }
    if (has("x-chantilly")) {
      const mat = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.6 });
      [0.62, 0.46, 0.3, 0.13].forEach((rad, i) => {
        const m = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.25 - i * 0.03, 20, 48), mat.clone());
        m.rotation.x = Math.PI / 2 + 0.08 * (i % 2 ? 1 : -1);
        m.position.y = surface + 0.12 + i * 0.25;
        this.parts.add(m);
      });
      mat.dispose();
      surface += 0.35;
    }
    if (has("x-oreo")) {
      const mat = new THREE.MeshStandardMaterial({ color: "#1a1210", roughness: 0.95 });
      const mesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07), mat, 60);
      const o = new THREE.Object3D();
      for (let i = 0; i < 60; i++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * 0.85;
        const lift = has("x-chantilly") ? (1 - d) * 0.75 : 0;
        o.position.set(Math.sin(a) * d, surface + 0.04 + lift, Math.cos(a) * d);
        o.scale.setScalar(0.4 + r() * 1.1);
        o.rotation.set(r() * 3, r() * 3, 0);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      this.parts.add(mesh);
    }

    if (!this.ready || this.still) {
      this.low.copy(lo);
      this.high.copy(hi);
      this.paint();
      this.ready = true;
      this.render();
      return;
    }
    if (!this.low.equals(lo) || !this.high.equals(hi)) {
      gsap.killTweensOf([this.low, this.high]);
      gsap.to(this.low, { r: lo.r, g: lo.g, b: lo.b, duration: 0.6, onUpdate: () => this.paint() });
      gsap.to(this.high, { r: hi.r, g: hi.g, b: hi.b, duration: 0.6 });
    }
    gsap.fromTo(this.cup.scale, { x: 1.05, y: 0.95, z: 1.05 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: "expo.out", overwrite: true });
  }

  start() {
    if (this.raf || this.still) return;
    let last = performance.now();
    const loop = (t: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (this.drag === null) {
        this.spin *= Math.exp(-3 * dt);
        this.cup.rotation.y += this.spin;
        // Vuelve despacio a mostrar el logo de frente
        const near = Math.round(this.cup.rotation.y / (Math.PI * 2)) * Math.PI * 2 + Math.sin(t / 1600) * 0.35;
        this.cup.rotation.y += (near - this.cup.rotation.y) * (1 - Math.exp(-1.1 * dt));
      }
      this.render();
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  private render() {
    this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    this.stop();
    this.off();
    this.observer.disconnect();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    this.tex.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
