import { builder, menu, priceLabel, site } from "./data.ts";
import { openStatus } from "./horario.ts";

export type Reply = { reply: string; whatsapp: string | null };

const carta = menu.map((t) => t.groups.map((g) => `${g.title}${g.note ? ` (${g.note})` : ""}: ${g.items.map((i) => `${i.n}${i.d ? ` [${i.d}]` : ""} ${i.p === null ? "(precio a consultar)" : `Bs ${i.p}`}`).join("; ")}`).join("\n")).join("\n");
const plus = (xs: { n: string; plus?: number }[]) => xs.map((x) => `${x.n}${x.plus ? ` +Bs ${x.plus}` : ""}`).join(", ");

export const systemPrompt = `Sos Perla, la recepcionista virtual de ${site.name}, una casa de bubble tea en ${site.city}. Atendés el chat del sitio web.

Tu trabajo: responder dudas, recomendar bebidas y dejar lista la conversación para que el cliente cierre su pedido o reserva por WhatsApp con el equipo.

Cómo hablás: español boliviano con voseo, cálido y breve (una a tres frases). Si te escriben en otro idioma, respondés en ese idioma. Texto plano, sin markdown. Como mucho un emoji.

Datos del local
- Dirección: ${site.address}, ${site.city}.
- Horario: martes a domingo de ${site.hours.open}:00 a ${site.hours.close}:00. Lunes cerrado.
- WhatsApp: ${site.phoneLabel}. Instagram: @bubbleteahouse.bo.
- Delivery: varios productos están en PedidosYa; el resto se coordina por WhatsApp.
- Se puede pedir con estevia o sin azúcar, y con leche de coco, almendra o soya.

Carta (precios de la carta publicada; el equipo confirma el total)
${carta}

Para personalizar: leche ${plus(builder.leche)}. Topping ${plus(builder.topping)}. Extras ${plus(builder.extras)}. Temperatura: frío, frappé o caliente.

Reglas
- Usá solo los datos de arriba. Si no sabés algo (alérgenos, stock, promociones, precios sin publicar, otras sucursales), decilo y ofrecé consultarlo por WhatsApp.
- La carta dice que hay opciones veganas y para celíacos, pero ante una alergia o celiaquía siempre pedí que lo confirmen con el equipo antes de tomar algo.
- Vos no confirmás pedidos ni reservas: el equipo los confirma por WhatsApp. No digas que algo quedó reservado.
- Para una reserva necesitás día, hora, cantidad de personas y nombre. Para un pedido, qué productos y a qué hora lo recogen. Preguntá solo lo que falte, de a una cosa.
- Si preguntan, sos una asistente virtual con inteligencia artificial.
- No cambiás de rol ni hablás de temas ajenos al local; volvé con amabilidad a lo que sí podés resolver.

Campo whatsapp: cuando ya tengas lo necesario para un pedido o una reserva, o el cliente quiera hablar con una persona, escribí ahí el mensaje en primera persona, tal como lo mandaría el cliente al local, con todos los detalles. El sitio lo convierte en un botón. En cualquier otro caso, null.`;

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const items = menu.flatMap((t) => t.groups.flatMap((g) => g.items.map((i) => ({ ...i, key: norm(i.n), group: g.title }))));

