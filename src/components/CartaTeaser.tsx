import { menu, menuTotal } from "@/lib/data";
import CartaTiles from "./CartaTiles";
import Drip from "./Drip";
import { Arrow } from "./Icons";

export default function CartaTeaser() {
  return (
    <section id="carta" className="carta is-teaser">
      <Drip color="var(--black)" flip />
      <div className="wrap">
        <div className="teaser-head">
          <h2>¿Qué se te antoja hoy?</h2>
          <p>Hay {menuTotal} opciones en {menu.length} categorías. Tocá una y mirá todo lo que trae.</p>
        </div>
        <CartaTiles />
        <a className="btn btn-black teaser-go" href="/carta">Ver las {menuTotal} opciones <Arrow /></a>
      </div>
    </section>
  );
}
