"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SMOOTH_SCROLL_ENABLED } from "@/lib/constants";
import { gsap, ScrollTrigger } from "@/lib/gsap";

interface SmoothScrollContextValue {
  // Getter e non valore: l'istanza cambia (o sparisce con movimento ridotto) senza far ridisegnare i consumer
  getLenis: () => Lenis | null;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({ getLenis: () => null });

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Scorrimento nativo (SMOOTH_SCROLL_ENABLED spento) o movimento ridotto: niente Lenis
    if (reducedMotion || !SMOOTH_SCROLL_ENABLED) {
      ScrollTrigger.refresh();
      return;
    }

    // anchors: i link #sezione scorrono con la stessa morbidezza, la nav fissa non copre il titolo
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 1, anchors: true });
    lenisRef.current = lenis;

    // Un solo loop: Lenis avanza sul ticker di GSAP, ScrollTrigger legge la posizione di Lenis
    const onTick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    // Se il preloader è partito prima di Lenis, la pagina deve restare ferma lo stesso
    if (document.documentElement.classList.contains("is-preloading")) lenis.stop();
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const getLenis = useCallback(() => lenisRef.current, []);

  return <SmoothScrollContext value={{ getLenis }}>{children}</SmoothScrollContext>;
}
