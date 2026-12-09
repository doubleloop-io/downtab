/*
  Tutti i dati del sito in un posto solo. Fonti: BRIEF.md, PIANO.md, COPY.md (approvati il 2026-12-04).
  Downtab è un'app, non un'attività locale: niente indirizzo, telefono o partita IVA.
*/

// Campiture delle sezioni: devono coincidere con i colori --color-* in globals.css
export type Surface = "carta" | "nebbia" | "inchiostro";

export const SURFACES: Surface[] = ["carta", "nebbia", "inchiostro"];

// Campiture scure: testo chiaro
export const DARK_SURFACES: Surface[] = ["inchiostro"];

export function isSurface(value: string | undefined): value is Surface {
  return SURFACES.some((surface) => surface === value);
}

/*
  I moduli del repertorio dichiarano campiture per ruolo (surface, surface-alt, inverse).
  Stessa mappatura in globals.css ("Mappatura per ruoli").
*/
export const KIT_SURFACES = {
  surface: "carta",
  "surface-alt": "nebbia",
  inverse: "inchiostro",
} as const satisfies Record<string, Surface>;

export function toSurface(value: string | undefined): Surface | undefined {
  if (isSurface(value)) return value;
  if (value && value in KIT_SURFACES) return KIT_SURFACES[value as keyof typeof KIT_SURFACES];
  return undefined;
}

// Colori in esadecimale per ciò che non legge il CSS (immagine OG, theme-color): uguali a globals.css
export const BRAND_COLORS = {
  carta: "#ffffff",
  nebbia: "#f6f6f8",
  inchiostro: "#17171a",
  notte: "#232328",
  grafite: "#5c5d68",
  argento: "#a6a7b2",
  linea: "#e3e3e8",
  indaco: "#5e5ce6",
} as const;

export const SITE = {
  name: "Downtab",
  // Chi pubblica il sito e l'app (README, sezione License)
  publisher: "doubleloop",
  // Titolo di default: COPY.md, [title] = "Downtab, the ⌘Tab you know, one level deeper"
  tagline: "the ⌘Tab you know, one level deeper",
  description:
    "A free, open source app switcher for Mac. It works like ⌘Tab, and ↓ takes you to a single window of an app. macOS 15 or later, Apple silicon.",
  schemaType: "SoftwareApplication",
  // Letto solo lato server (metadata, JSON-LD, sitemap). Dominio deciso nel brief, collegamento alla pubblicazione da fare
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://downtab.doubleloop.io",
} as const;

/*
  Versione attuale. SEGNAPOSTO DICHIARATO: va aggiornata a ogni rilascio (BRIEF.md, "Segnaposto dichiarati").
  È l'unica costante: Apertura e Installazione la leggono da qui.
*/
export const VERSION = "0.7.0";

/*
  Versione mostrata, con la v davanti (come il tag del rilascio, es. v0.7.0).
  Nell'esportazione statica per GitHub Pages (STATIC_EXPORT=1) è il segnaposto DOWNTAB_VERSION:
  la pubblicazione lo sostituisce con il tag dell'ultimo rilascio, come per la landing di prima.
*/
export const VERSION_TAG = process.env.STATIC_EXPORT === "1" ? "DOWNTAB_VERSION" : `v${VERSION}`;

export const LINKS = {
  download: "https://github.com/doubleloop-io/downtab/releases/latest/download/Downtab.dmg",
  github: "https://github.com/doubleloop-io/downtab",
  releases: "https://github.com/doubleloop-io/downtab/releases",
  releaseNotes: "https://github.com/doubleloop-io/downtab/releases/latest",
  license: "https://github.com/doubleloop-io/downtab/blob/main/LICENSE",
  doubleloop: "https://doubleloop.io",
} as const;

export const HOMEBREW_COMMAND = "brew install --cask doubleloop-io/tap/downtab";

export interface NavItem {
  href: string;
  label: string;
}

// Ancore della home (COPY.md, Pagina): Gesto, Funzioni, Installazione, Domande
export const NAV_ITEMS: NavItem[] = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#install", label: "Install" },
  { href: "/#faq", label: "FAQ" },
];

// Pulsante principale (PIANO.md): identico in nav, Apertura e Installazione
export const CTA = {
  label: "Download for Mac",
  href: LINKS.download,
} as const;

export interface RouteInfo {
  label: string;
  // Una riga su cosa contiene: finisce in llms.txt
  description: string;
}

// Pagine del sito: sitemap e llms.txt
export const ROUTES: Record<string, RouteInfo> = {
  "/": { label: SITE.name, description: SITE.description },
};

/*
  Banner del consenso cookie: spento. Il brief esclude statistiche e servizi di terze parti;
  caratteri e video sono serviti dal sito stesso.
*/
export const CONSENT_ENABLED = false;
