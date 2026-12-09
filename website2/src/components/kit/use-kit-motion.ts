"use client";

import { useSyncExternalStore } from "react";
import type { KitMotion } from "@/components/kit/kit-types";
import { CustomEase, REDUCED_MOTION_QUERY } from "@/lib/gsap";

/*
  Movimento dei blocchi in due passi:
  1. useKitMotion(motion): la regia del blocco ("none" | "sobrio" | "espressivo"), forzata a "none"
     con prefers-reduced-motion. Da usare nel render (es. data-reveal solo se il livello non è "none")
     e come dipendenza di useGSAP, sempre con revertOnUpdate: true. In una pagina generata dal server il primo
     render usa il movimento pieno e solo dopo l'idratazione passa a "none": senza revert le animazioni già
     create resterebbero vive anche con movimento ridotto.
  2. readKitMotion(elemento, livello): dentro useGSAP legge dal CSS l'intensità del brand
     (--motion-tempo, --motion-amplitude, --ease-brand, --ease-brand-out) e dà funzioni pronte:
     lo stesso blocco è lento e corto in un brand, rapido o ampio in un altro, senza cambiare codice.
*/

/*
  Movimento ridotto per scelta del sito: <html data-motion="ridotto"> (lo scrive per esempio il blocco
  ingresso/soglia quando il visitatore sceglie la modalità ridotta) vale come prefers-reduced-motion.
*/
function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => {
    media.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

const getSnapshot = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches || document.documentElement.dataset.motion === "ridotto";
// Sul server si assume movimento pieno: con movimento ridotto il CSS mostra comunque i data-reveal
const getServerSnapshot = () => false;

export function useKitMotion(motion: KitMotion = "sobrio"): KitMotion {
  const reduced = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return reduced ? "none" : motion;
}

export interface KitMotionTokens {
  level: KitMotion;
  espressivo: boolean;
  // Moltiplicatori del brand (1 = neutro)
  tempo: number;
  amplitude: number;
  // Curve GSAP del brand: "out" per le entrate, "inOut" per i passaggi (maschere, tende)
  ease: { out: string; inOut: string };
  // Secondi scalati sul tempo del brand
  duration: (seconds: number) => number;
  // Distanze (px, %, gradi) scalate sull'ampiezza del brand
  distance: (value: number) => number;
}

const easeCache = new Map<string, string>();

// "cubic-bezier(a, b, c, d)" → CustomEase con la stessa curva; altrimenti la curva di riserva
function toGsapEase(value: string, fallback: string) {
  const match = value.match(/cubic-bezier\(([^)]+)\)/);
  if (!match) return fallback;
  const points = match[1].split(",").map((point) => Number.parseFloat(point));
  if (points.length !== 4 || points.some((point) => Number.isNaN(point))) return fallback;
  const key = points.join(",");
  const cached = easeCache.get(key);
  if (cached) return cached;
  const name = `kit-${easeCache.size}`;
  // Da cubic-bezier a tracciato SVG: GSAP legge "M0,0 C x1,y1 x2,y2 1,1"
  CustomEase.create(name, `M0,0 C${points[0]},${points[1]} ${points[2]},${points[3]} 1,1`);
  easeCache.set(key, name);
  return name;
}

function readNumber(styles: CSSStyleDeclaration, name: string, fallback: number) {
  const value = Number.parseFloat(styles.getPropertyValue(name));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function readKitMotion(element: Element, level: KitMotion): KitMotionTokens {
  const styles = getComputedStyle(element);
  const tempo = readNumber(styles, "--motion-tempo", 1);
  const amplitude = readNumber(styles, "--motion-amplitude", 1);
  return {
    level,
    espressivo: level === "espressivo",
    tempo,
    amplitude,
    ease: {
      out: toGsapEase(styles.getPropertyValue("--ease-brand-out"), "expo.out"),
      inOut: toGsapEase(styles.getPropertyValue("--ease-brand"), "expo.inOut"),
    },
    duration: (seconds) => seconds * tempo,
    distance: (value) => value * amplitude,
  };
}
