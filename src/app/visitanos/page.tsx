import Footer from "@/components/Footer";
import Preguntas from "@/components/Preguntas";
import Visita from "@/components/Visita";
import { site } from "@/lib/data";
import { meta } from "@/lib/meta";

export const metadata = meta("/visitanos", "Visitanos", `${site.address}, Santa Cruz de la Sierra. Martes a domingo de 9:00 a 21:00. Cómo llegar, horarios y preguntas frecuentes.`);

export default function Page() {
  return <><Visita page /><Preguntas /><Footer from="var(--mist)" /></>;
}
