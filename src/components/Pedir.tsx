"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { nextOpenDays, slotsFor } from "@/lib/horario";
import { useStore } from "@/lib/store";
import { composeMessage, totalLabel, waLink, type Kind } from "@/lib/whatsapp";
import { Cup, Minus, Party, Plus, Table, Whatsapp } from "./Icons";

const kinds: [Kind, string, typeof Cup][] = [["pedido", "Pedido para recoger", Cup], ["mesa", "Reservar mesa", Table], ["evento", "Cumple o evento", Party]];

export default function Pedir() {
  const { items, setQty, kind, setKind } = useStore();
  const [days, setDays] = useState<ReturnType<typeof nextOpenDays>>([]);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [people, setPeople] = useState(2);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // Fechas en el cliente: dependen de la hora actual en Bolivia.
  useEffect(() => { setDays(nextOpenDays(14)); }, []);
  const slots = useMemo(() => slotsFor(day), [day]);
  useEffect(() => { if (time && !slots.includes(time)) setTime(""); }, [slots, time]);

  const needsWhen = kind !== "pedido";
  const errors = {
    items: kind === "pedido" && !items.length ? "Sumá al menos una bebida desde la carta." : "",
    day: needsWhen && !day ? "Elegí un día." : "",
    time: (needsWhen || day) && !time ? "Elegí una hora." : "",
    name: !name.trim() ? "Decinos a nombre de quién." : "",
  };
  const bad = Object.values(errors).some(Boolean);
  const message = composeMessage({ kind, name, note, day, time, people, items });
  const maxPeople = kind === "evento" ? 60 : 12;
  const minPeople = kind === "evento" ? 5 : 1;

  const choose = (k: Kind) => {
    setKind(k);
    setTried(false);
    setPeople(k === "evento" ? 15 : 2);
  };
  // Los accesos de otras páginas llegan con ?tipo=mesa o ?tipo=evento.
  useEffect(() => {
    const k = new URLSearchParams(location.search).get("tipo");
    if (k === "mesa" || k === "evento" || k === "pedido") choose(k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bad) {
      setTried(true);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[data-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    // Se recalcula al enviar: el turno pudo vencer con la página abierta.
    if (time && !slotsFor(day).includes(time)) { setTime(""); setTried(true); return; }
    window.open(waLink(message), "_blank", "noopener");
  };
  const err = (k: keyof typeof errors) => (tried && errors[k] ? <p className="err" data-error id={`e-${k}`}>{errors[k]}</p> : null);

  return (
    <section id="pedir" className="pedir">
      <div className="wrap">
        <h1>Pedí o reservá en un mensaje</h1>
        <form ref={form} className="pedir-grid" onSubmit={submit} noValidate>
          <div className="pedir-form">
            <fieldset className="kinds">
              <legend className="sr">¿Qué querés hacer?</legend>
              {kinds.map(([k, t, Icon]) => (
                <label key={k}><input type="radio" name="kind" checked={kind === k} onChange={() => choose(k)} /><span><Icon width={28} height={28} />{t}</span></label>
              ))}
            </fieldset>

            {kind === "pedido" && (
              <div className="field">
                <h3>Tu pedido</h3>
                {items.length ? (
                  <>
                    <ul className="cart">
                      {items.map((it) => (
                        <li key={it.key}>
                          <span>{it.name}{it.detail && <small>{it.detail}</small>}</span>
                          <span className="qty">
                            <button type="button" aria-label={`Quitar un ${it.name}`} onClick={() => setQty(it.key, it.qty - 1)}><Minus /></button>
                            <b aria-live="polite">{it.qty}</b>
                            <button type="button" aria-label={`Sumar un ${it.name}`} onClick={() => setQty(it.key, it.qty + 1)}><Plus /></button>
                          </span>
                          <span className="cart-p">{it.price === null ? "Consultar" : `Bs ${it.price * it.qty}`}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="cart-total">Total estimado <strong>{totalLabel(items)}</strong></p>
                  </>
                ) : (
                  <p className="empty">Todavía no sumaste nada. <a className="link" href="/carta">Elegí de la carta</a> o <a className="link" href="/arma-el-tuyo">armá el tuyo</a>.</p>
                )}
                {err("items")}
              </div>
            )}

            <fieldset className="field">
              <legend>{kind === "pedido" ? "¿Cuándo lo recogés?" : "¿Qué día?"}</legend>
              <div className="days" data-lenis-prevent-touch>
                {kind === "pedido" && <label className="wide"><input type="radio" name="day" checked={!day} onChange={() => { setDay(""); setTime(""); }} /><span>Lo antes posible</span></label>}
                {days.map((d) => (
                  <label key={d.iso}><input type="radio" name="day" checked={day === d.iso} onChange={() => setDay(d.iso)} /><span><small>{d.day}</small>{d.date}</span></label>
                ))}
              </div>
              {err("day")}
            </fieldset>

            {day && (
              <div className="field">
                <label htmlFor="hora">Hora</label>
                <select id="hora" value={time} onChange={(e) => setTime(e.target.value)} aria-invalid={tried && !!errors.time} aria-describedby={errors.time ? "e-time" : undefined}>
                  <option value="">Elegí una hora</option>
                  {slots.map((s) => <option key={s}>{s}</option>)}
                </select>
                {err("time")}
              </div>
            )}

            {needsWhen && (
              <div className="field">
                <span id="lbl-p" className="lbl">¿Cuántos son?</span>
                <span className="qty big" role="group" aria-labelledby="lbl-p">
                  <button type="button" aria-label="Una persona menos" disabled={people <= minPeople} onClick={() => setPeople(people - 1)}><Minus /></button>
                  <b aria-live="polite">{people}</b>
                  <button type="button" aria-label="Una persona más" disabled={people >= maxPeople} onClick={() => setPeople(people + 1)}><Plus /></button>
                </span>
              </div>
            )}

            <div className="field two">
              <div>
                <label htmlFor="nombre">Tu nombre</label>
                <input id="nombre" autoComplete="given-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={tried && !!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
                {err("name")}
              </div>
              <div>
                <label htmlFor="nota">Algo más que debamos saber</label>
                <input id="nota" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder={kind === "evento" ? "Decoración, torta, temática" : "Opcional"} />
              </div>
            </div>
          </div>

          <div className="wa">
            <div className="wa-top"><Image src="/img/logo.webp" alt="" width={44} height={44} /><p><strong>Bubble Tea House</strong><small>Así nos llega tu mensaje</small></p></div>
            <div className="wa-chat"><p className="wa-msg">{message.replace(/\*/g, "")}</p></div>
            <button type="submit" className="btn btn-leaf btn-big"><Whatsapp /> Enviar por WhatsApp</button>
            <p className="wa-foot">Se abre tu WhatsApp con el mensaje listo. Tu {kind === "pedido" ? "pedido" : "reserva"} queda en firme cuando te respondemos.</p>
          </div>
        </form>
      </div>
    </section>
  );
}