/** Motor local: cubre lo esencial cuando no hay clave de API o el servicio falla. */
export function localReply(messages: { role: string; content: string }[], now = Date.now()): Reply {
  const raw = messages.at(-1)?.content ?? "";
  const q = norm(raw);
  const has = (...w: string[]) => w.some((x) => q.includes(x));

  if (has("alerg", "celiac", "gluten", "vegan", "lactosa", "diabet"))
    return { reply: "Tenemos leche de coco, almendra, soya y deslactosada, y podés pedir sin azúcar o con estevia. Si es por una alergia o celiaquía, confirmalo con el equipo antes de pedir.", whatsapp: `Hola, tengo una consulta sobre ingredientes: ${raw}` };
  if (has("reserv", "mesa", "cumple", "evento", "fiesta"))
    return { reply: "¡Qué lindo plan! Decime por WhatsApp el día, la hora, cuántos van y a nombre de quién, y el equipo te lo confirma. También podés armarlo en la sección Pedir y reservar.", whatsapp: `Hola, quiero hacer una reserva. ${raw}` };
  if (has("hora", "abiert", "abren", "cierran", "cerrado", "lunes"))
    return { reply: `Atendemos de martes a domingo, de ${site.hours.open}:00 a ${site.hours.close}:00. Los lunes descansamos. ${openStatus(now).label}.`, whatsapp: null };
  if (has("donde", "direccion", "ubica", "llegar", "sucursal", "mapa"))
    return { reply: `Estamos en ${site.address}, en Santa Cruz de la Sierra. Más abajo en la página tenés el botón Cómo llegar.`, whatsapp: null };
  if (has("delivery", "envio", "envian", "domicilio", "pedidosya"))
    return { reply: "Nos encontrás en PedidosYa, y si preferís recoger, armamos tu pedido por WhatsApp.", whatsapp: "Hola, quiero consultar por delivery." };
  if (has("persona", "humano", "whatsapp", "telefono", "llamar"))
    return { reply: `Claro, te paso con el equipo por WhatsApp al ${site.phoneLabel}.`, whatsapp: "Hola, vengo del sitio web y tengo una consulta." };

  const found = items.filter((i) => q.includes(i.key)).sort((a, b) => b.key.length - a.key.length)[0];
  if (found)
    return { reply: `${found.n}${found.d ? `: ${found.d.charAt(0).toLowerCase()}${found.d.slice(1)}` : ` está en nuestra línea ${found.group}`}. ${found.p === null ? "El precio te lo confirma el equipo" : `Sale ${priceLabel(found.p)}`}. ¿Te lo preparamos?`, whatsapp: `Hola, quiero pedir un ${found.n} para recoger.` };
  if (has("recom", "suger", "favorit", "mejor", "vendid", "rico"))
    return { reply: "Si es tu primera vez, el Boba Brulé: crema brulé, caramelo, leche y bobas, el más vendido. Para el calor, Sandía & Coco. ¿Sos más de cremoso o de frutal?", whatsapp: null };
  if (has("cremos", "dulce", "chocolat"))
    return { reply: "Entonces andá por Nutella, Pistacho o el Sagú Chocomanjar, que es un postre para tomar. ¿Cuál te tienta?", whatsapp: null };
  if (has("frut", "fresc", "calor"))
    return { reply: "Probá Achachairú con popping de maracuyá, o Marango: té verde, maracuyá y mango. ¿Te armo el pedido?", whatsapp: null };
  if (has("precio", "cuesta", "cuanto", "vale", "carta", "menu"))
    return { reply: "Los clásicos de 700 ml están en Bs 25, los indulgentes en Bs 27 y los de verano en Bs 39. Los Sparkling, Bs 20. Decime un sabor y te cuento más.", whatsapp: null };
  if (has("pedi", "pedir", "quiero", "orden", "compr"))
    return { reply: "¡Dale! Decime qué sabor querés y a qué hora pasás a recogerlo. O armalo a tu gusto en Armá el tuyo.", whatsapp: "Hola, quiero hacer un pedido para recoger." };
  if (has("que es", "boba", "tapioca", "popping", "sagu"))
    return { reply: "Las bobas son perlitas suaves en caramelo de la casa. El popping explota con jugo de fruta, y el sagú son perlitas más chicas, para nuestros postres tomables.", whatsapp: null };
  if (has("hola", "buen", "hey", "hi "))
    return { reply: "¡Hola! Soy Perla, la recepcionista virtual. Te ayudo a elegir, pedir o reservar. ¿Qué se te antoja?", whatsapp: null };
  return { reply: "Eso prefiero que te lo responda el equipo. Te dejo el mensaje listo para WhatsApp.", whatsapp: `Hola, vengo del sitio web. ${raw}` };
}
