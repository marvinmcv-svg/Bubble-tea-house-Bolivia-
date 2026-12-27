"use client";
import { useRef } from "react";
import { pages, site } from "@/lib/data";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import Drip from "./Drip";
import { Facebook, Instagram, Tiktok } from "./Icons";

// Gotas que cuelgan de cada letra, en em: [x, y donde termina el trazo, largo]
const words: [string, number[][]][] = [
  ["Bubble", [[0.2, 0.78, 0.42], [0.66, 0.755, 0.2], [1.01, 0.795, 0.56], [1.56, 0.79, 0.24], [1.96, 0.78, 0.48], [2.31, 0.805, 0.16]]],
  ["Tea House", [[0.28, 0.74, 0.62], [0.66, 0.795, 0.22], [1.2, 0.735, 0.36], [1.62, 0.76, 0.18], [2.21, 0.78, 0.5], [2.6, 0.78, 0.26], [3.04, 0.775, 0.4], [3.43, 0.785, 0.16]]],
];

/** `from` es el color de la sección que se derrama sobre el pie. */
export default function Footer({ from }: { from?: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(".mark i", { scaleY: 0, ease: "none", stagger: { each: 0.06, from: "random" }, scrollTrigger: { trigger: ".mark", start: "top 90%", end: "bottom bottom", scrub: 0.8 } });
    });
  }, { scope: root });
  return (
    <footer ref={root} className={`foot${from ? " has-drip" : ""}`}>
      {from && <Drip color={from} flip />}
      <div className="mark" aria-hidden="true">
        {words.map(([w, drops]) => (
          <span key={w}>{w}{drops.map(([x, y, h]) => <i key={x} style={{ left: `${x}em`, top: `${y}em`, height: `${h}em` }} />)}</span>
        ))}
      </div>
      <div className="wrap foot-row">
        <p>Bebidas a base de té natural, crema o fruta, y bobas suaves en caramelo de la casa. Santa Cruz, desde 2019.</p>
        <nav aria-label="Páginas" className="foot-pages">
          {[...pages, ["/pedir", "Pedir o reservar"]].map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        </nav>
        <nav aria-label="Redes">
          <a href={site.instagram} target="_blank" rel="noopener"><Instagram /> Instagram</a>
          <a href={site.tiktok} target="_blank" rel="noopener"><Tiktok /> TikTok</a>
          <a href={site.facebook} target="_blank" rel="noopener"><Facebook /> Facebook</a>
        </nav>
      </div>
    </footer>
  );
}
