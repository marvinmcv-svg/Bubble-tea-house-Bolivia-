import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="lost">
      <div className="wrap">
        <Image src="/img/vaso/vidrio.webp" alt="" width={644} height={1180} priority />
        <div>
          <h1>Este vaso está vacío</h1>
          <p>La página que buscás no existe o cambió de lugar.</p>
          <div className="row"><a className="btn btn-black" href="/">Ir al inicio</a><a className="btn btn-line" href="/carta">Ver la carta</a></div>
        </div>
      </div>
    </section>
  );
}
