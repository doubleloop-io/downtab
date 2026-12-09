// Il "via libera" alle animazioni d'entrata delle pagine.
// Finché il preloader o la tenda coprono lo schermo, le intro aspettano: partire sotto la copertura
// vorrebbe dire perderle. Stato a livello di modulo perché lo condividono componenti lontani nell'albero.

type RevealListener = () => void;

const holds = new Set<symbol>();
const listeners = new Set<RevealListener>();

// Il preloader lo decide lo script inline prima del primo paint, con la classe su <html>
function isPreloading() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("is-preloading");
}

export function isRevealHeld() {
  return holds.size > 0 || isPreloading();
}

function flush() {
  if (isRevealHeld()) return;
  const pending = [...listeners];
  listeners.clear();
  pending.forEach((listener) => listener());
}

// Blocca il via libera; restituisce la funzione che lo rilascia
export function holdReveal() {
  const token = Symbol("reveal-hold");
  holds.add(token);
  return () => {
    holds.delete(token);
    flush();
  };
}

// Chiamata dal preloader quando la pagina comincia a scoprirsi
export function endPreload() {
  document.documentElement.classList.remove("is-preloading");
  flush();
}

/*
  Esegue listener appena la pagina è visibile: subito se nulla la copre,
  altrimenti quando preloader o tenda iniziano ad aprirsi. Restituisce la funzione per annullare.
  Uso tipico dentro useGSAP:
    const intro = gsap.timeline({ paused: true }) ...
    const cancel = whenRevealed(() => intro.play());
    return () => cancel();
*/
export function whenRevealed(listener: RevealListener) {
  if (!isRevealHeld()) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
