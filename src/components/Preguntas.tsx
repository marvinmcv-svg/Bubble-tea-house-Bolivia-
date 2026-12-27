import { builder, site } from "@/lib/data";
import Drip from "./Drip";
import { Plus } from "./Icons";

const leches = builder.leche.filter((l) => l.id !== "entera").map((l) => `${l.n.toLowerCase()}${l.plus ? ` (+Bs ${l.plus})` : ""}`);

const faq = [
  ["¿Qué son las bobas, el popping y el sagú?", "Las bobas son perlitas suaves en caramelo de la casa. El popping explota con jugo de fruta en la boca. El sagú son perlitas más chicas, para nuestros postres tomables."],
  ["¿Tienen opciones sin lactosa?", `Sí. Podés pedir tu bebida con leche ${leches.join(", ")}.`],
  ["¿Puedo pedir menos azúcar?", "Claro: con dulzor normal, a la mitad, sin azúcar o con estevia. Elegilo al armar tu vaso o decilo en el mensaje."],
  ["¿Hay algo sin cafeína?", "El Rooibos, suave y afrutado, va sin cafeína. Lo servimos frío o caliente, con cream cheese."],
  ["Tengo una alergia o soy celíaco, ¿qué hago?", "Contanos antes de pedir. El equipo te confirma por WhatsApp qué podés tomar."],
  ["¿Cómo reservo una mesa o un cumple?", "Desde Pedir o reservar: elegís el día, la hora y cuántos son, y el mensaje sale listo por WhatsApp. La reserva queda en firme cuando te respondemos."],
  ["¿Hacen delivery?", `Varios productos están en PedidosYa. Para el resto, escribinos al ${site.phoneLabel} y lo coordinamos.`],
];

export default function Preguntas() {
  return (
    <section className="faq">
      <Drip color="var(--black)" />
      <div className="wrap faq-grid">
        <h2>Lo que nos preguntan siempre</h2>
        <div>
          {faq.map(([q, a]) => <details key={q}><summary>{q}<Plus /></summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  );
}
