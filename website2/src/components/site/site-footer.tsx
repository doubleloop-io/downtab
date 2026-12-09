"use client";

import { useRef } from "react";
import { FULL_MOTION_QUERY, MOBILE_QUERY, gsap, useGSAP } from "@/lib/gsap";
import { LINKS, SITE } from "@/lib/site";

// Anno fisso: COPY.md, "© 2026 doubleloop" (dal README, sezione License)
const YEAR = 2026;

const FOOTER_LINKS = [
  { label: "Source on GitHub", href: LINKS.github },
  { label: "All releases", href: LINKS.releases },
  { label: "doubleloop", href: LINKS.doubleloop },
];

/*
  Footer rivelato (09) con il nome a 22 vw di Antigravity: la pagina si alza e sotto c'era il nome ad aspettarti.
  Niente position: fixed (Safari non lo ritaglia dentro contenitori con overflow): lo slot è alto quanto lo schermo
  e il footer si contro-trasla mentre lo slot sale. Il nome sale un po' più piano (parallasse leggera).
  Telefono: footer in flusso. Movimento ridotto: il footer si scopre comunque, senza parallasse.
*/
export function SiteFooter() {
  const slotRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add({ isFull: FULL_MOTION_QUERY, isMobile: MOBILE_QUERY }, (context) => {
      const { isFull, isMobile } = context.conditions ?? {};
      if (isMobile) return;
      const slot = slotRef.current;
      if (!slot) return;

      const reveal = {
        trigger: slot,
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
        refreshPriority: -1,
        invalidateOnRefresh: true,
      };

      // Contro-traslazione: è impaginazione, vale anche con movimento ridotto (lo dice la scheda 09)
      gsap.fromTo("[data-footer]", { yPercent: -100 }, { yPercent: 0, ease: "none", scrollTrigger: reveal });
      if (isFull) {
        gsap.fromTo("[data-footer-name]", { yPercent: 30 }, { yPercent: 0, ease: "none", scrollTrigger: reveal });
      }
    });

    return () => mm.revert();
  });

  return (
    <div ref={slotRef} data-footer-slot className="relative bg-inchiostro md:h-svh md:overflow-hidden">
      <footer
        data-footer
        data-surface="inchiostro"
        aria-labelledby="footer-name"
        className="bg-inchiostro text-carta will-change-transform md:absolute md:inset-0"
      >
        <div className="wrap flex h-full flex-col justify-between gap-16 pt-20 pb-8 md:pt-28">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- icona dell'app, decorativa */}
              <img src="/downtab-icon.svg" alt="" width={48} height={48} className="size-12" />
              <p className="max-w-[22rem] text-body text-argento">Made by doubleloop. Free software under the GPLv3.</p>
            </div>
            <ul className="flex flex-col gap-1 md:items-end">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="invite min-h-11 text-carta">
                    <span className="invite-label">{link.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            {/* Il nome riempie la larghezza del footer: esce dai margini del contenuto, centrato */}
            <div className="-mx-(--margin) overflow-hidden pb-[0.04em] md:mx-[calc(50%-50vw)]">
              <h2 id="footer-name" data-footer-name className="text-center text-giant font-medium whitespace-nowrap text-carta">
                {SITE.name}
              </h2>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-carta/12 pt-5 text-small text-argento">
              <p>© {YEAR} doubleloop</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
