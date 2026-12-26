"use client";
import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/gsap";

/** Video mudo que solo se descarga y corre cuando está en pantalla. */
export default function Loop({ name, label }: { name: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (!matchMedia(MOTION).matches) { v.controls = true; return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: "120px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={`/video/${name}.mp4`} poster={`/video/${name}.jpg`} muted loop playsInline preload="none" aria-label={label} />;
}
