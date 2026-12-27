"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, MOTION } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { totalLabel } from "@/lib/whatsapp";
import { Cup } from "./Icons";

export default function OrderBar() {
  const { items, count, setKind, chat } = useStore();
  const ref = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  const prev = useRef(count);
  const [busy, setBusy] = useState(false); // donde la barra taparía otros controles

  useEffect(() => {
    if (count > prev.current && ref.current && matchMedia(MOTION).matches)
      gsap.fromTo(ref.current, { scaleX: 1.08, scaleY: 0.9 }, { scaleX: 1, scaleY: 1, duration: 0.7, ease: "expo.out", overwrite: true });
    prev.current = count;
  }, [count]);
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setBusy(seen.size > 0);
    }, { rootMargin: "-20% 0px -20% 0px" });
    setBusy(false);
    if (matchMedia("(max-width: 720px)").matches) document.querySelectorAll("#inicio").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  const show = count > 0 && !busy && !chat && path !== "/pedir" && path !== "/arma-el-tuyo";
  useEffect(() => { document.body.dataset.bar = show ? "on" : "off"; }, [show]);
  return (
    <a href="/pedir" className={`bar${show ? " is-on" : ""}`} tabIndex={show ? 0 : -1} aria-hidden={!show} onClick={() => setKind("pedido")}>
      <span ref={ref} className="bar-in"><span className="bar-n"><Cup />{count}</span><span>{totalLabel(items)}</span><b>Pedir</b></span>
    </a>
  );
}
