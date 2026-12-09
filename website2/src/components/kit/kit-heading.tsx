"use client";

import { Fragment, useRef, type ReactNode } from "react";
import type { KitHeadingLevel, KitMotion } from "@/components/kit/kit-types";
import { readKitMotion, useKitMotion, type KitMotionTokens } from "@/components/kit/use-kit-motion";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { whenRevealed } from "@/lib/reveal";

/*
  Titolo del kit: entra per righe con maschera (SplitText), la parola tra asterischi va nel carattere di accento.
  Testo: "Spazi che *reggono* il tempo" → "reggono" in kit-accent. "\n" forza un a capo.
  Due toni: "Nuovi prodotti.\n~Prodotti migliori.~" → la parte tra tilde nel secondario della campitura
  (text-fg-muted, AA sui fondi surface, surface-alt e inverse dei brand). Vale riga per riga (per due righe in grigio:
  "~prima~\n~seconda~") e accetta un *accento* dentro. Su data-surface="accent" il secondario coincide col testo:
  lì i due toni non si vedono. Senza tilde nel testo non cambia nulla.
  Movimento: "sobrio" le righe salgono dalla maschera; "espressivo" salgono le lettere, con una leggera rotazione;
  "none" (o prefers-reduced-motion) titolo fermo e visibile.
  I blocchi che compongono titoli a mano (righe con immagini, rientri) usano direttamente splitReveal e AccentText.
*/

// "*parola*" → corsivo di accento dentro un pezzo di riga
function renderAccents(text: string, accentClassName: string) {
  return text.split(/(\*[^*]+\*)/g).map((part, partIndex): ReactNode => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      // pr: il corsivo sporge a destra, senza margine la maschera taglia l'ultima lettera
      return (
        <em key={partIndex} className={`kit-accent pr-[0.06em] ${accentClassName}`}>
          {part.slice(1, -1)}
        </em>
      );
    }
    return part ? <Fragment key={partIndex}>{part}</Fragment> : null;
  });
}

// "*parola*" → corsivo di accento, "~frase~" → secondo tono, "\n" → a capo. Nessun HTML dai contenuti: solo questi tre segni
export function AccentText({ text, accentClassName = "" }: { text: string; accentClassName?: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 ? <br /> : null}
          {line.split(/(~[^~]+~)/g).map((part, partIndex): ReactNode => {
            if (part.startsWith("~") && part.endsWith("~") && part.length > 2) {
              return (
                <span key={partIndex} className="text-fg-muted">
                  {renderAccents(part.slice(1, -1), accentClassName)}
                </span>
              );
            }
            return part ? <Fragment key={partIndex}>{renderAccents(part, accentClassName)}</Fragment> : null;
          })}
        </Fragment>
      ))}
    </>
  );
}

/*
  Come whenRevealed, ma aspetta anche i caratteri: con font-display swap il titolo verrebbe ridiviso
  a metà entrata. Restituisce la funzione per annullare.
*/
export function whenFontsRevealed(listener: () => void) {
  let cancelled = false;
  let cancelReveal = () => {};
  void document.fonts.ready.then(() => {
    if (!cancelled) cancelReveal = whenRevealed(listener);
  });
  return () => {
    cancelled = true;
    cancelReveal();
  };
}

export interface SplitRevealOptions {
  // Lettere invece di righe: la versione espressiva
  chars?: boolean;
  // Secondi prima dell'entrata, già nel tempo del brand
  delay?: number;
}

