"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { flavours, priceLabel } from "@/lib/data";
import { gsap, MOTION, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import type { HeroScene } from "@/three/hero";
import { Next, Plus, Prev } from "./Icons";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false); // WebGL listo
  const current = useRef(0);
  const { add } = useStore();
  const f = flavours[i];

  // La página entera toma el color del sabor.
  const paint = useCallback((n: number) => {
    const w = flavours[n];
    const s = document.documentElement.style;
    s.setProperty("--world", w.bg);
    s.setProperty("--world-glow", w.glow);
    s.setProperty("--world-ink", w.ink);
  }, []);

  const go = useCallback((to: number, dir?: 1 | -1) => {
    const n = (to + flavours.length) % flavours.length;
    if (n === current.current) return;
    const d = dir ?? (n > current.current ? 1 : -1);
    current.current = n;
    const w = flavours[n];
    setI(n);
    scene.current?.go(w, d).catch(() => setLive(false));
    const el = wipe.current;
    if (!el || !matchMedia(MOTION).matches) return paint(n);
    gsap.killTweensOf(el);
    gsap.set(el, { "--world": w.bg, "--world-glow": w.glow, visibility: "visible" });
    gsap.fromTo(el, { clipPath: `circle(0% at ${d > 0 ? 100 : 0}% 60%)` }, {
      clipPath: `circle(150% at ${d > 0 ? 100 : 0}% 60%)`, duration: 0.95, ease: "power3.inOut",
      onComplete: () => { paint(n); gsap.set(el, { visibility: "hidden" }); },
    });
    gsap.to(document.documentElement, { "--world-ink": w.ink, duration: 0.3, delay: 0.3, ease: "none" });
  }, [paint]);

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
      await s.go(flavours[current.current], 1, true);
      if (dead) return;
      setLive(true);
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.start() : s.stop()));
      io.observe(el);
      st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom top", scrub: true, onUpdate: (t) => { s.scroll = t.progress; } });
      s.preload(flavours).catch(() => {});
    })().catch(() => setLive(false)); // sin WebGL queda la foto del vaso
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

  // Deslizar con el dedo o el mouse
  useEffect(() => {
    const el = root.current!;
    let x: number | null = null;
    const down = (e: PointerEvent) => { x = (e.target as Element).closest("a,button") ? null : e.clientX; };
    const up = (e: PointerEvent) => {
      if (x === null) return;
      const dx = e.clientX - x;
      x = null;
      if (Math.abs(dx) > 45) go(current.current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    };
    const cancel = () => { x = null; };
    el.addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); };
  }, [go]);

  // Palabra y textos de cada sabor
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const split = SplitText.create(".hero-word span", { type: "chars" });
      gsap.from(split.chars, { yPercent: 70, rotation: () => gsap.utils.random(-14, 14), scale: 0.6, autoAlpha: 0, duration: 1, stagger: 0.035, delay: 0.18, ease: "back.out(1.5)" });
      gsap.from(".hero-swap > *", { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.05, delay: 0.25 });
      return () => split.revert();
    });
  }, { scope: root, dependencies: [i], revertOnUpdate: true });

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.to(".hero-word", { yPercent: -28, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    });
  }, { scope: root });

  return (
    <section id="inicio" ref={root} className="hero" aria-roledescription="carrusel" aria-label="Sabores de temporada">
      <h1 className="sr">Bubble Tea House: la casa del bubble tea en Santa Cruz de la Sierra, Bolivia</h1>
      <div className="hero-bg" />
      <div ref={wipe} className="hero-bg hero-wipe" />
      <p key={f.id} className="hero-word" aria-hidden="true" style={{ "--em": f.em } as CSSProperties}><span>{f.word}</span></p>

      <div ref={slot} className="hero-slot">
        {!live && <Image src={f.cup} alt="" width={742} height={Math.round(742 / f.ratio)} priority sizes="(max-width: 720px) 60vw, 34vw" />}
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
        <a className="link" href="#carta">Ver toda la carta</a>
      </div>

      <div className="hero-dock">
        <button type="button" className="round" aria-label="Sabor anterior" onClick={() => go(current.current - 1, -1)}><Prev /></button>
        <div className="thumbs" role="group" aria-label="Elegí un sabor">
          {flavours.map((x, n) => (
            <button key={x.id} type="button" aria-label={x.name} aria-pressed={n === i} style={{ "--c": x.bg } as CSSProperties} onClick={() => go(n)}>
              <Image src={x.cup} alt="" width={64} height={Math.round(64 / x.ratio)} sizes="64px" draggable={false} />
            </button>
          ))}
        </div>
        <button type="button" className="round" aria-label="Sabor siguiente" onClick={() => go(current.current + 1, 1)}><Next /></button>
      </div>
    </section>
  );
}
