import { notFound } from "next/navigation";
import Anatomy from "@/components/Anatomy";
import Footer from "@/components/Footer";
import Sabor from "@/components/Sabor";
import { flavours } from "@/lib/data";
import { meta } from "@/lib/meta";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => flavours.map((f) => ({ id: f.id }));

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const f = flavours.find((x) => x.id === id);
  return f ? meta(`/sabores/${f.id}`, f.name, f.line) : {};
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const f = flavours.find((x) => x.id === id);
  if (!f) notFound();
  return <><Sabor id={f.id} /><Anatomy id={f.id} /><Footer /></>;
}