/*
  Divide uno o più elementi in righe mascherate e prepara la timeline d'entrata (in pausa).
  autoSplit ridivide quando arrivano i font o cambia la larghezza: la timeline si ricostruisce sulle righe nuove
  senza ripartire da capo. Chiamare dentro useGSAP; revert() nel cleanup.
*/
export function splitReveal(target: HTMLElement | HTMLElement[], motion: KitMotionTokens, options: SplitRevealOptions = {}) {
  const targets = Array.isArray(target) ? target : [target];
  const timeline = gsap.timeline({ paused: true });
  let started = false;
  const splits: SplitText[] = [];

  const rebuild = () => {
    const progress = timeline.progress();
    timeline.clear();
    splits.forEach((split, index) => {
      const at = (options.delay ?? 0) + index * motion.duration(0.08);
      if (options.chars && split.chars.length) {
        timeline.fromTo(
          split.chars,
          { yPercent: 118, rotate: motion.distance(7) },
          {
            yPercent: 0,
            rotate: 0,
            duration: motion.duration(1.15),
            ease: motion.ease.out,
            stagger: motion.duration(0.024),
          },
          at,
        );
      } else if (split.lines.length) {
        timeline.fromTo(
          split.lines,
          { yPercent: 118 },
          { yPercent: 0, duration: motion.duration(1.2), ease: motion.ease.out, stagger: motion.duration(0.09) },
          at,
        );
      }
    });
    timeline.progress(started ? Math.max(progress, 0.001) : 0);
  };

  targets.forEach((element) => {
    const split = SplitText.create(element, {
      type: options.chars ? "lines,chars" : "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        // Maschera allargata: accenti delle maiuscole sopra, discendenti e corsivo sotto (0,22em per il corsivo)
        gsap.set(self.masks, {
          paddingTop: "0.2em",
          marginTop: "-0.2em",
          paddingBottom: "0.22em",
          marginBottom: "-0.22em",
          paddingRight: "0.08em",
          marginRight: "-0.08em",
        });
        // Alla prima divisione non tutte le istanze esistono ancora: si ricostruisce quando ci sono tutte
        if (splits.length === targets.length) rebuild();
        gsap.set(element, { autoAlpha: 1 });
      },
    });
    splits.push(split);
  });
  rebuild();

  return {
    timeline,
    play() {
      started = true;
      timeline.play();
    },
    revert() {
      timeline.kill();
      splits.forEach((split) => split.revert());
    },
  };
}

type HeadingSize = "title" | "display" | "giant";

const SIZE_CLASSES: Record<HeadingSize, string> = {
  title: "text-title",
  display: "text-display",
  giant: "text-giant",
};

export interface KitHeadingProps {
  // "*parola*" nel corsivo di accento, "~frase~" nel secondo tono, "\n" a capo
  text: string;
  headingLevel?: KitHeadingLevel;
  size?: HeadingSize;
  motion?: KitMotion;
  // "load": all'apertura della pagina (dopo preloader e tenda); "scroll": quando entra in vista. Default: load per h1
  trigger?: "load" | "scroll";
  // Secondi, prima di essere scalati sul tempo del brand
  delay?: number;
  id?: string;
  className?: string;
}

export function KitHeading({
  text,
  headingLevel: Tag = "h2",
  size = "title",
  motion = "sobrio",
  trigger,
  delay = 0,
  id,
  className = "",
}: KitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const level = useKitMotion(motion);
  const when = trigger ?? (Tag === "h1" ? "load" : "scroll");

  useGSAP(
    () => {
      const element = ref.current;
      if (!element || level === "none") return;
      const tokens = readKitMotion(element, level);
      const reveal = splitReveal(element, tokens, { chars: tokens.espressivo, delay: tokens.duration(delay) });

      let cancel = () => {};
      if (when === "load") {
        cancel = whenFontsRevealed(reveal.play);
      } else {
        const trigger = ScrollTrigger.create({ trigger: element, start: "top 88%", once: true, onEnter: reveal.play });
        cancel = () => trigger.kill();
      }

      return () => {
        cancel();
        reveal.revert();
      };
    },
    { scope: ref, dependencies: [level, when, delay, text], revertOnUpdate: true },
  );

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal={level === "none" ? undefined : ""}
      className={`kit-display ${SIZE_CLASSES[size]} ${className}`}
    >
      <AccentText text={text} />
    </Tag>
  );
}
