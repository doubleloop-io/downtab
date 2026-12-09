# Token e convenzioni

Token in `src/app/globals.css` (`@theme`). I colori in esadecimale per OG e theme-color stanno anche in `BRAND_COLORS` di `src/lib/site.ts`: i due elenchi vanno tenuti uguali.

## Colori (da DESIGN.md, approvato il 2026-12-04)
| Classe | Hex | Uso |
|---|---|---|
| `carta` | #ffffff | fondo principale |
| `nebbia` | #f6f6f8 | fondo alternato; box dei dettagli su carta; capsule dei tasti |
| `inchiostro` | #17171a | titoli e testo; fondo della sezione scura e del footer |
| `notte` | #232328 | box e capsule nella sezione scura |
| `grafite` | #5c5d68 | testo secondario, frasi chiave |
| `argento` | #a6a7b2 | testo secondario su inchiostro |
| `linea` | #e3e3e8 | bordi e divisori (su fondo scuro: carta al 12%) |
| `indaco` | #5e5ce6 | parole in evidenza, pulsante principale, focus, capsula premuta |

Campiture delle sezioni (`data-surface`): `carta`, `nebbia`, `inchiostro`.

## Contrasti (misurati, DESIGN.md)
inchiostro/carta 17,9 · inchiostro/nebbia 16,6 · grafite/carta 6,5 · grafite/nebbia 6,0 · argento/inchiostro 7,5 ·
indaco/carta 5,1 · indaco/nebbia 4,7 · carta/indaco 5,1 (pulsante) · carta/notte 15,6 · argento/notte 6,5 ·
indaco/inchiostro 3,5: solo testo grande (frasi chiave) e contorni.

## Ruoli
Mappatura per i moduli del repertorio in `globals.css`: surface carta, surface-alt nebbia, inverse inchiostro, ink-muted grafite, ink-inverse-muted argento, emph indaco.

## Tipografia
- Coppia C01: Geist (titoli e testo, 400 e 500) e Geist Mono 500 (etichette, codice, versione, tasti), in `layout.tsx` con `next/font/google`.
- Scala di DESIGN.md in `@theme`: `micro` (etichetta 11-13), `code` (13-14), `small`, `body` (14-17, cqi), `box` (16-17), `invite` (13-16), `button` (15), `lead` (sottotitolo 17-24, cqi), `key` (frase chiave 26-40), `title` (titolo di sezione 32-56), `giant` (nome nel footer 24/22 vw). Titolo d'apertura: classe `.hero-title` (9,4 cqi, 12,7 cqi sotto i 672 px, minimo 40 px).
- Parole in evidenza: solo colore indaco (`AccentText`, `*parola*`). Tasti: `.keycap` (capsula), `Keys` e `RichText` in `components/home/`.
- ⌘ ⌥ ⇧ ⌃ non sono nei sottoinsiemi di Geist Mono serviti da Google: `.key-symbol` li prende dal carattere di sistema. ↓ e ` sono in Geist Mono.

## Movimento
- CSS: `ease-out-expo`, `ease-out-quart`, `ease-in-out-expo`, `ease-brand`; durate `--duration-fast` 200ms, `--duration-base` 450ms, `--duration-slow` 900ms, `--duration-reveal` 1400ms.
- GSAP (`@/lib/gsap`, unico punto di import): `EASE.out` (expo.out), `EASE.outSoft` (power4.out), `EASE.inOut` (expo.inOut), `EASE.brand`; `DURATION.fast/base/slow/reveal` in secondi. Query: `FULL_MOTION_QUERY`, `REDUCED_MOTION_QUERY`, `MOBILE_QUERY`, `FINE_POINTER_QUERY`.
- Plugin registrati: ScrollTrigger, SplitText, CustomEase. Gli altri (Flip, DrawSVG, Draggable, Inertia...) si aggiungono in `lib/gsap.ts` quando servono.
- Movimento ridotto: `transition: none !important` (non 0.01ms: JS leggerebbe misure vecchie), niente Lenis, niente preloader, niente tenda, `data-reveal` visibile.

## Layout
- `site-grid`: 4 colonne su mobile, 12 da 768px, margini `--margin` (16/24/32px), gutter `--gutter`.
- `site-x`: solo i margini laterali.
- `--nav-height` (64/72px): il contenuto in cima alla sezione parte sotto la nav.
- `--cta-bar-height`: altezza della barra CTA mobile (0 se spenta o da 768px).

## Convenzioni obbligatorie
- Ogni `<section>` dichiara `data-surface="carta|nebbia|inchiostro"`. La nav a pillola non cambia colore (DESIGN.md).
- Anti-flash: `data-reveal` nasconde l'elemento finché GSAP non lo mostra (`autoAlpha`), **sempre con `fromTo`**, mai `from`. Con movimento ridotto il CSS lo mostra da solo.
- Le intro di apertura pagina partono con `whenRevealed()` da `@/lib/reveal` (aspetta preloader e tenda). Gli h1 di `SectionHeading` lo fanno già.
- Link interni sempre con `TransitionLink` o `Button`, mai `next/link` diretto: salterebbero la tenda.
- Niente classi `translate-*`/`rotate-*`/`scale-*` di Tailwind su elementi animati da GSAP: in Tailwind v4 usano le proprietà `translate`/`rotate`/`scale`, che si sommano al `transform` di GSAP. Stato iniziale con `style={{ transform: ... }}` inline.
- `position: fixed` dentro contenitori ritagliati non è affidabile su Safari: simulare con contro-traslazione (come il footer).
- Numeri italiani: `formatNumber()` in `lib/utils.ts` (`useGrouping: "always"`).
- Metadata di pagina sempre con `pageMetadata()` di `lib/metadata.ts`: un `openGraph` scritto a mano cancella l'immagine OG del layout.
- Script di terze parti solo con `<ConsentScript>` e solo se `CONSENT_ENABLED`.

## Aggiunte del 2026-12-04 (correzioni di Guido, DESIGN.md)
- `--color-card-riposo` #fbfbfc (nel codice: nebbia al 44% su carta con color-mix, dal 2026-12-06): fondo a riposo delle card con ombra (`.card-soft`), al passaggio del mouse carta in 200 ms (solo puntatore; movimento ridotto: istantaneo).
- `--shadow-card` (utility `shadow-card`): ombra a strati di alignui.com, con il filo di 1 px dentro; le card che la usano non hanno il bordo linea.
- `--color-indaco-chiaro` #8e8dee (nel codice: indaco al 70% verso carta con color-mix, dal 2026-12-06): solo icone della sezione scura (4,5:1 sul riquadro indaco al 18% su notte; 5,4:1 su notte). Mai testo.
- `--text-answer`: risposte delle Domande, 16 px telefono, 18 px desktop, interlinea 1,625.
- `.hero-grid`: trama quadrettata dell'apertura, 112 px, linea al 70%, maschere radiali intersecate (bordi e centro).
- `IconTile` (`components/home/icon-tile.tsx`): riquadro 44 px, raggio 14, indaco al 10% (scuro: 18%), icona Phosphor regular 20 px da `@phosphor-icons/react/dist/ssr`.

## Nav, 2026-12-06
- Pillola della nav (`.nav-pill`): carta all'85% dove c'è la sfocatura dietro, carta al 94% dove il browser non la supporta.
