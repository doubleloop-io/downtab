# Sito (modello del kit creative lab)

Modello di partenza per siti vetrina: Next.js 16 App Router, TypeScript, Tailwind v4, npm, GSAP (ScrollTrigger, SplitText) e Lenis. Dentro ci sono già: nav che cambia colore sulle sezioni, menu mobile, tenda tra le pagine, footer rivelato, preloader, cursore magnetico, barra CTA mobile, consenso cookie (spento), SEO, `llms.txt`, intestazioni di sicurezza, noindex finché non lo togli.

Convenzioni e token: `TOKENS.md`. Istruzioni per Claude: `CLAUDE.md`.

## Comandi
```
npm install        # la prima volta
npm run dev        # sviluppo, http://localhost:3000
npm run build      # build di produzione
npm run start      # serve la build di produzione
npm run lint       # controllo del codice
```
I controlli (QA visiva, accessibilità, Lighthouse, sicurezza, testi) li lancia il kit creative lab, fase 6.

## Cosa si sostituisce (cerca `[DA SOSTITUIRE]`)
1. `src/lib/site.ts`: nome, ragione sociale, tagline, descrizione, tipo schema.org, indirizzo, contatti, menu (`NAV_ITEMS`), CTA, pagine (`ROUTES`).
2. Colori: `--color-*` in `src/app/globals.css` e gli stessi valori in `BRAND_COLORS` di `site.ts`. Rimisura i contrasti e scrivili in `TOKENS.md`. Aggiorna `src/app/icon.svg`.
3. Font: in `src/app/layout.tsx` (Google Fonts con `next/font/google`, oppure file con `next/font/local`). Regola `--display-weight` e `--display-variation` in `globals.css`.
4. Immagine di anteprima per la condivisione: `src/app/opengraph-image.tsx`.
5. Interruttori in `src/lib/constants.ts`: `PRELOADER_ENABLED`, `MAGNETIC_CURSOR_ENABLED`, `CTA_BAR_ENABLED`, `PRELOADER_SESSION_KEY`.
6. Contenuti: le sezioni in `src/components/home/` sono dimostrative, si sostituiscono. `/privacy` è un segnaposto da riscrivere.

## Indicizzazione
`NEXT_PUBLIC_NOINDEX` governa meta robots, header `X-Robots-Tag` e `robots.txt`:
- `1` o assente: noindex ovunque (anteprime, siti dimostrativi). È il default: un sito non finisce su Google per dimenticanza.
- `0`: indicizzabile, solo sulla produzione vera.

Il dominio canonico viene da `NEXT_PUBLIC_SITE_URL`; su Vercel, se manca, usa il dominio di produzione del progetto.

## Consenso cookie
Spento (`CONSENT_ENABLED = false` in `site.ts`): il modello non carica niente di terze parti, quindi non serve il banner. Se il sito aggiunge statistiche con cookie, pixel, mappe o video incorporati: `CONSENT_ENABLED = true`, ogni script con `<ConsentScript>` (in `src/components/site/consent/`), mai con `<Script>` diretto, e la sezione Cookie di `/privacy` riscritta.

## Vercel
Su Vercel le variabili si scrivono senza a capo finale. `NEXT_PUBLIC_NOINDEX=1` finché il sito non va online davvero; al go-live `0`, `NEXT_PUBLIC_SITE_URL` con il dominio vero e un nuovo deploy (le variabili `NEXT_PUBLIC_` entrano nella build).

GitHub: `.github/workflows/ci.yml` controlla lint, tipi e build su ogni pull request; `.github/dependabot.yml` apre una pull request a settimana con gli aggiornamenti minori.

## Downtab: note del progetto
- Versione mostrata nel sito: costante `VERSION` in `src/lib/site.ts` (da aggiornare a ogni rilascio, insieme a `LAST_MODIFIED` in `src/app/sitemap.ts`).
- Caratteri: Geist e Geist Mono da `next/font/google`, sottoinsiemi standard (nessun ritaglio a mano). I simboli ⌘ ⌥ ⇧ ⌃ non sono nei file serviti: li disegna il carattere di sistema (`.key-symbol` in `globals.css`).
- Scorrimento nativo (Lenis spento), tenda tra le pagine, preloader, cursore e barra in basso spenti: interruttori in `src/lib/constants.ts`.
- Video in `public/media/` (versione leggera per il telefono, senza audio); fonti in `CREDITS.txt`.
- `/privacy` è una bozza tecnica da far rivedere (testo fuori da COPY.md).
- Parità con la versione statica in `../website3`: `npm run parity` (build statica, poi confronto in Chrome headless di layout ed effetti di scorrimento su desktop e telefono; esce con 1 se trova differenze e mostra le prime). Serve Chrome installato, o `CHROME` con il percorso.
