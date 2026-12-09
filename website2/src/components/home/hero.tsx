import { HeroKey } from "@/components/home/hero-key";
import { CTA, LINKS, VERSION_TAG } from "@/lib/site";

/*
  Apertura (strato firma). Composizione di Antigravity: icona, titolo grande e stretto centrato su due righe,
  pulsante a pillola. Tutto è fermo e leggibile al primo disegno (DIREZIONE.md, regola 2):
  l'unica cosa che si muove è la capsula ↓, e solo quando la premi.
*/
export function Hero() {
  return (
    <section data-surface="carta" aria-labelledby="hero-title" className="relative overflow-hidden bg-carta">
      {/* Trama quadrettata ferma, solo CSS (DESIGN.md, aggiunte del 2026-12-04) */}
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div className="wrap relative flex min-h-svh flex-col items-center justify-center pt-[calc(var(--nav-height)+2rem)] pb-12 text-center md:pb-16">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG dell'icona, decorativo: next/image non serve */}
        <img src="/downtab-icon.svg" alt="" width={96} height={96} className="size-20 md:size-24" />
        <h1 id="hero-title" className="hero-title mt-6 text-inchiostro md:mt-8">
          The ⌘Tab you know.
          <br />
          One level deeper.
        </h1>
        <p className="mt-6 max-w-[34rem] text-lead text-grafite md:mt-8">
          A free app switcher for Mac that works like ⌘Tab, then lets you drop down to a single window.
          <br />
          All from the keyboard.
        </p>
        <div className="mt-8 flex flex-col items-center gap-x-6 gap-y-4 sm:flex-row md:mt-10">
          <a href={CTA.href} className="btn-primary">
            {CTA.label}
          </a>
          <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className="invite min-h-11 text-inchiostro">
            <span className="invite-label">View source on GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p className="mt-6 max-w-[40rem] text-small text-grafite">
          Free and open source · macOS 15 Sequoia or later · Apple silicon only ·{" "}
          <span className="type-code whitespace-nowrap">{VERSION_TAG}</span>
        </p>
        <HeroKey target="how-it-works" />
      </div>
    </section>
  );
}
