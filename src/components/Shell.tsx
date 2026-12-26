"use client";
import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { StoreProvider } from "@/lib/store";
import Nav from "./Nav";
import OrderBar from "./OrderBar";
import Perla from "./Perla";

export default function Shell({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    const l = new Lenis({ lerp: 0.11, anchors: true });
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
  return (
    <StoreProvider>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <Nav />
      <main id="contenido">{children}</main>
      <OrderBar />
      <Perla />
    </StoreProvider>
  );
}
