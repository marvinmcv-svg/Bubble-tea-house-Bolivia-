"use client";
import { useState, type CSSProperties } from "react";
import { builder, type Choice } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Arrow, Check, Plus } from "./Icons";
import Vaso from "./Vaso";

type Single = "leche" | "topping" | "temperatura" | "hielo" | "dulzor";
const groups: [Single, string][] = [["topping", "Lo que se mastica"], ["leche", "Leche"], ["temperatura", "Temperatura"], ["hielo", "Hielo"], ["dulzor", "Dulzor"]];

export default function Builder() {
  const [base, setBase] = useState(builder.base[4]);
  const [pick, setPick] = useState<Record<Single, string>>({ leche: "entera", topping: "bobas", temperatura: "frio", hielo: "normal", dulzor: "100" });
  const [extras, setExtras] = useState<string[]>([]);
  const [added, setAdded] = useState(false);
  const { add, count } = useStore();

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
    <section id="arma" className="arma">
      <div className="wrap arma-grid">
        <div className="arma-stage">
          <Vaso base={base.id} {...pick} extras={extras} label={`Tu vaso: ${base.n}, ${label("topping").toLowerCase()}, ${label("temperatura").toLowerCase()}${extras.length ? `, con ${extras.map((id) => builder.extras.find((x) => x.id === id)!.n.toLowerCase()).join(", ")}` : ""}`} />
        </div>
        <div className="arma-form">
          <h1>Armá el tuyo</h1>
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
          {count > 0 && <a className="link arma-next" href="/pedir">Ver tu pedido ({count}) <Arrow /></a>}
        </div>
      </div>
    </section>
  );
}
