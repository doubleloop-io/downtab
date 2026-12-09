"use client";

import { useRef } from "react";
import { DURATION, EASE, FINE_POINTER_QUERY, FULL_MOTION_QUERY, gsap, useGSAP } from "@/lib/gsap";
import { DARK_SURFACES, toSurface } from "@/lib/site";

// Solo con un puntatore preciso e movimento pieno: su touch il cursore non esiste e il magnetismo non ha senso
const CURSOR_QUERY = `${FULL_MOTION_QUERY} and ${FINE_POINTER_QUERY}`;

type CursorState = "default" | "link" | "label" | "magnetic" | "hidden";

// Un solo cerchio da 88px che scala: lo stato cambia la scala, mai le dimensioni
const CURSOR_SCALE: Record<CursorState, number> = {
  default: 0.12,
  link: 0.5,
  label: 1,
  magnetic: 0,
  hidden: 0,
};

// Sui link il cerchio si allarga ma diventa un alone: il testo sotto resta leggibile
const CURSOR_OPACITY: Record<CursorState, number> = {
  default: 1,
  link: 0.16,
  label: 1,
  magnetic: 1,
  hidden: 1,
};

interface MagnetHandle {
  target: HTMLElement;
  label: HTMLElement | null;
  tx: gsap.QuickToFunc;
  ty: gsap.QuickToFunc;
  lx: gsap.QuickToFunc | null;
  ly: gsap.QuickToFunc | null;
}

/*
  Cursore del sito e magnetismo dei bottoni (si accende con MAGNETIC_CURSOR_ENABLED in lib/constants.ts), con delega degli eventi: funziona anche sugli elementi
  montati dopo (cambio pagina). Attributi da mettere nel markup:
  - data-magnetic-area su un contenitore con dentro data-magnetic (e facoltativo data-magnetic-label): Button lo fa da solo
  - data-cursor="link" per ingrandire il cursore su un elemento cliccabile non standard
  - data-cursor-label="Trascina" per mostrare un'etichetta nel cursore (gallerie, video)
*/
export function MagneticCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(CURSOR_QUERY, () => {
      const cursor = cursorRef.current;
      const labelNode = labelRef.current;
      if (!cursor || !labelNode) return;

      gsap.set(cursor, { scale: 0, opacity: 1 });
      // Inseguimento morbido ma non pigro: deve sembrare attaccato alla mano, non trascinato
      const xTo = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
      const yTo = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
      const magnets = new WeakMap<HTMLElement, MagnetHandle>();
      let state: CursorState = "hidden";
      let placed = false;
      let activeArea: HTMLElement | null = null;
      let surfaceFrame = 0;
      let lastPoint = { x: 0, y: 0 };

      const setState = (next: CursorState, text = "") => {
        if (next === "label") labelNode.textContent = text;
        if (next === state) return;
        state = next;
        gsap.to(cursor, {
          scale: CURSOR_SCALE[next],
          opacity: CURSOR_OPACITY[next],
          duration: next === "hidden" || next === "magnetic" ? DURATION.base : DURATION.slow,
          ease: EASE.out,
          overwrite: "auto",
        });
        gsap.to(labelNode, {
          opacity: next === "label" ? 1 : 0,
          duration: next === "label" ? DURATION.base : DURATION.fast,
          delay: next === "label" ? 0.1 : 0,
          overwrite: "auto",
        });
      };

      const getMagnet = (area: HTMLElement) => {
        const existing = magnets.get(area);
        if (existing) return existing;
        const target = area.querySelector<HTMLElement>("[data-magnetic]");
        if (!target) return null;
        const label = area.querySelector<HTMLElement>("[data-magnetic-label]");
        const handle: MagnetHandle = {
          target,
          label,
          tx: gsap.quickTo(target, "x", { duration: 0.6, ease: "power3" }),
          ty: gsap.quickTo(target, "y", { duration: 0.6, ease: "power3" }),
          lx: label ? gsap.quickTo(label, "x", { duration: 0.6, ease: "power3" }) : null,
          ly: label ? gsap.quickTo(label, "y", { duration: 0.6, ease: "power3" }) : null,
        };
        magnets.set(area, handle);
        return handle;
      };

      // Il rilascio è elastico: il bottone torna al suo posto con un piccolo rimbalzo
      const releaseArea = (area: HTMLElement) => {
        const handle = magnets.get(area);
        if (!handle) return;
        gsap.to([handle.target, handle.label].filter(Boolean), {
          x: 0,
          y: 0,
          duration: 1.1,
          ease: "elastic.out(1, 0.35)",
          overwrite: true,
        });
      };

      // Colore del cursore dalla campitura sotto il puntatore
      const updateSurface = () => {
        surfaceFrame = 0;
        const under = document.elementFromPoint(lastPoint.x, lastPoint.y);
        const surface = toSurface(under?.closest<HTMLElement>("[data-surface]")?.dataset.surface);
        // Fondi scuri: il cursore diventa chiaro per restare visibile
        cursor.dataset.tone = surface && DARK_SURFACES.includes(surface) ? "light" : "dark";
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        lastPoint = { x: event.clientX, y: event.clientY };
        if (!placed) {
          gsap.set(cursor, { x: event.clientX, y: event.clientY });
          placed = true;
        }
        xTo(event.clientX);
        yTo(event.clientY);
        if (!surfaceFrame) surfaceFrame = requestAnimationFrame(updateSurface);

        const target = event.target instanceof Element ? event.target : null;
        const area = target?.closest<HTMLElement>("[data-magnetic-area]") ?? null;
        if (area !== activeArea) {
          if (activeArea) releaseArea(activeArea);
          activeArea = area;
        }
        if (area) {
          const handle = getMagnet(area);
          if (handle) {
            const rect = area.getBoundingClientRect();
            const dx = event.clientX - (rect.left + rect.width / 2);
            const dy = event.clientY - (rect.top + rect.height / 2);
            handle.tx(dx * 0.35);
            handle.ty(dy * 0.35);
            handle.lx?.(dx * 0.16);
            handle.ly?.(dy * 0.16);
          }
          setState("magnetic");
          return;
        }

        const labelled = target?.closest<HTMLElement>("[data-cursor-label]");
        if (labelled) {
          setState("label", labelled.dataset.cursorLabel ?? "");
          return;
        }
        const clickable = target?.closest("a, button, summary, [data-cursor='link']");
        setState(clickable ? "link" : "default");
      };

      const onLeave = () => {
        if (activeArea) releaseArea(activeArea);
        activeArea = null;
        setState("hidden");
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);

      return () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        cancelAnimationFrame(surfaceFrame);
      };
    });

    return () => mm.revert();
  });

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-tone="dark"
      className="pointer-events-none fixed top-0 left-0 z-80 -mt-11 -ml-11 hidden size-22 place-items-center rounded-full bg-inchiostro text-carta opacity-0 transition-colors duration-(--duration-base) data-[tone=light]:bg-carta data-[tone=light]:text-inchiostro pointer-fine:grid"
    >
      <span ref={labelRef} className="type-micro opacity-0" />
    </div>
  );
}
