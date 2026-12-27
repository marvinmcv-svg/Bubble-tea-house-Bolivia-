"use client";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { StoreProvider } from "@/lib/store";
import Nav from "./Nav";
import OrderBar from "./OrderBar";
import Perla from "./Perla";

export default function Shell({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const going = useRef<{ hash: string; bail: number } | null>(null);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    const l = new Lenis({ lerp: 0.11, anchors: { offset: -96 } });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // Cambiar de página: el té cae, tapa la pantalla y destapa la página nueva.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
      if (a.pathname === location.pathname) {
        if (!a.hash) { e.preventDefault(); if (lenis.current) lenis.current.scrollTo(0); else scrollTo(0, 0); }
        return;
      }
      e.preventDefault();
      if (going.current) return;
      const href = a.pathname + a.search + a.hash;
      // Si la navegación interna no llega, carga completa.
      going.current = { hash: a.hash, bail: window.setTimeout(() => location.assign(href), 5000) };
      const leave = () => router.push(href, { scroll: false });
      if (!matchMedia(MOTION).matches) return leave();
      router.prefetch(href);
      gsap.fromTo(curtain.current, { yPercent: -125, visibility: "visible" }, { yPercent: 0, duration: 0.55, ease: "power3.inOut", onComplete: leave });
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [router]);

  useEffect(() => {
    const g = going.current;
    if (!g) return;
    going.current = null;
    clearTimeout(g.bail);
    const target = g.hash ? document.getElementById(g.hash.slice(1)) : null;
    const top = target ? target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop) : 0;
    lenis.current?.resize();
    if (lenis.current) lenis.current.scrollTo(top, { immediate: true, force: true });
    else scrollTo({ top, behavior: "instant" });
    ScrollTrigger.refresh();
    document.getElementById("contenido")?.focus({ preventScroll: true });
    if (matchMedia(MOTION).matches) gsap.to(curtain.current, { yPercent: 125, duration: 0.7, delay: 0.12, ease: "power3.inOut", onComplete: () => { gsap.set(curtain.current, { visibility: "hidden" }); } });
  }, [path]);

  return (
    <StoreProvider>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <Nav />
      <main id="contenido" tabIndex={-1}>{children}</main>
      <OrderBar />
      <Perla />
      <div ref={curtain} className="curtain" aria-hidden="true">
        <Image src="/img/logo.webp" alt="" width={150} height={150} />
        <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMin slice"><path fill="currentColor" d="M0 0H1600V34C1572 34 1566 62 1562 92C1558 122 1524 122 1520 92C1516 60 1500 44 1468 44C1424 44 1420 84 1416 128C1411 176 1362 176 1357 128C1352 82 1340 40 1290 40C1246 40 1240 58 1236 76C1231 98 1199 98 1194 76C1189 54 1160 36 1118 40C1070 44 1070 96 1066 146C1062 196 1010 196 1005 146C1000 98 996 46 946 42C902 38 898 66 893 88C888 112 854 112 849 88C843 62 816 40 770 42C722 44 722 78 718 112C713 152 668 152 663 112C658 74 640 44 596 42C556 40 552 56 547 70C541 88 512 88 506 70C500 52 476 38 436 42C392 46 392 92 387 138C382 188 330 188 325 138C320 92 316 46 270 42C230 38 226 60 221 82C216 106 182 106 177 82C172 58 152 40 116 42C78 44 78 74 73 102C68 134 28 134 23 102C18 70 16 36 0 34Z" /></svg>
      </div>
    </StoreProvider>
  );
}
