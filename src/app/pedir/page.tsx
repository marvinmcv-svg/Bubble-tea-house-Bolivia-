import Footer from "@/components/Footer";
import Pedir from "@/components/Pedir";
import { meta } from "@/lib/meta";

export const metadata = meta("/pedir", "Pedir o reservar", "Pedí para recoger, reservá mesa o contanos de tu cumple o evento. El mensaje sale listo por WhatsApp.");

export default function Page() {
  return <><Pedir /><Footer from="var(--pink)" /></>;
}
