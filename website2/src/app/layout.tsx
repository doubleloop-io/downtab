import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { ConsentBanner } from "@/components/site/consent/consent-banner";
import { CtaBar } from "@/components/site/cta-bar";
import { InlineScript } from "@/components/site/inline-script";
import { JsonLd } from "@/components/site/json-ld";
import { MagneticCursor } from "@/components/site/magnetic-cursor";
import { PageTransitionProvider } from "@/components/site/page-transition-provider";
import { Preloader } from "@/components/site/preloader";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { SmoothScrollProvider } from "@/components/site/smooth-scroll-provider";
import {
  CTA_BAR_ENABLED,
  MAGNETIC_CURSOR_ENABLED,
  PRELOADER_ENABLED,
  PRELOADER_SESSION_KEY,
} from "@/lib/constants";
import { NOINDEX } from "@/lib/indexing";
import { DEFAULT_TITLE } from "@/lib/metadata";
import { BRAND_COLORS, CONSENT_ENABLED, SITE } from "@/lib/site";
import "./globals.css";

/*
  Caratteri: coppia C01 del repertorio (DESIGN.md). Geist per titoli e testo, Geist Mono per etichette,
  comando, versione e tasti. Google Fonts via next/font: scaricati in build e serviti dal sito (OFL 1.1).
*/
const grotesk = Geist({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: "500",
  display: "swap",
});

// Prima del primo paint: classe js per l'anti-flash e decisione sul preloader (una volta per sessione)
const BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');${
  PRELOADER_ENABLED
    ? `try{if(!sessionStorage.getItem('${PRELOADER_SESSION_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('is-preloading')}}catch(e){}`
    : ""
}})();`;

// Base comune a tutte le pagine; titolo, canonical e condivisione li mette ogni pagina con pageMetadata()
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  robots: NOINDEX
    ? { index: false, follow: false, googleBot: { index: false, follow: false } }
    : { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.carta,
  colorScheme: "light",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${grotesk.variable} ${mono.variable}`}
      data-cta-bar={CTA_BAR_ENABLED ? "" : undefined}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={BOOT_SCRIPT} />
        <JsonLd />
      </head>
      <body>
        <SmoothScrollProvider>
          <PageTransitionProvider>
            <SiteNav />
            {/* Dopo la nav e prima del contenuto: con la tastiera si incontra subito, senza rubare il focus */}
            {CONSENT_ENABLED ? <ConsentBanner /> : null}
            <div id="site-content" data-inert-with-menu>
              <main id="content" tabIndex={-1} className="relative z-10 bg-carta">
                {children}
              </main>
              <SiteFooter />
            </div>
            {CTA_BAR_ENABLED ? <CtaBar /> : null}
            {PRELOADER_ENABLED ? <Preloader /> : null}
            {MAGNETIC_CURSOR_ENABLED ? <MagneticCursor /> : null}
            {/* Script di terze parti (statistiche, pixel): solo qui e solo con <ConsentScript>, vedi consent-script.tsx */}
          </PageTransitionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
