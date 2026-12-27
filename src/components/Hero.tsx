"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { flavours, priceLabel } from "@/lib/data";
import { gsap, MOTION, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import type { HeroScene } from "@/three/hero";
import { Next, Plus, Prev, Swipe } from "./Icons";

const N = flavours.length;
const mod = (n: number) => ((n % N) + N) % N;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLParagraphElement | null)[]>([]);
  const scene = useRef<HeroScene | null>(null);
  const { add, flavour, setFlavour } = useStore();
  const [i, setI] = useState(flavour);
  const [live, setLive] = useState(false); // WebGL listo
  const [used, setUsed] = useState(false); // ya deslizó: sobra la pista
  // Posición continua del carrusel; 1.4 es a medio camino entre el sabor 1 y el 2.
  const reel = useRef({ pos: flavour, shown: -1 });
  const f = flavours[i];

  /** Dibuja todo lo que depende de la posición: fondo, palabras, vaso y textos. */
  const draw = useCallback(() => {
    const r = reel.current;
    const lo = Math.floor(r.pos);
    const t = r.pos - lo;
    const tint = (el: HTMLElement | null, n: number) => {
      el?.style.setProperty("--world", flavours[mod(n)].bg);
      el?.style.setProperty("--world-glow", flavours[mod(n)].glow);
    };
    tint(under.current, lo);
    tint(over.current, lo + 1);
    if (over.current) over.current.style.clipPath = `circle(${t * 150}% at 100% 60%)`;
    words.current.forEach((el, n) => {
      if (!el) return;
      const o = mod(n - r.pos + N / 2) - N / 2;
      el.style.visibility = Math.abs(o) < 1 ? "visible" : "hidden";
      el.style.transform = `translate3d(${o * 112}vw, 0, 0)`;
    });
    if (scene.current) scene.current.pos = r.pos;
    const near = mod(Math.round(r.pos));
    if (near === r.shown) return;
    r.shown = near;
    setI(near);
    // La página entera toma el color del sabor.
    const w = flavours[near];
    const s = document.documentElement.style;
    s.setProperty("--world", w.bg);
    s.setProperty("--world-glow", w.glow);
    s.setProperty("--world-ink", w.ink);
  }, []);

  const settle = useCallback((to: number, ease = "expo.out", duration = 0.85) => {
    const r = reel.current;
    gsap.killTweensOf(r);
    const n = mod(to);
    setFlavour(n);
    new window.Image().src = `/img/columna-${flavours[n].id}.webp`; // la animación de abajo usa este sabor
    gsap.to(r, { pos: to, duration: matchMedia(MOTION).matches ? duration : 0, ease, onUpdate: draw, onComplete: draw });
  }, [draw, setFlavour]);

  const step = useCallback((d: number) => { setUsed(true); settle(Math.round(reel.current.pos) + d, "power3.out", 1); }, [settle]);
  const pick = (n: number) => {
    setUsed(true);
    const from = Math.round(reel.current.pos);
    settle(from + mod(n - from + N / 2) - N / 2, "power2.inOut", 1);
  };

  useGSAP(() => { draw(); }, { scope: root });

  // Escena 3D
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    let dead = false;
    let io: IntersectionObserver | undefined;
    let st: ScrollTrigger | undefined;
    const el = root.current!;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      scene.current?.point(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    (async () => {
      const { HeroScene } = await import("@/three/hero");
      if (dead) return;
      const s = new HeroScene(canvas.current!, el, slot.current!);
      scene.current = s;
      s.pos = reel.current.pos;
      await s.load(flavours, mod(Math.round(reel.current.pos)), () => {
        if (dead) return;
        setLive(true);
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.start() : s.stop()));
        io.observe(el);
        st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom top", scrub: true, onUpdate: (t) => { s.scroll = t.progress; } });
      });
    })().catch(() => { if (!scene.current || !dead) setLive(false); }); // sin WebGL queda la foto del vaso
    el.addEventListener("pointermove", move);
    return () => {
      dead = true;
      el.removeEventListener("pointermove", move);
      io?.disconnect();
      st?.kill();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // Deslizar: el carrusel sigue al dedo, al mouse o al trackpad
  useEffect(() => {
    const el = root.current!;
    const r = reel.current;
    const width = () => Math.min(el.clientWidth * 0.7, 620);
    let drag: { x: number; y: number; from: number; on: boolean; v: number; lx: number; lt: number } | null = null;
    let swallow = false;

    const down = (e: PointerEvent) => {
      swallow = false;
      if (e.button) return;
      drag = { x: e.clientX, y: e.clientY, from: r.pos, on: false, v: 0, lx: e.clientX, lt: e.timeStamp };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
        drag.on = true;
        drag.from = r.pos;
        drag.x = e.clientX;
        gsap.killTweensOf(r);
        el.setPointerCapture(e.pointerId);
        el.classList.add("is-drag");
        setUsed(true);
        return;
      }
      const dt = Math.max(e.timeStamp - drag.lt, 1);
      drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / dt) * 0.4;
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      r.pos = drag.from - dx / width();
      draw();
    };
    const up = (e: PointerEvent) => {
      const d = drag;
      drag = null;
      el.classList.remove("is-drag");
      if (!d?.on) return;
      swallow = true;
      const v = e.timeStamp - d.lt > 80 ? 0 : d.v;
      // Con un quinto del recorrido, o un gesto rápido, alcanza para pasar de sabor.
      const base = Math.round(d.from);
      const gone = r.pos - base - (v * 220) / width();
      settle(Math.abs(gone) > 0.2 ? base + Math.sign(gone) * Math.max(1, Math.round(Math.abs(r.pos - base))) : base);
    };
    const click = (e: MouseEvent) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } };
    const noDrag = (e: DragEvent) => e.preventDefault();

    // Trackpad y rueda horizontal: un sabor por gesto
    // El gesto se corta por la hora de los eventos, no por el temporizador: en equipos lentos llegan tarde.
    let from = 0;
    let stamp = -1e4;
    let idle = 0;
    const wheel = (e: WheelEvent) => {
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      e.stopPropagation();
      gsap.killTweensOf(r);
      if (e.timeStamp - stamp > 300) { from = Math.round(r.pos); setUsed(true); }
      stamp = e.timeStamp;
      r.pos = gsap.utils.clamp(from - 1, from + 1, r.pos + dx / width());
      draw();
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        const d = r.pos - from;
        settle(from + (Math.abs(d) > 0.08 ? Math.sign(d) : 0));
      }, 170);
    };
    const key = (e: KeyboardEvent) => {
      if (scrollY > el.clientHeight / 2 || (e.target as Element).closest?.("input,select,textarea,[role=dialog]")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", noDrag);
    el.addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", key);
    return () => {
      clearTimeout(idle);
      gsap.killTweensOf(r);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", noDrag);
      el.removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
    };
  }, [draw, settle, step]);

  // Un empujoncito al cargar muestra que hay otro sabor al lado.
  useEffect(() => {
    if (!live || used) return;
    const r = reel.current;
    const home = Math.round(r.pos);
    const id = setTimeout(() => {
      gsap.timeline({ onUpdate: draw }).to(r, { pos: home + 0.16, duration: 0.6, ease: "power2.out" }).to(r, { pos: home, duration: 1.1, ease: "elastic.out(1, 0.55)" });
    }, 2200);
    return () => clearTimeout(id);
  }, [live, used, draw]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const split = SplitText.create(words.current[reel.current.shown]!.firstElementChild!, { type: "chars" });
      gsap.from(split.chars, { yPercent: 70, rotation: () => gsap.utils.random(-14, 14), scale: 0.6, autoAlpha: 0, duration: 1, stagger: 0.035, delay: 0.18, ease: "back.out(1.5)" });
      gsap.to(".hero-words", { yPercent: -10, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      return () => split.revert();
    });
  }, { scope: root });
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => { gsap.from(".hero-swap > *", { y: 26, autoAlpha: 0, duration: 0.7, stagger: 0.05 }); });
  }, { scope: root, dependencies: [i], revertOnUpdate: true });

  return (
    <section id="inicio" ref={root} className="hero" aria-roledescription="carrusel" aria-label="Sabores de temporada">
      <h1 className="sr">Bubble Tea House: la casa del bubble tea en Santa Cruz de la Sierra, Bolivia</h1>
      <div ref={under} className="hero-bg" />
      <div ref={over} className="hero-bg hero-over" />
      <div className="hero-words" aria-hidden="true">
        {flavours.map((x, n) => <p key={x.id} ref={(el) => { words.current[n] = el; }} className="hero-word" style={{ "--em": x.em, visibility: n === flavour ? "visible" : "hidden" } as CSSProperties}><span>{x.word}</span></p>)}
      </div>

      <div ref={slot} className="hero-slot">
        {!live && <Image src={f.cup} alt="" width={742} height={Math.round(742 / f.ratio)} priority draggable={false} sizes="(max-width: 720px) 60vw, 34vw" />}
      </div>
      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />

      <div className="hero-copy" aria-live="polite">
        <div className="hero-swap" key={f.id}>
          <h2>{f.name}</h2>
          <p>{f.line}</p>
          <div className="hero-buy">
            <strong>{priceLabel(f.price)}</strong>
            <button type="button" className="btn btn-black" onClick={() => add({ key: f.id, name: f.name, price: f.price })}><Plus /> Sumar al pedido</button>
          </div>
        </div>
      </div>

      <div className="hero-has">
        <ul className="hero-swap" key={f.id} aria-label="Lleva">{f.has.map((x) => <li key={x}>{x}</li>)}</ul>
        <a className="link" href="/carta">Ver toda la carta</a>
      </div>

      <p className={`hero-hint${used ? " is-off" : ""}`}><Swipe /> Deslizá para cambiar de sabor</p>

      <div className="hero-dock">
        <button type="button" className="round" aria-label="Sabor anterior" onClick={() => step(-1)}><Prev /></button>
        <div className="thumbs" role="group" aria-label="Elegí un sabor">
          {flavours.map((x, n) => (
            <button key={x.id} type="button" aria-label={x.name} aria-pressed={n === i} style={{ "--c": x.bg } as CSSProperties} onClick={() => pick(n)}>
              <Image src={x.cup} alt="" width={64} height={Math.round(64 / x.ratio)} sizes="64px" draggable={false} />
            </button>
          ))}
        </div>
        <button type="button" className="round" aria-label="Sabor siguiente" onClick={() => step(1)}><Next /></button>
      </div>
    </section>
  );
}
