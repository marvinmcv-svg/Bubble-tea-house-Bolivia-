import "@fontsource/caveat-brush/400.css";
import "@fontsource-variable/albert-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Shell from "@/components/Shell";
import { site } from "@/lib/data";

const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const title = "Bubble Tea House | Bubble tea en Santa Cruz de la Sierra";
const description = "La casa del bubble tea en Santa Cruz: té natural, fruta cruceña y bobas en caramelo de la casa. Armá el tuyo, pedí para recoger o reservá mesa por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: title, template: `%s | ${site.name}` },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: site.name, locale: "es_BO", type: "website", images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Bubble Tea House, Santa Cruz" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0b0b0b", viewportFit: "cover" };

const ld = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: site.name,
  url,
  image: `${url}/img/og.jpg`,
  telephone: `+${site.whatsapp}`,
  servesCuisine: "Bubble tea",
  priceRange: "Bs 7 a Bs 39",
  address: { "@type": "PostalAddress", streetAddress: site.address, addressLocality: "Santa Cruz de la Sierra", addressCountry: "BO" },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "09:00", closes: "21:00" },
  sameAs: [site.instagram, site.tiktok, site.facebook],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-BO">
      <body>
        <Shell>{children}</Shell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
