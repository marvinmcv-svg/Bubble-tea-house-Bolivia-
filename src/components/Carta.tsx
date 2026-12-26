"use client";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { menu, priceLabel } from "@/lib/data";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import Drip from "./Drip";
import { Check, Plus } from "./Icons";

export default function Carta() {
  const root = useRef<HTMLElement>(null);
  const [t, setT] = useState(0);
  const { add, items } = useStore();
  const tab = menu[t];

  useGSAP(() => {
    ScrollTrigger.refresh();
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.fromTo(".carta-photo img", { clipPath: "circle(0% at 50% 100%)", scale: 1.15 }, { clipPath: "circle(145% at 50% 100%)", scale: 1, duration: 1.1, ease: "expo.out" });
    });
  }, { scope: root, dependencies: [t], revertOnUpdate: true });

  const keys = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (t + d + menu.length) % menu.length;
    setT(n);
    document.getElementById(`tab-${menu[n].id}`)?.focus();
  };

  return (
    <section id="carta" ref={root} className="carta">
      <Drip color="var(--black)" flip />
      <div className="wrap">
        <h2>¿Qué se te antoja hoy?</h2>
        <div className="tabs" role="tablist" aria-label="Categorías de la carta" onKeyDown={keys}>
          {menu.map((m, n) => (
            <button key={m.id} id={`tab-${m.id}`} role="tab" type="button" aria-selected={n === t} aria-controls="carta-panel" tabIndex={n === t ? 0 : -1} onClick={() => setT(n)}>{m.label}</button>
          ))}
        </div>
        <div className="carta-grid" id="carta-panel" role="tabpanel" aria-labelledby={`tab-${tab.id}`}>
          <div className="carta-photo"><Image key={tab.id} src={tab.photo} alt={tab.alt} width={1010} height={982} sizes="(max-width: 900px) 92vw, 40vw" /></div>
          <div className="carta-lists">
            {tab.groups.map((g) => (
              <div key={g.title} className="carta-group">
                <h3>{g.title}</h3>
                {g.note && <p className="note">{g.note}</p>}
                <ul>
                  {g.items.map((it) => {
                    const inCart = items.find((x) => x.key === it.id);
                    const full = g.title === "Mochi Bites" || g.title === "Sparkling Tea" ? `${g.title} ${it.n}` : it.n;
                    return (
                      <li key={it.id}>
                        <span className="it-name">{it.n}{it.d && <small>{it.d}</small>}</span>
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
          </div>
        </div>
        <p className="carta-foot"><Check /> Con estevia, sin azúcar o con leche vegetal: pedilo como te guste. El total final te lo confirmamos por WhatsApp.</p>
      </div>
    </section>
  );
}
