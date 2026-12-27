"use client";
import { useEffect, useRef, useState } from "react";
import { builder } from "@/lib/data";
import { MOTION } from "@/lib/gsap";
import Drip from "./Drip";
import { Arrow } from "./Icons";
import Vaso from "./Vaso";

// Combinaciones que se van sirviendo solas mientras la sección está en pantalla.
const show = [
  { base: "pistacho", topping: "bobas", extras: ["x-brulee"] },
  { base: "taro", topping: "popping", extras: ["x-cheese"] },
  { base: "thai", topping: "bobas", extras: [] },
  { base: "azul", topping: "gellys", extras: ["x-chantilly"] },
  { base: "nutella", topping: "bobas", extras: ["x-chantilly", "x-oreo"] },
];

export default function BuilderTeaser() {
  const root = useRef<HTMLElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setN((x) => (x + 1) % show.length), 3200);
    }, { threshold: 0.35 });
    io.observe(root.current!);
    return () => { clearInterval(id); io.disconnect(); };
  }, []);
  const r = show[n];
  return (
    <section id="arma" ref={root} className="arma is-teaser">
      <Drip color="var(--mist)" />
      <div className="wrap arma-grid">
        <div className="arma-stage"><Vaso {...r} temperatura="frio" hielo="normal" label="Un bubble tea que cambia de sabor, bobas y extras" /></div>
        <div className="arma-pitch">
          <h2>Armá el tuyo</h2>
          <p>{builder.base.length} sabores, {builder.leche.length} leches y {builder.extras.length} extras. Elegí, mirá cómo queda tu vaso y sumalo al pedido.</p>
          <a className="btn btn-black btn-big" href="/arma-el-tuyo">Empezar mi vaso <Arrow /></a>
        </div>
      </div>
    </section>
  );
}
