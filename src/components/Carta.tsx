"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { countOf, flavours, menu, menuTotal, priceLabel } from "@/lib/data";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import CartaTiles from "./CartaTiles";
import { Check, Plus } from "./Icons";

const seasonal = new Set(flavours.map((f) => f.id));

export default function Carta() {
  const root = useRef<HTMLElement>(null);
  const pills = useRef<HTMLElement>(null);
  const [t, setT] = useState(0);
  const { add, items } = useStore();
  const tab = menu[t];

  // La categoría que cruza el tercio superior de la pantalla es la activa.
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) setT(menu.findIndex((m) => m.id === e.target.id));
    }), { rootMargin: "-32% 0px -67% 0px" });
    root.current!.querySelectorAll(".cat").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const box = pills.current!;
    const on = box.children[t] as HTMLElement;
    box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: matchMedia(MOTION).matches ? "smooth" : "auto" });
  }, [t]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and (min-width: 1081px)`, () => {
      gsap.fromTo(".carta-photo img", { clipPath: "circle(0% at 50% 100%)", scale: 1.15 }, { clipPath: "circle(145% at 50% 100%)", scale: 1, duration: 1.1, ease: "expo.out" });
    });
  }, { scope: root, dependencies: [t], revertOnUpdate: true });

  return (
    <section id="carta" ref={root} className="carta">
      <div className="wrap">
        <h1>¿Qué se te antoja hoy?</h1>
        <p className="carta-lead">{menuTotal} opciones en {menu.length} categorías: bubble tea, café, frutales y algo rico para comer.</p>
        <CartaTiles compact />
      </div>
      <div className="cats">
        <nav ref={pills} aria-label="Categorías de la carta">
          {menu.map((m, n) => (
            <a key={m.id} href={`#${m.id}`} aria-current={n === t ? "true" : undefined}>
              <Image src={m.photo} alt="" width={40} height={40} />{m.label}<small>{countOf(m)}</small>
            </a>
          ))}
        </nav>
      </div>
      <div className="wrap carta-grid">
        <div className="carta-photo"><Image key={tab.id} src={tab.photo} alt={tab.alt} width={1010} height={982} sizes="40vw" /></div>
        <div className="carta-lists">
          {menu.map((m) => (
            <section key={m.id} id={m.id} className="cat" aria-labelledby={`t-${m.id}`}>
              <div className="cat-head">
                <Image src={m.photo} alt="" width={1010} height={982} sizes="92vw" />
                <h2 id={`t-${m.id}`}>{m.label}</h2>
              </div>
              {m.groups.map((g) => (
                <div key={g.title} className="carta-group">
                  {g.title !== m.label && <h3>{g.title}</h3>}
                  {g.note && <p className="note">{g.note}</p>}
                  <ul>
                    {g.items.map((it) => {
                      const inCart = items.find((x) => x.key === it.id);
                      const full = g.title === "Mochi Bites" || g.title === "Sparkling Tea" ? `${g.title} ${it.n}` : it.n;
                      return (
                        <li key={it.id}>
                          <span className="it-name">{seasonal.has(it.id) ? <a href={`/sabores/${it.id}`}>{it.n}</a> : it.n}{it.d && <small>{it.d}</small>}</span>
                          <span className="it-price">{priceLabel(it.p)}</span>
                          <button type="button" className={inCart ? "is-in" : ""} aria-label={`Sumar ${full} al pedido${inCart ? `, ya tenés ${inCart.qty}` : ""}`} onClick={() => add({ key: it.id, name: full, price: it.p })}>
                            {inCart ? <b>{inCart.qty}</b> : <Plus />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </section>
          ))}
          <p className="carta-foot"><Check /> Con estevia, sin azúcar o con leche vegetal: pedilo como te guste. El total final te lo confirmamos por WhatsApp.</p>
        </div>
      </div>
    </section>
  );
}
