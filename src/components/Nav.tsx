"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { pages } from "@/lib/data";
import { ScrollTrigger } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { Close, Cup } from "./Icons";

export default function Nav() {
  const { count, setKind } = useStore();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => setHidden(s.direction === 1 && s.scroll() > 160) });
    setHidden(false);
    setOpen(false);
    return () => st.kill();
  }, [path]);
  useEffect(() => { document.body.dataset.nav = hidden && !open ? "off" : "on"; }, [hidden, open]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className={`nav${hidden && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}>
      <div className="nav-bar">
        <a href="/" className="nav-logo" aria-label="Bubble Tea House, inicio" onClick={() => setOpen(false)}>
          <Image src="/img/logo.webp" alt="" width={64} height={64} priority />
          <span>Bubble Tea House</span>
        </a>
        <nav id="menu-principal" aria-label="Principal">
          {pages.map(([h, t]) => <a key={h} href={h} aria-current={path === h ? "page" : undefined} onClick={() => setOpen(false)}>{t}</a>)}
        </nav>
        <a href="/pedir" className="btn btn-leaf nav-cta" onClick={() => setOpen(false)}>Pedir o reservar</a>
        {count > 0 && <a href="/pedir" className="nav-cart" aria-label={`Ver tu pedido, ${count} ${count === 1 ? "producto" : "productos"}`} onClick={() => { setKind("pedido"); setOpen(false); }}><Cup />{count}</a>}
        <button ref={btn} type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu-principal" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>
          {open ? <Close /> : <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>}
        </button>
      </div>
    </header>
  );
}
