import { site } from "./data.ts";

// Bolivia usa UTC-4 todo el año: corremos el reloj y leemos en UTC.
export const boliviaNow = (now = Date.now()) => new Date(now - 4 * 3600_000);

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const { closedDays, open, close } = site.hours;

export const isOpenDay = (d: Date) => !closedDays.includes(d.getUTCDay());

export function openStatus(now = Date.now()): { open: boolean; label: string } {
  const d = boliviaNow(now);
  const h = d.getUTCHours() + d.getUTCMinutes() / 60;
  if (isOpenDay(d) && h >= open && h < close) return { open: true, label: `Abierto ahora, hasta las ${close}:00` };
  if (isOpenDay(d) && h < open) return { open: false, label: `Abrimos hoy a las ${open}:00` };
  const next = new Date(d);
  let steps = 0;
  do { next.setUTCDate(next.getUTCDate() + 1); steps++; } while (!isOpenDay(next));
  return { open: false, label: `Abrimos ${steps === 1 ? "mañana" : `el ${DAYS[next.getUTCDay()]}`} a las ${open}:00` };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Próximos días abiertos, a partir de hoy si todavía queda algún turno. */
export function nextOpenDays(count: number, now = Date.now()) {
  const out: { iso: string; day: string; date: number }[] = [];
  const d = boliviaNow(now);
  while (out.length < count) {
    if (isOpenDay(d) && slotsFor(iso(d), now).length) out.push({ iso: iso(d), day: DAYS[d.getUTCDay()].slice(0, 3), date: d.getUTCDate() });
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/** Turnos cada 30 minutos; hoy pide al menos 30 minutos de anticipación. */
export function slotsFor(day: string, now = Date.now()): string[] {
  if (!day || !isOpenDay(new Date(day + "T00:00:00Z"))) return [];
  const local = boliviaNow(now);
  if (day < iso(local)) return [];
  const min = day === iso(local) ? local.getUTCHours() * 60 + local.getUTCMinutes() + 30 : 0;
  const out: string[] = [];
  for (let m = open * 60; m <= close * 60 - 60; m += 30) if (m >= min) out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${m % 60 ? "30" : "00"}`);
  return out;
}

export function longDate(day: string) {
  const d = new Date(day + "T00:00:00Z");
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`;
}
