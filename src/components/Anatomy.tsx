"use client";
import Image from "next/image";
import { useRef } from "react";
import { flavours } from "@/lib/data";
import { gsap, MOTION, STILL, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import Drip from "./Drip";
import { Arrow } from "./Icons";

const FILL = 6; // duración del llenado en la línea de tiempo

/** El vaso se llena al bajar. Muestra el último sabor elegido en la portada, o el que se le pase. */
export default function Anatomy({ id }: { id?: string }) {
  const root = useRef<HTMLElement>(null);
  const time = useRef(0);
  const { flavour } = useStore();
  const f = flavours.find((x) => x.id === id) ?? flavours[flavour];

  // Cada sabor tiene otra cantidad de capas: se reparten el mismo recorrido, sin rehacer el anclaje.
  const paint = () => {
    const items = root.current?.querySelectorAll<HTMLElement>(".ana-list li") ?? [];
    const span = FILL / items.length;
    items.forEach((li, n) => {
      const on = gsap.utils.clamp(0, 1, (time.current - n * span - 0.1) / 0.25);
      const past = n < items.length - 1 ? gsap.utils.clamp(0, 1, (time.current - (n + 1) * span) / 0.25) : 0;
      li.style.setProperty("--on", String(on));
      li.style.setProperty("--past", String(past));
    });
  };

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: () => { time.current = tl.time(); paint(); },
        scrollTrigger: { trigger: ".ana-pin", start: "top top", end: "+=260%", pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      tl.fromTo(".ana-col-in", { yPercent: 6 }, { yPercent: 104, duration: FILL }, 0)
        .fromTo(".ana-full", { clipPath: "inset(97% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 5.7 }, 0.3)
        .to(".ana-cup", { keyframes: [{ scaleX: 1.05, scaleY: 0.95, duration: 0.2 }, { scaleX: 1, scaleY: 1, duration: 0.3 }] }, FILL)
        .to({}, { duration: 0.5 });
    });
    mm.add(STILL, () => {
      gsap.set(".ana-full", { clipPath: "none" });
      gsap.set(".ana-col", { display: "none" });
      time.current = FILL + 1;
      paint();
    });
  }, { scope: root });
  useGSAP(paint, { scope: root, dependencies: [f.id] });

  const h = Math.round(742 / f.ratio);
  return (
    <section ref={root} className="ana" data-sabor={f.id} style={{ "--world": f.bg, "--world-glow": f.glow } as React.CSSProperties}>
      <Drip color="var(--world)" />
      <div className="ana-pin">
        <div className="ana-head">
          <h2>{f.fill}</h2>
          <p>Todo esto entra en un {f.name}. Seguí bajando y mirá cómo se llena.</p>
          {!id && <a className="link" href={`/sabores/${f.id}`}>Conocé este sabor <Arrow /></a>}
        </div>
        <div className="ana-stage">
          <div className="ana-col"><div className="ana-col-in"><Image key={f.id} src={`/img/columna-${f.id}.webp`} alt="" width={700} height={1298} loading="eager" sizes="(max-width: 720px) 60vw, 32vw" /></div></div>
          <div className="ana-cup" style={{ aspectRatio: f.ratio }}>
            <div className="ana-ghost"><Image key={f.id} src={f.cup} alt="" width={742} height={h} loading="eager" /></div>
            <div className="ana-full"><Image key={f.id} src={f.cup} alt={`Vaso de ${f.name} lleno: ${f.has.join(", ").toLowerCase()}`} width={742} height={h} loading="eager" /></div>
          </div>
        </div>
        <ul className="ana-list" key={f.id}>{f.layers.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ul>
      </div>
    </section>
  );
}
