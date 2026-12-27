import Image from "next/image";
import { countOf, menu } from "@/lib/data";

/** Toda la carta de un vistazo: una foto por categoría con cuántas opciones tiene. */
export default function CartaTiles({ compact }: { compact?: boolean }) {
  return (
    <ul className={`tiles${compact ? " is-compact" : ""}`}>
      {menu.map((m) => (
        <li key={m.id}>
          <a href={`${compact ? "" : "/carta"}#${m.id}`}>
            <Image src={m.photo} alt="" width={1010} height={982} sizes="(max-width: 720px) 46vw, 30vw" />
            <span><strong>{m.label}</strong><small>{countOf(m)} opciones</small></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
