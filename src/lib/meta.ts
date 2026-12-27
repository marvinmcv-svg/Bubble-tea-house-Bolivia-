import type { Metadata } from "next";
import { site } from "./data.ts";

/** Metadatos de una página interna: título, descripción, canónica y tarjeta al compartir. */
export function meta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | ${site.name}`, description, url: path, siteName: site.name, locale: "es_BO", type: "website", images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Bubble Tea House, Santa Cruz" }] },
  };
}
