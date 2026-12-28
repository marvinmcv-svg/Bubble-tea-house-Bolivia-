/* Datos reales (data.js) + utilidades que comparten las diez maquetas */
const F = flavours, M = menu, S = site;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const wa = (t) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`;
const pedir = (n) => wa(`¡Hola Bubble Tea House! Quiero pedir: ${n}`);
const precio = (p) => (p == null ? "Consultar" : `Bs ${p}`);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const filas = (t, f) => t.groups.map((g) => f(g, g.items)).join("");
const estado = () => {
  const d = new Date(Date.now() - 4 * 36e5), h = d.getUTCHours();
  if (S.hours.closedDays.includes(d.getUTCDay())) return "Hoy descansamos. Volvemos mañana a las 9:00";
  return h < 9 ? "Hoy abrimos a las 9:00" : h < 21 ? "Abierto ahora, hasta las 21:00" : "Cerrado por hoy";
};
const textos = { address: S.address, city: S.city, phone: S.phoneLabel, estado: estado(), horario: "Martes a domingo, de 9:00 a 21:00", total: menuTotal };
const llenar = (r = document) => {
  $$("[data-t]", r).forEach((e) => (e.textContent = textos[e.dataset.t]));
  $$("[data-l]", r).forEach((e) => { e.href = S[e.dataset.l]; e.target = "_blank"; e.rel = "noopener"; });
  $$("[data-wa]", r).forEach((e) => { e.href = wa(e.dataset.wa); e.target = "_blank"; e.rel = "noopener"; });
};
llenar();
{
  const n = +document.documentElement.dataset.n, p = (i) => `${((i + 9) % 10) + 1}.html`;
  if (n && !location.search.includes("solo")) {
    const a = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    document.body.insertAdjacentHTML("beforeend", `<nav class="mk" aria-label="Mockups"><a href="${p(n - 1)}" aria-label="Previous mockup">${a("M15 5l-7 7 7 7")}</a><a class="all" href="./">${n} of 10, see all</a><a href="${p(n + 1)}" aria-label="Next mockup">${a("M9 5l7 7-7 7")}</a>${document.documentElement.dataset.snd!=null?`<button class="so" aria-label="Sound" aria-pressed="true">${a("M4 9v6h4l5 4V5L8 9z")}<svg class="w" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9c2 2 2 4 0 6M8 6c4 4 4 8 0 12"/></svg></button>`:""}</nav>`);
  }
}
