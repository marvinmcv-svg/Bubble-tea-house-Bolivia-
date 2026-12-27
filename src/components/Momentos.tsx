"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import Drip from "./Drip";
import Loop from "./Loop";

export default function Momentos({ plain }: { plain?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and (min-width: 721px)`, () => {
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        gsap.fromTo(el, { y: Number(el.dataset.drift) }, { y: -Number(el.dataset.drift), ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
  }, { scope: root });
  return (
    <section ref={root} className={`mom${plain ? " is-plain" : ""}`}>
      {!plain && <Drip color="var(--leaf)" flip />}
      <div className="wrap mom-grid">
        <div className="mom-text">
          <h2>Se toma, se muerde, explota</h2>
          <p>Dango japonés sobre espuma de queso, mochi que se estira para dipear y popping que revienta en la boca. Acá la bebida también se mastica.</p>
          <a className="btn btn-leaf" href="/carta">Ver la carta</a>
        </div>
        <figure className="m1" data-drift="60"><Loop name="chocomanjar" label="Sagú Chocomanjar servido con cubos de chocolate" /><figcaption>Sagú Chocomanjar</figcaption></figure>
        <figure className="m2" data-drift="-40"><Image src="/img/foto-dango.webp" alt="Bubble Dango con espuma de queso y brochetas de dango" width={943} height={993} sizes="(max-width: 720px) 92vw, 36vw" /><figcaption>Bubble Dango</figcaption></figure>
        <figure className="m3" data-drift="30"><Image src="/img/foto-mochi.webp" alt="Mochi Bites estirándose sobre la crema para dipear" width={480} height={853} sizes="(max-width: 720px) 46vw, 24vw" /><figcaption>Mochi Bites</figcaption></figure>
        <figure className="m4" data-drift="80"><Loop name="frutos" label="Sagú Frutos Rojos con frutillas y leche salpicando" /><figcaption>Sagú Frutos Rojos</figcaption></figure>
      </div>
    </section>
  );
}
