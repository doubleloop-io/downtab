import { Faq } from "@/components/home/faq";
import { Features } from "@/components/home/features";
import { FeaturesPrivate } from "@/components/home/features-private";
import { Gesture } from "@/components/home/gesture";
import { Hero } from "@/components/home/hero";
import { Install } from "@/components/home/install";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ path: "/" });

// Pagina unica (PIANO.md): fondi carta e nebbia alternati quando cambia il tema, una sola sezione scura
export default function HomePage() {
  return (
    <>
      <Hero />
      <Gesture />
      <Features />
      <FeaturesPrivate />
      <Install />
      <Faq />
    </>
  );
}
