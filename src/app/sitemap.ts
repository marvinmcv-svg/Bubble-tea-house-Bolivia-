import type { MetadataRoute } from "next";
import { flavours, pages } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["", ...pages.map(([h]) => h), "/pedir", ...flavours.map((f) => `/sabores/${f.id}`)].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly", priority: p ? 0.7 : 1 }));
}
