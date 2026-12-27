"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

export type Receta = { base: string; topping: string; temperatura: string; hielo: string; extras: string[] };

const src = (n: string) => `/img/vaso/${n}.webp`;

/** Una capa de foto que entra cayendo dentro del vaso. */
function Capa({ name, className = "", soft }: { name: string; className?: string; soft?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(ref.current, { yPercent: soft ? -7 : -26, autoAlpha: 0, duration: soft ? 0.6 : 0.95, ease: soft ? "back.out(2)" : "bounce.out" });
    });
  }, { scope: ref });
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src(name)} alt="" width={644} height={1180} draggable={false} className={className} />;
}

/** El vaso que se arma: fotos recortadas y apiladas, de atrás hacia adelante. */
export default function Vaso({ base, topping, temperatura, hielo, extras, label }: Receta & { label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const pour = useRef<HTMLImageElement>(null);
  const [under, setUnder] = useState(base); // lo que había antes de servir
  const has = (x: string) => extras.includes(x);
  const hot = temperatura === "caliente";

  // Se sirve de abajo hacia arriba, recién cuando la foto está lista.
  useEffect(() => {
    const el = pour.current!;
    if (!matchMedia(MOTION).matches) { setUnder(base); return; }
    let dead = false;
    el.style.clipPath = "inset(100% 0 0 0)";
    el.decode().catch(() => {}).then(() => {
      if (dead) return;
      gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut", onComplete: () => setUnder(base) });
    });
    return () => { dead = true; gsap.killTweensOf(el); };
  }, [base]);

  // El vaso acusa cada cambio.
  const first = useRef(true);
  const sig = [topping, temperatura, hielo, ...extras].join();
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (matchMedia(MOTION).matches) gsap.fromTo(root.current, { scaleX: 1.035, scaleY: 0.965 }, { scaleX: 1, scaleY: 1, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: true });
  }, [sig]);

  /* eslint-disable @next/next/no-img-element */
  return (
    <div ref={root} className="vaso" role="img" aria-label={label}>
      <img src={src("vidrio")} alt="" width={644} height={1180} draggable={false} />
      <img src={src(`liq-${under}`)} alt="" width={644} height={1180} draggable={false} />
      <img ref={pour} src={src(`liq-${base}`)} alt="" width={644} height={1180} draggable={false} />
      {temperatura === "frappe" && <Capa name="frappe" soft />}
      <Capa key={topping} name={topping} />
      {["bobas", "popping", "gellys"].filter((t) => has(`x-${t}`)).map((t, n) => <Capa key={t} name={t} className={`mas mas-${n}`} />)}
      {has("x-brulee") && <Capa name="brulee" soft />}
      {has("x-cheese") && <Capa name="cheese" soft />}
      {!hot && hielo !== "sin" && temperatura !== "frappe" && <Capa key={hielo} name="hielo" soft className={hielo === "menos" ? "poco" : ""} />}
      {has("x-chantilly") && <Capa name="chantilly" soft />}
      {has("x-oreo") && <Capa name="oreo" soft />}
      <img src={src("cascara")} alt="" width={644} height={1180} draggable={false} />
      {hot && <span className="vapor" aria-hidden="true"><i /><i /><i /></span>}
    </div>
  );
}
