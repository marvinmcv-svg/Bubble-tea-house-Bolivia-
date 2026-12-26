"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { builder, type Choice } from "@/lib/data";
import { MOTION } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import type { CupScene } from "@/three/cup";
import Drip from "./Drip";
import { Check, Plus } from "./Icons";

type Single = "leche" | "topping" | "temperatura" | "hielo" | "dulzor";
const groups: [Single, string][] = [["topping", "Lo que se mastica"], ["leche", "Leche"], ["temperatura", "Temperatura"], ["hielo", "Hielo"], ["dulzor", "Dulzor"]];

export default function Builder() {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CupScene | null>(null);
  const [base, setBase] = useState(builder.base[4]);
  const [pick, setPick] = useState<Record<Single, string>>({ leche: "entera", topping: "bobas", temperatura: "frio", hielo: "normal", dulzor: "100" });
  const [extras, setExtras] = useState<string[]>([]);
  const [added, setAdded] = useState(false);
  const [failed, setFailed] = useState(false);
  const { add } = useStore();

  const recipe = useMemo(() => ({ low: base.low, high: base.high, topping: pick.topping, temperatura: pick.temperatura, hielo: pick.hielo, extras }), [base, pick.topping, pick.temperatura, pick.hielo, extras]);
  const latest = useRef(recipe);
  latest.current = recipe;

  useEffect(() => {
    let dead = false;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return scene.current?.stop();
      if (!scene.current) {
        try {
          const { CupScene } = await import("@/three/cup");
          if (dead || scene.current) return;
          scene.current = new CupScene(canvas.current!, !matchMedia(MOTION).matches);
          scene.current.update(latest.current);
        } catch {
          return setFailed(true);
        }
      }
      scene.current.start();
    }, { rootMargin: "300px" });
    io.observe(host.current!);
    return () => { dead = true; io.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { scene.current?.update(recipe); }, [recipe]);

  const price = base.p + (builder.leche.find((x) => x.id === pick.leche)?.plus ?? 0) + extras.reduce((a, id) => a + (builder.extras.find((x) => x.id === id)?.plus ?? 0), 0);
  const label = (g: Single) => builder[g].find((x) => x.id === pick[g])!.n;
  const hot = pick.temperatura === "caliente";

  const submit = () => {
    const parts = [label("topping"), `leche ${label("leche").toLowerCase()}`, label("temperatura").toLowerCase()];
    if (!hot && pick.hielo !== "normal") parts.push(pick.hielo === "sin" ? "sin hielo" : "menos hielo");
    if (pick.dulzor !== "100") parts.push(pick.dulzor === "50" ? "mitad de azúcar" : pick.dulzor === "0" ? "sin azúcar" : "con estevia");
    for (const id of extras) parts.push(`extra ${builder.extras.find((x) => x.id === id)!.n.toLowerCase()}`);
    const detail = parts.join(", ");
    add({ key: `mio-${base.id}-${detail}`, name: `${base.n} a mi gusto`, detail, price });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section id="arma" ref={host} className="arma">
      <Drip color="var(--mist)" />
      <div className="wrap arma-grid">
        <div className="arma-stage">
          <canvas ref={canvas} aria-label="Vista del vaso que estás armando. Arrastrá para girarlo." role="img" />
          {failed && <p>Tu navegador no puede mostrar el vaso en 3D, pero podés armarlo igual.</p>}
        </div>
        <div className="arma-form">
          <h2>Armá el tuyo</h2>
          <fieldset>
            <legend>Sabor</legend>
            <div className="swatches">
              {builder.base.map((b) => (
                <label key={b.id} style={{ "--lo": b.low, "--hi": b.high } as CSSProperties}>
                  <input type="radio" name="base" checked={b.id === base.id} onChange={() => setBase(b)} />
                  <i aria-hidden="true" /><span>{b.n}<small>Bs {b.p}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          {groups.map(([g, title]) => (
            <fieldset key={g} disabled={g === "hielo" && hot}>
              <legend>{title}</legend>
              <div className="pills">
                {builder[g].map((o: Choice) => (
                  <label key={o.id}><input type="radio" name={g} checked={pick[g] === o.id} onChange={() => setPick({ ...pick, [g]: o.id })} /><span>{o.n}{o.plus ? <small>+{o.plus}</small> : null}</span></label>
                ))}
              </div>
            </fieldset>
          ))}
          <fieldset>
            <legend>Extras</legend>
            <div className="pills">
              {builder.extras.map((o) => (
                <label key={o.id}><input type="checkbox" checked={extras.includes(o.id)} onChange={() => setExtras(extras.includes(o.id) ? extras.filter((x) => x !== o.id) : [...extras, o.id])} /><span>{o.n}<small>+{o.plus}</small></span></label>
              ))}
            </div>
          </fieldset>
          <div className="arma-total">
            <output aria-live="polite">Bs {price}</output>
            <button type="button" className="btn btn-black" onClick={submit}>{added ? <><Check /> Sumado</> : <><Plus /> Sumar al pedido</>}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
