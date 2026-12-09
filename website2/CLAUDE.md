@AGENTS.md

# Sito vetrina (dal modello del kit creative lab)

Stack: Next.js 16 App Router, TypeScript strict, Tailwind v4, npm. GSAP (ScrollTrigger, SplitText) e Lenis sono lo stack di movimento: niente altre librerie di animazione senza motivo scritto.

- Prima di scrivere sezioni leggi `TOKENS.md` (data-surface, data-reveal con fromTo, whenRevealed, TransitionLink, pageMetadata) e, se c'è, il `DESIGN.md` del progetto nella cartella sopra: colori, caratteri e spaziature vengono da lì.
- Dati del sito in `src/lib/site.ts`, interruttori in `src/lib/constants.ts`, consenso cookie `CONSENT_ENABLED` in `src/lib/site.ts`.
- Globali in `src/components/site/`, sezioni per pagina in `src/components/<pagina>/`. Pagina nuova: aggiungila a `ROUTES` in `site.ts` (tenda, sitemap, llms.txt).
- Indicizzazione: `NEXT_PUBLIC_NOINDEX` (se manca vale 1, noindex). Solo la produzione vera la mette a 0.
- Testi: solo da `COPY.md` approvato, parola per parola.

## Note apprese
- `useGSAP` con `scope`, `gsap.matchMedia()` per separare movimento pieno, ridotto e mobile, ScrollTrigger ripuliti all'uscita.
- `ScrollTrigger.refresh()` dopo il caricamento di immagini che cambiano l'altezza.
- Verifica sempre anche con WebKit: Safari è dove si rompono le cose. Il WebKit automatico non disegna le View Transitions: vanno provate su un Safari vero.
- CSS `view()` su `<span>` in linea dà a tutte le parole la stessa progressione: servono `inline-block`.
