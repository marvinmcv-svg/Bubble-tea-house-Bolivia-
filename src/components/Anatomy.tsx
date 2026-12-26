"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, STILL, useGSAP } from "@/lib/gsap";
import Drip from "./Drip";

// Orden de caída: lo que está abajo en la columna entra primero al vaso.
const layers = [
  ["Leche y leche condensada", "La base cremosa que une todo."],
  ["Frutilla fresca", "En trocitos, para morder."],
  ["Sagú", "Perlitas chiquitas y suaves."],
  ["Gelatina de frambuesa", "Cubitos que tiemblan."],
  ["Popping de mora", "Explotan en cada sorbo."],
  ["Budín de frutilla con leche", "El toque de postre."],
];

export default function Anatomy() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const items = gsap.utils.toArray<HTMLElement>(".ana-list li");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".ana-pin", start: "top top", end: "+=260%", pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      tl.fromTo(".ana-col img", { yPercent: 6 }, { yPercent: 104, duration: 6 }, 0)
        .fromTo(".ana-full", { clipPath: "inset(97% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 5.7 }, 0.3);
      items.forEach((li, n) => {
        tl.to(li, { "--on": 1, duration: 0.25 }, n + 0.1);
        if (n < items.length - 1) tl.to(li, { "--past": 1, duration: 0.25 }, n + 1);
      });
      tl.to(".ana-cup", { keyframes: [{ scaleX: 1.05, scaleY: 0.95, duration: 0.2 }, { scaleX: 1, scaleY: 1, duration: 0.3 }] }, 6).to({}, { duration: 0.5 });
    });
    mm.add(STILL, () => {
      gsap.set(".ana-full", { clipPath: "none" });
      gsap.set(".ana-list li", { "--on": 1 });
      gsap.set(".ana-col", { display: "none" });
    });
  }, { scope: root });

  return (
    <section ref={root} className="ana">
      <Drip color="var(--world)" />
      <div className="ana-pin">
        <div className="ana-head">
          <h2>Un postre que se toma</h2>
          <p>Todo esto entra en un Sagú Frutos Rojos. Seguí bajando y mirá cómo se llena.</p>
        </div>
        <div className="ana-stage">
          <div className="ana-col"><Image src="/img/columna-frutos.webp" alt="" width={876} height={1624} sizes="(max-width: 720px) 60vw, 32vw" /></div>
          <div className="ana-cup">
            <Image className="ana-ghost" src="/img/cup-frutos.webp" alt="" width={724} height={1064} sizes="(max-width: 720px) 60vw, 40vw" />
            <Image className="ana-full" src="/img/cup-frutos.webp" alt="Vaso de Sagú Frutos Rojos lleno de frutilla, sagú, gelatina y bobas" width={724} height={1064} sizes="(max-width: 720px) 60vw, 40vw" />
          </div>
        </div>
        <ul className="ana-list">{layers.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ul>
      </div>
    </section>
  );
}
