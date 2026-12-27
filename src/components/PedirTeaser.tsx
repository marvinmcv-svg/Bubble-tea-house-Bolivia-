import Drip from "./Drip";
import { Arrow, Cup, Party, Table } from "./Icons";

const ways = [
  ["pedido", "Pedido para recoger", "Elegís, mandás y pasás a buscarlo.", Cup],
  ["mesa", "Reservar mesa", "Decinos el día, la hora y cuántos son.", Table],
  ["evento", "Cumple o evento", "Contanos qué festejás y lo armamos.", Party],
] as const;

export default function PedirTeaser() {
  return (
    <section id="pedir" className="pedir is-teaser">
      <Drip color="var(--mist)" />
      <div className="wrap">
        <h2>Pedí o reservá en un mensaje</h2>
        <ul className="ways">
          {ways.map(([k, t, d, Icon]) => (
            <li key={k}><a href={`/pedir?tipo=${k}`}><Icon width={34} height={34} /><strong>{t}</strong><span>{d}</span><Arrow /></a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
