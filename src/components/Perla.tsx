"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { waLink } from "@/lib/whatsapp";
import { Close, Send, Whatsapp } from "./Icons";

type Msg = { role: "user" | "assistant"; content: string; whatsapp?: string | null };
const hello: Msg = { role: "assistant", content: "¡Hola! Soy Perla, la recepcionista virtual. Te ayudo a elegir, pedir o reservar. ¿Qué se te antoja?" };
const starters = ["¿Qué me recomendás?", "Quiero reservar una mesa", "¿Hasta qué hora abren?", "¿Tienen opciones sin lactosa?"];

const Face = () => (
  <svg className="face" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#24110b" /><path d="M11 17c2-5 6-8 11-9" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".75" />
    <g className="eyes" fill="#fff"><circle cx="17" cy="25" r="3" /><circle cx="31" cy="25" r="3" /></g>
    <path d="M19 32c3 3 7 3 10 0" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" fill="none" />
  </svg>
);

export default function Perla() {
  const { chat, setChat } = useStore();
  const path = usePathname();
  const [mini, setMini] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([hello]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const fab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!chat) return;
    if (matchMedia("(pointer: fine)").matches) input.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  });
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy, chat]);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    if (!hero) return setMini(true);
    const io = new IntersectionObserver(([e]) => setMini(!e.isIntersecting), { rootMargin: "0px 0px -50% 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, [path]);

  const close = () => { setChat(false); requestAnimationFrame(() => fab.current?.focus()); };

  const ask = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setText("");
    setFailed("");
    setBusy(true);
    // El saludo es local: la API recibe la charla desde el primer mensaje del cliente.
    let history = next.slice(1).slice(-21).map(({ role, content }) => ({ role, content: content.slice(0, 800) }));
    if (history[0].role === "assistant") history = history.slice(1);
    try {
      const r = await fetch("/api/recepcion", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history }) });
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      setMsgs([...next, { role: "assistant", content: d.reply, whatsapp: d.whatsapp }]);
    } catch (e) {
      setMsgs(msgs);
      setText(q);
      setFailed((e as Error).message === "429" ? "Vamos muy rápido. Esperá unos minutos o escribinos por WhatsApp." : "No pude responder. Revisá tu conexión y volvé a enviar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button ref={fab} type="button" className={`fab${chat ? " is-gone" : ""}${mini ? " is-mini" : ""}`} aria-expanded={chat} aria-controls="perla" onClick={() => setChat(true)} tabIndex={chat ? -1 : 0}>
        <Face /><span>Preguntale a Perla</span>
      </button>
      <section id="perla" className={`perla${chat ? " is-open" : ""}`} role="dialog" aria-label="Chat con Perla, recepcionista virtual" inert={!chat} data-lenis-prevent>
        <header><Face /><p><strong>Perla</strong><small>Recepcionista virtual con IA</small></p><button type="button" aria-label="Cerrar chat" onClick={close}><Close /></button></header>
        <div ref={log} className="perla-log" role="log" aria-live="polite">
          {msgs.map((m, n) => (
            <div key={n} className={`msg ${m.role}`}>
              <p>{m.content}</p>
              {m.whatsapp && <a className="btn btn-leaf" href={waLink(m.whatsapp)} target="_blank" rel="noopener"><Whatsapp /> Seguir por WhatsApp</a>}
            </div>
          ))}
          {busy && <div className="msg assistant"><p className="dots" aria-label="Perla está escribiendo"><i /><i /><i /></p></div>}
          {msgs.length === 1 && !busy && <div className="starters">{starters.map((s) => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}</div>}
        </div>
        {failed && <p className="err" role="alert">{failed}</p>}
        <form onSubmit={(e) => { e.preventDefault(); ask(text); }}>
          <label className="sr" htmlFor="perla-in">Tu mensaje</label>
          <input id="perla-in" ref={input} value={text} maxLength={500} placeholder="Escribí tu mensaje" autoComplete="off" onChange={(e) => setText(e.target.value)} />
          <button type="submit" aria-label="Enviar" disabled={!text.trim() || busy}><Send /></button>
        </form>
      </section>
    </>
  );
}
