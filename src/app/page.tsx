import Anatomy from "@/components/Anatomy";
import BuilderTeaser from "@/components/BuilderTeaser";
import CartaTeaser from "@/components/CartaTeaser";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Momentos from "@/components/Momentos";
import PedirTeaser from "@/components/PedirTeaser";
import Visita from "@/components/Visita";

export default function Page() {
  return (
    <>
      <Hero />
      <Anatomy />
      <CartaTeaser />
      <BuilderTeaser />
      <Momentos />
      <PedirTeaser />
      <Visita />
      <Footer />
    </>
  );
}
