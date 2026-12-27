import Carta from "@/components/Carta";
import Footer from "@/components/Footer";
import { menuTotal } from "@/lib/data";
import { meta } from "@/lib/meta";

export const metadata = meta("/carta", "Carta y precios", `Las ${menuTotal} opciones de la carta con precios en bolivianos: milk tea, matcha, sabores de temporada, FruiTea, café con bobas, mochi y croffles.`);

export default function Page() {
  return <><Carta /><Footer from="var(--mist)" /></>;
}
