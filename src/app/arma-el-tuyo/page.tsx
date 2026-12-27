import Builder from "@/components/Builder";
import Footer from "@/components/Footer";
import { meta } from "@/lib/meta";

export const metadata = meta("/arma-el-tuyo", "Armá tu bubble tea", "Elegí sabor, leche, bobas, hielo, dulzor y extras. Mirá cómo queda tu vaso y sumalo al pedido.");

export default function Page() {
  return <><Builder /><Footer from="var(--leaf)" /></>;
}
