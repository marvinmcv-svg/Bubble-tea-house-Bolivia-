import assert from "node:assert/strict";
import test from "node:test";
import { nextOpenDays, openStatus, slotsFor } from "../src/lib/horario.ts";
import { localReply } from "../src/lib/recepcion.ts";
import { composeMessage, totalLabel, waLink } from "../src/lib/whatsapp.ts";

const at = (s: string) => Date.parse(s + "-04:00");

test("abierto un sábado a la tarde, cerrado a las 21", () => {
  assert.equal(openStatus(at("2026-12-26T15:00:00")).open, true);
  assert.equal(openStatus(at("2026-12-26T21:00:00")).open, false);
});
test("domingo a la noche salta el lunes", () => {
  assert.equal(openStatus(at("2026-12-27T22:00:00")).label, "Abrimos el martes a las 9:00");
  assert.equal(openStatus(at("2026-12-28T12:00:00")).label, "Abrimos mañana a las 9:00");
});
test("los días ofrecidos nunca son lunes ni días sin turnos", () => {
  const days = nextOpenDays(7, at("2026-12-26T20:45:00"));
  assert.equal(days[0].iso, "2026-12-27");
  assert.ok(!days.some((d) => d.iso === "2026-12-28"));
});
test("los turnos de hoy respetan la anticipación", () => {
  assert.deepEqual(slotsFor("2026-12-26", at("2026-12-26T19:05:00")), ["20:00"]);
  assert.deepEqual(slotsFor("2026-12-28", at("2026-12-26T10:00:00")), []);
  assert.deepEqual(slotsFor("2026-12-25", at("2026-12-26T10:00:00")), []);
});
test("el mensaje de pedido suma y marca lo pendiente", () => {
  const items = [{ key: "a", name: "Thai", price: 25, qty: 2 }, { key: "b", name: "Dango", price: null, qty: 1 }];
  assert.equal(totalLabel(items), "Bs 50 + ítems a confirmar");
  const m = composeMessage({ kind: "pedido", name: "Ana", note: "", day: "2026-12-29", time: "15:30", people: 1, items });
  assert.match(m, /2 × Thai: Bs 50/);
  assert.match(m, /martes 29 de diciembre, 15:30/);
  assert.ok(waLink(m).startsWith("https://wa.me/59162297897?text="));
});
test("Perla local responde horario, sabor y deriva lo que no sabe", () => {
  const ask = (content: string) => localReply([{ role: "user", content }], at("2026-12-26T15:00:00"));
  assert.match(ask("¿a qué hora abren?").reply, /martes a domingo/);
  assert.match(ask("cuánto cuesta el pistacho").reply, /Bs 27/);
  assert.match(ask("soy celíaca").reply, /confirmalo con el equipo/);
  assert.ok(ask("¿aceptan bitcoin?").whatsapp);
});
