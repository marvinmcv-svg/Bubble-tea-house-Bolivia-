"use client";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { flavours, priceLabel } from "@/lib/data";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { Plus } from "./Icons";

export default function Sabor({ id }: { id: string }) {
  const root = useRef<HTMLElement>(null);
  const { add } = useStore();
  const f = flavours.find((x) => x.id === id)!;
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(".sabor-cup img", { yPercent: 22, rotation: -7, duration: 1.3 });
      gsap.to(".sabor-word", { yPercent: -35, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    });
  }, { scope: root });
  return (
    <section ref={root} className="sabor" style={{ "--world": f.bg, "--world-glow": f.glow, "--world-ink": f.ink, "--em": f.em } as CSSProperties}>
      <p className="sabor-word" aria-hidden="true">{f.word}</p>
      <div className="wrap sabor-grid">
        <div className="sabor-copy">
          <h1>{f.name}</h1>
          <p>{f.line}</p>
          <div className="hero-buy">
            <strong>{priceLabel(f.price)}</strong>
            <button type="button" className="btn btn-black" onClick={() => add({ key: f.id, name: f.name, price: f.price })}><Plus /> Sumar al pedido</button>
          </div>
        </div>
        <div className="sabor-cup"><Image src={f.cup} alt={`Vaso de ${f.name}`} width={742} height={Math.round(742 / f.ratio)} priority sizes="(max-width: 720px) 70vw, 36vw" /></div>
        <ul className="sabor-has" aria-label="Lleva">{f.has.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <nav className="wrap otros" aria-label="Otros sabores de temporada">
        {flavours.map((x) => (
          <a key={x.id} href={`/sabores/${x.id}`} aria-current={x.id === id ? "page" : undefined}><Image src={x.cup} alt="" width={64} height={Math.round(64 / x.ratio)} /><span>{x.name}</span></a>
        ))}
      </nav>
    </section>
  );
}
