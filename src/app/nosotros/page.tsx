import Image from "next/image";
import Drip from "@/components/Drip";
import Footer from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import Momentos from "@/components/Momentos";
import PedirTeaser from "@/components/PedirTeaser";
import { menuTotal } from "@/lib/data";
import { meta } from "@/lib/meta";

export const metadata = meta("/nosotros", "La casa", "Bubble Tea House prepara bubble tea en Santa Cruz de la Sierra desde 2019: té natural, fruta de acá y bobas en caramelo de la casa.");

export default function Page() {
  return (
    <>
      <section className="casa">
        <div className="wrap casa-grid">
          <div>
            <h1>La casa del bubble tea en Santa Cruz</h1>
            <p className="casa-lead">Desde 2019 preparamos bebidas a base de té natural, crema o fruta, con bobas suaves en caramelo de la casa.</p>
            <a className="btn btn-black" href="/visitanos">Vení a conocernos <Arrow /></a>
          </div>
          <Image src="/img/foto-verano.webp" alt="Tres bubble teas de verano brindando bajo las palmeras" width={1010} height={982} priority sizes="(max-width: 1080px) 92vw, 46vw" />
        </div>
      </section>
      <section className="story">
        <Drip color="var(--leaf)" flip />
        <div className="wrap">
          <article>
            <Image src="/img/foto-tailandes.webp" alt="Bubble tea tailandés naranja con bobas" width={1010} height={982} sizes="(max-width: 1080px) 92vw, 44vw" />
            <div><h2>Té de medio mundo</h2><p>Jazmín de Taiwán, Thai de Tailandia, Chai de la India, matcha japonés y butterfly pea, la flor azul de Vietnam. Todos en Bs 25.</p><a className="link" href="/carta#milk-tea">Ver milk tea y matcha <Arrow /></a></div>
          </article>
          <article>
            <Image src="/img/foto-griego.webp" alt="Bubble tea de yogur griego con frutos rojos y bobas" width={1010} height={982} sizes="(max-width: 1080px) 92vw, 44vw" />
            <div><h2>Con lo más camba del verano</h2><p>Achachairú con popping de maracuyá, açaí amazónico y sandía con coco: sabores de temporada para el calorcito cruceño.</p><a className="link" href="/carta#temporada">Ver los de temporada <Arrow /></a></div>
          </article>
          <article>
            <Image src="/img/foto-cafe.webp" alt="Expreso Latte frío con caramelo y bobas" width={1010} height={982} sizes="(max-width: 1080px) 92vw, 44vw" />
            <div><h2>Y si no sos de té, también</h2><p>Café con bobas, frutales con popping, mochi para dipear, croffles y paninis. En total son {menuTotal} opciones.</p><a className="link" href="/carta">Ver toda la carta <Arrow /></a></div>
          </article>
        </div>
      </section>
      <Momentos plain />
      <PedirTeaser />
      <Footer from="var(--pink)" />
    </>
  );
}
