"use client";
import { useEffect, useState } from "react";
import { site } from "@/lib/data";
import { openStatus } from "@/lib/horario";
import Drip from "./Drip";
import { Pin, Table, Whatsapp } from "./Icons";
import Loop from "./Loop";

export default function Visita({ page }: { page?: boolean }) {
  const H = page ? "h1" : "h2";
  const [status, setStatus] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => {
    const tick = () => setStatus(openStatus());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return (
    <section id="visita" className="visita">
      {!page && <Drip color="var(--pink)" flip />}
      <div className="wrap visita-grid">
        <div className="visita-video"><Loop name="tropical" label="Sagú Tropical en una mesa del local, rodeado de plantas" /></div>
        <div>
          <H>Vení a la casa</H>
          <p className="visita-dir">{site.address}</p>
          <p className="visita-status" data-open={status?.open}><i aria-hidden="true" />{status?.label ?? "Martes a domingo, 9:00 a 21:00"}</p>
          <dl>
            <div><dt>Martes a domingo</dt><dd>9:00 a 21:00</dd></div>
            <div><dt>Lunes</dt><dd>Cerrado</dd></div>
          </dl>
          <div className="row">
            <a className="btn btn-leaf" href={site.maps} target="_blank" rel="noopener"><Pin /> Cómo llegar</a>
            <a className="btn btn-line" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener"><Whatsapp /> {site.phoneLabel}</a>
            <a className="btn btn-line" href="/pedir?tipo=mesa"><Table /> Reservar mesa</a>
          </div>
        </div>
      </div>
    </section>
  );
}
