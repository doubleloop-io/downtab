import { answerToPlainText, FAQ_GROUPS } from "@/lib/faq";
import { LINKS, SITE, VERSION } from "@/lib/site";

/*
  Dati strutturati: l'app (SoftwareApplication) e le domande frequenti (FAQPage), con gli stessi testi della pagina.
  Niente prezzi, valutazioni o recensioni: non ci sono dati veri (BRIEF.md, nessuna prova sociale).
*/
export function JsonLd() {
  const app = {
    "@context": "https://schema.org",
    "@type": SITE.schemaType,
    "@id": `${SITE.url}/#app`,
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    image: `${SITE.url}/og-image.png`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "macOS 15 Sequoia or later, Apple silicon",
    // Nell'esportazione statica niente versione: questo blocco ha una lunghezza fissa nel codice della pagina
    // e sostituire il segnaposto dopo la build lo romperebbe (errore React 412). È un campo facoltativo
    ...(process.env.STATIC_EXPORT === "1" ? {} : { softwareVersion: `v${VERSION}` }),
    downloadUrl: LINKS.download,
    isAccessibleForFree: true,
    license: "https://www.gnu.org/licenses/gpl-3.0.html",
    author: { "@type": "Organization", name: SITE.publisher, url: LINKS.doubleloop },
    sameAs: [LINKS.github],
  };

  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: answerToPlainText(item.answer) },
      })),
    ),
  };

  return (
    <script
      type="application/ld+json"
      // Il JSON è costruito da dati statici del sito, non da input utente
      dangerouslySetInnerHTML={{ __html: JSON.stringify([app, faq]).replace(/</g, "\\u003c") }}
    />
  );
}
