"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONSENT_CATEGORIES,
  type ConsentCategory,
  onConsentOpen,
  saveConsent,
  useConsent,
} from "@/components/site/consent/consent-store";
import { TransitionLink } from "@/components/site/transition-link";
import { DURATION, EASE, FULL_MOTION_QUERY, gsap, useGSAP } from "@/lib/gsap";
import { whenRevealed } from "@/lib/reveal";

type Draft = Record<ConsentCategory, boolean>;

const NONE: Draft = { statistics: false, marketing: false };
const ALL: Draft = { statistics: true, marketing: true };

// Accetta e Rifiuta hanno la stessa identica evidenza: il Garante non ammette un rifiuto più scomodo
const CHOICE_CLASSES =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-carta px-5 type-micro text-inchiostro transition-colors duration-(--duration-fast) hover:bg-accento";

/*
  Banner del consenso, dialog NON modale: la pagina resta usabile, ma nessuno script di terze parti
  parte finché non c'è una scelta. Alla prima visita Esc non lo chiude e non c'è Chiudi: chiuderlo
  senza scegliere non è una scelta. Riaperto da "Preferenze cookie" con una scelta già salvata,
  Chiudi (o Esc) lo richiude lasciando la scelta com'era.
  Compare dopo preloader e tenda; si riapre da "Preferenze cookie" (footer, /privacy).
*/
export function ConsentBanner() {
  const consent = useConsent();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draft, setDraft] = useState<Draft>(NONE);

  useEffect(() => whenRevealed(() => setReady(true)), []);

  useEffect(
    () =>
      onConsentOpen(() => {
        openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setDraft(consent ? { statistics: consent.statistics, marketing: consent.marketing } : NONE);
        setCustomizing(true);
        setReopened(true);
      }),
    [consent],
  );

  const visible = ready && (consent === null || reopened);

  // Riaperto a richiesta: il focus va sul pannello, chi usa la tastiera deve trovarselo davanti
  useEffect(() => {
    if (visible && reopened) titleRef.current?.focus();
  }, [visible, reopened]);

  useGSAP(
    () => {
      if (!visible || !rootRef.current) return;
      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        // opacity e non autoAlpha: con visibility hidden il pannello non potrebbe ricevere il focus
        gsap.fromTo(rootRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: DURATION.slow, ease: EASE.out });
      });
      return () => mm.revert();
    },
    { dependencies: [visible] },
  );

  if (!visible) return null;

  // Chiudere senza scegliere è ammesso solo se una scelta esiste già: resta quella salvata
  const canClose = reopened && consent !== null && consent !== undefined;

  const dismiss = () => {
    setReopened(false);
    setCustomizing(false);
    // Il focus torna dove era prima di aprire le preferenze, non sparisce nel vuoto
    openerRef.current?.focus();
    openerRef.current = null;
  };

  const decide = (choice: Draft) => {
    saveConsent(choice);
    dismiss();
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="consenso-titolo"
      aria-describedby="consenso-testo"
      data-inert-with-menu
      // Esc sul pannello (il focus ci arriva alla riapertura) equivale a Chiudi; alla prima visita non fa niente
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !canClose) return;
        event.preventDefault();
        dismiss();
      }}
      className="fixed inset-x-(--margin) bottom-[calc(var(--cta-bar-height)+0.75rem)] z-55 max-h-[calc(100svh-var(--nav-height)-var(--cta-bar-height)-1.5rem)] overflow-y-auto rounded-3xl bg-inchiostro p-6 text-carta shadow-2xl md:right-auto md:max-w-md"
    >
      <div className="-mt-3 -mr-3 flex min-h-11 items-center justify-between gap-4">
        <h2 ref={titleRef} id="consenso-titolo" tabIndex={-1} className="type-micro">
          Cookie
        </h2>
        {canClose ? (
          <button
            type="button"
            onClick={dismiss}
            className="min-h-11 min-w-11 px-3 type-micro underline decoration-carta/40 underline-offset-4 hover:decoration-carta"
          >
            Chiudi
          </button>
        ) : null}
      </div>
      <p id="consenso-testo" className="text-small">
        Usiamo cookie tecnici per far funzionare il sito e, solo con il tuo permesso, strumenti di statistica e
        marketing. Puoi cambiare idea quando vuoi da &laquo;Preferenze cookie&raquo; in fondo alla pagina.{" "}
        <TransitionLink href="/privacy" className="underline decoration-carta/40 underline-offset-4 hover:decoration-carta">
          Informativa
        </TransitionLink>
      </p>

      {customizing ? (
        <fieldset className="mt-5 border-t border-carta/20">
          <legend className="sr-only">Categorie di cookie</legend>
          <div className="flex items-start gap-3 border-b border-carta/20 py-4">
            <input id="consenso-necessari" type="checkbox" checked disabled className="mt-1 size-4 accent-accento" />
            <label htmlFor="consenso-necessari" className="text-small">
              <span className="block font-semibold">Necessari</span>
              <span className="block text-carta/80">Sempre attivi: senza, il sito non funziona.</span>
            </label>
          </div>
          {CONSENT_CATEGORIES.map((category) => (
            <div key={category.id} className="flex items-start gap-3 border-b border-carta/20 py-4">
              <input
                id={`consenso-${category.id}`}
                type="checkbox"
                checked={draft[category.id]}
                onChange={(event) => setDraft((current) => ({ ...current, [category.id]: event.target.checked }))}
                className="mt-1 size-4 accent-accento"
              />
              <label htmlFor={`consenso-${category.id}`} className="text-small">
                <span className="block font-semibold">{category.label}</span>
                <span className="block text-carta/80">{category.description}</span>
              </label>
            </div>
          ))}
        </fieldset>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => decide(NONE)} className={CHOICE_CLASSES}>
          Rifiuta
        </button>
        <button type="button" onClick={() => decide(ALL)} className={CHOICE_CLASSES}>
          Accetta
        </button>
      </div>
      <div className="mt-3 flex justify-center">
        {customizing ? (
          <button
            type="button"
            onClick={() => decide(draft)}
            className="min-h-11 px-3 type-micro underline decoration-carta/40 underline-offset-4 hover:decoration-carta"
          >
            Salva le mie scelte
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCustomizing(true);
              // Il bottone sparisce: il focus passa alla prima categoria invece di perdersi
              requestAnimationFrame(() => document.getElementById(`consenso-${CONSENT_CATEGORIES[0].id}`)?.focus());
            }}
            className="min-h-11 px-3 type-micro underline decoration-carta/40 underline-offset-4 hover:decoration-carta"
          >
            Personalizza
          </button>
        )}
      </div>
    </div>
  );
}
