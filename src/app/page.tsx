import Anatomy from "@/components/Anatomy";
import Builder from "@/components/Builder";
import Carta from "@/components/Carta";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Momentos from "@/components/Momentos";
import Pedir from "@/components/Pedir";
import Shell from "@/components/Shell";
import Visita from "@/components/Visita";

export default function Page() {
  return (
    <Shell>
      <Hero />
      <Anatomy />
      <Carta />
      <Builder />
      <Momentos />
      <Pedir />
      <Visita />
      <Footer />
    </Shell>
  );
}
