"use client";
import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/gsap";

/**
 * Video mudo que solo se descarga y corre cuando está en pantalla.
 * Se baja entero (pesan menos de 1 MB) porque Safari exige pedidos por rango y los archivos estáticos de Workers no los responden.
 */
export default function Loop({ name, label }: { name: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    const file = `/video/${name}.mp4`;
    const auto = matchMedia(MOTION).matches;
    const abort = new AbortController();
    let url = "";
    let asked = false;
    let visible = false;
    v.controls = !auto;

    const load = async () => {
      asked = true;
      try {
        const r = await fetch(file, { signal: abort.signal });
        if (!r.ok) throw new Error(String(r.status));
        url = URL.createObjectURL(await r.blob());
        if (abort.signal.aborted) return URL.revokeObjectURL(url);
        v.src = url;
      } catch {
        if (abort.signal.aborted) return;
        v.src = file;
      }
      if (auto && visible) v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !asked) load();
      else if (auto && visible && v.src) v.play().catch(() => {});
      else if (!visible) v.pause();
    }, { rootMargin: "200px" });
    io.observe(v);
    return () => {
      abort.abort();
      io.disconnect();
      if (url) URL.revokeObjectURL(url);
    };
  }, [name]);
  return <video ref={ref} poster={`/video/${name}.jpg`} muted loop playsInline preload="none" aria-label={label} />;
}
