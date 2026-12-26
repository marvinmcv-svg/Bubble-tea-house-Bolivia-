import { site } from "./data.ts";
import { longDate } from "./horario.ts";

export type Line = { key: string; name: string; detail?: string; price: number | null; qty: number };
export type Kind = "pedido" | "mesa" | "evento" | "consulta";
export type Lead = { kind: Kind; name: string; note: string; day: string; time: string; people: number; items: Line[] };

export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export function total(items: Line[]) {
  return {
    sum: items.reduce((a, i) => a + (i.price ?? 0) * i.qty, 0),
    pending: items.some((i) => i.price === null),
  };
}

export function totalLabel(items: Line[]) {
  const { sum, pending } = total(items);
  if (!sum) return "Precio a confirmar";
  return `Bs ${sum}${pending ? " + ítems a confirmar" : ""}`;
}

export function composeMessage(l: Lead): string {
  const who = l.name.trim();
  const out = [`¡Hola, Bubble Tea House! 🧋${who ? ` Soy ${who}.` : ""}`, ""];
  const when = l.day ? `${longDate(l.day)}${l.time ? `, ${l.time}` : ""}` : l.time;
  if (l.kind === "pedido") {
    out.push("*Quiero hacer un pedido para recoger:*");
    if (!l.items.length) out.push("• (elegí tus bebidas de la carta)");
    for (const i of l.items) out.push(`• ${i.qty} × ${i.name}${i.detail ? ` (${i.detail})` : ""}: ${i.price === null ? "consultar precio" : `Bs ${i.price * i.qty}`}`);
    out.push("", `*Total estimado:* ${totalLabel(l.items)}`, `*Recojo:* ${when || "lo antes posible"}`);
  } else if (l.kind === "mesa") {
    out.push("*Quiero reservar una mesa:*", `• Cuándo: ${when}`, `• Personas: ${l.people}`);
  } else if (l.kind === "evento") {
    out.push("*Quiero organizar un cumple o evento:*", `• Cuándo: ${when}`, `• Personas: ${l.people}`);
  } else {
    out.push("*Tengo una consulta:*");
  }
  if (l.note.trim()) out.push(l.kind === "consulta" ? l.note.trim() : `*Nota:* ${l.note.trim()}`);
  if (l.kind !== "consulta") out.push("", "¿Me confirman, por favor?");
  return out.join("\n");
}
