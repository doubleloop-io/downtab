"use client";

import { useEffect, useRef, useState } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/constants";

interface HeroKeyProps {
  // id della sezione a cui si scende
  target: string;
}

// Un tasto premuto in un campo o con un modificatore non è il gesto: lo si lascia al browser
function isTypingTarget(element: EventTarget | null) {
  if (!(element instanceof HTMLElement)) return false;
  return element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName);
}

/*
  Capsula ↓ (strato firma, da zero). Chi visita fa il gesto nuovo dell'app nel primo secondo:
  - desktop: premi ↓ in cima alla pagina e la capsula si abbassa in indaco mentre la pagina scende al Gesto.
    Più giù ↓ resta lo scorrimento nativo (la capsula si abbassa comunque finché è in vista);
  - telefono: è un collegamento alla sezione e si abbassa al tocco;
  - movimento ridotto: nessuno spostamento, cambia solo colore; il salto alla sezione è immediato.
*/
export function HeroKey({ target }: HeroKeyProps) {
  const [pressed, setPressed] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const releaseTimer = useRef<number | null>(null);

  useEffect(() => {
    const goDown = () => {
      const section = document.getElementById(target);
      if (!section) return;
      const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    };

    const inView = () => {
      const rect = linkRef.current?.getBoundingClientRect();
      return Boolean(rect && rect.bottom > 0 && rect.top < window.innerHeight);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowDown" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isTypingTarget(event.target) || document.documentElement.style.overflow === "hidden") return;
      if (!inView()) return;
      if (releaseTimer.current !== null) window.clearTimeout(releaseTimer.current);
      setPressed(true);
      // Solo dalla cima della pagina ↓ diventa "scendi di un livello": altrove resta lo scorrimento nativo
      if (window.scrollY < 8 && !event.repeat) {
        event.preventDefault();
        goDown();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key !== "ArrowDown") return;
      // Un tocco rapido deve comunque vedersi: la capsula resta giù almeno un attimo
      releaseTimer.current = window.setTimeout(() => setPressed(false), 140);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (releaseTimer.current !== null) window.clearTimeout(releaseTimer.current);
    };
  }, [target]);

  const release = () => {
    if (releaseTimer.current !== null) window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(() => setPressed(false), 140);
  };

  return (
    <a
      ref={linkRef}
      href={`#${target}`}
      aria-label="Press ↓ to see how it works"
      data-pressed={pressed ? "true" : "false"}
      onPointerDown={() => setPressed(true)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      className="hero-key-link mt-12 inline-flex min-h-11 items-center gap-4 md:mt-16"
    >
      <span aria-hidden="true" className="hero-key">
        ↓
      </span>
      <span aria-hidden="true" className="type-micro text-grafite">
        <span className="hidden md:inline">Press ↓</span>
        <span className="md:hidden">See how it works</span>
      </span>
    </a>
  );
}
