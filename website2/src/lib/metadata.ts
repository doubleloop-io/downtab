import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const DEFAULT_TITLE = `${SITE.name}, ${SITE.tagline}`;

// Immagine di app/og-image.png/route.tsx: la route è statica e risponde su questo percorso
const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: DEFAULT_TITLE,
};

interface PageMetadataInput {
  // Senza titolo vale quello di default (home); con il titolo si applica il modello "%s · Nome"
  title?: string;
  description?: string;
  // Percorso della pagina: canonical e og:url
  path: string;
}

/*
  Metadata di pagina con canonical e condivisione sempre complete.
  Serve perché Next unisce i metadata in modo superficiale: se una pagina dichiara openGraph,
  quello del layout sparisce per intero, immagine compresa. Ogni page.tsx usa questo, mai openGraph a mano.
*/
export function pageMetadata({ title, description = SITE.description, path }: PageMetadataInput): Metadata {
  const shareTitle = title ? `${title} · ${SITE.name}` : DEFAULT_TITLE;
  return {
    title: title ?? { absolute: DEFAULT_TITLE },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE.name,
      title: shareTitle,
      description,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}
