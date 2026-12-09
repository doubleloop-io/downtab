export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const FULL_MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

// Sotto questa soglia gli effetti passano alla versione semplificata
export const MOBILE_QUERY = "(max-width: 767px)";

// Cursore e magnetismo solo con un puntatore preciso: su touch non hanno senso
export const FINE_POINTER_QUERY = "(pointer: fine)";

/*
  Interruttori dei componenti globali, come da DIREZIONE.md ("Elementi di tutta la pagina"):
  tutti spenti. false li toglie dal layout senza altri ritocchi.
*/
// Preloader: non serve al racconto e ritarderebbe la prima schermata
export const PRELOADER_ENABLED = false;
// Cursore magnetico (08): la scheda lo esclude per gli strumenti, il pubblico lavora da tastiera
export const MAGNETIC_CURSOR_ENABLED = false;
// Barra fissa in basso su mobile: la pillola della nav ha già il pulsante di download
export const CTA_BAR_ENABLED = false;
// Tenda tra le pagine (14): spenta, pagina unica; i link interni sono navigazioni normali
export const PAGE_TRANSITION_ENABLED = false;
/*
  Scorrimento morbido (Lenis): spento. DIREZIONE.md lo tiene solo se frecce, spazio, Pag giù e ancore
  restano identici al nativo; il pubblico scorre da tastiera e la capsula ↓ conta su questo, quindi scorrimento nativo.
*/
export const SMOOTH_SCROLL_ENABLED = false;

// Chiave di sessione del preloader (spento)
export const PRELOADER_SESSION_KEY = "downtab-visited";
