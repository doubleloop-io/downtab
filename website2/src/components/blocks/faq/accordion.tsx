"use client";

import { useId, useRef, useState } from "react";
import { AccentText } from "@/components/kit/kit-heading";
import type { KitHeadingLevel, KitMotion, KitSurface } from "@/components/kit/kit-types";
import { readKitMotion, useKitMotion } from "@/components/kit/use-kit-motion";
import { CopyCommand } from "@/components/home/copy-command";
import { RichText } from "@/components/home/rich-text";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/*
  FAQ / ACCORDION, dal modulo M08 del repertorio, adattato per Downtab:
  - domande in gruppi, ognuno con la sua etichetta ("Before you install", "Troubleshooting");
  - risposte fatte di paragrafi e righe di codice (con il pulsante di copia), §così§ per il codice in linea;
  - movimento "sobrio" senza parti trasparenti (DIREZIONE.md, regola 2): i filetti si tracciano e le righe
    salgono di poco, il titolo resta fermo; con movimento ridotto tutto fermo, apertura immediata.
  Accessibile: bottone con aria-expanded e aria-controls dentro un titolo, risposta in una region collegata,
  nascosta anche ai lettori di schermo quando è chiusa. Altezza animata con grid-template-rows (solo CSS).
*/

export type FaqAnswerPart = { type: "text"; text: string } | { type: "code"; code: string };

export interface FaqAccordionItem {
  question: string;
  answer: FaqAnswerPart[];
}

export interface FaqAccordionGroup {
  label: string;
  items: FaqAccordionItem[];
}

export interface FaqAccordionProps {
  id?: string;
  // "*parola*" in indaco
  title: string;
  groups: FaqAccordionGroup[];
  headingLevel?: KitHeadingLevel;
  surface?: KitSurface | "carta" | "nebbia";
  motion?: KitMotion;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function FaqAccordion({ id, title, groups, headingLevel: Heading = "h2", surface = "surface", motion = "sobrio" }: FaqAccordionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-titolo`;
  const level = useKitMotion(motion);
  const QuestionTag = Heading === "h3" ? "h4" : "h3";
  const LabelTag = Heading === "h3" ? "h4" : "h3";
  const [open, setOpen] = useState<string[]>([]);

  const toggle = (key: string) => {
    setOpen((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  };

  // Entrata della sezione: filetti che si tracciano, righe che salgono di poco. Solo trasformazioni
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || level === "none") return;
      const { duration, distance, ease } = readKitMotion(root, level);
      const rows = gsap.utils.toArray<HTMLElement>("[data-faq-row]", root);
      const rules = gsap.utils.toArray<HTMLElement>("[data-faq-rule]", root);

      const intro = gsap.timeline({ paused: true });
      if (rules.length) {
        intro.fromTo(rules, { scaleX: 0 }, { scaleX: 1, duration: duration(1.2), ease: ease.inOut, stagger: duration(0.06) }, 0);
      }
      if (rows.length) {
        intro.fromTo(rows, { y: distance(16) }, { y: 0, duration: duration(0.9), ease: ease.out, stagger: duration(0.06) }, duration(0.1));
      }
      const trigger = ScrollTrigger.create({ trigger: root, start: "top 80%", once: true, onEnter: () => intro.play() });
      return () => {
        trigger.kill();
        intro.kill();
      };
    },
    { scope: rootRef, dependencies: [level], revertOnUpdate: true },
  );

  const panelTransition =
    level === "none" ? "" : "transition-[grid-template-rows] duration-[calc(var(--duration-brand)*0.75)] ease-(--ease-brand)";

  // Numerazione continua tra i gruppi: indice di partenza di ogni gruppo
  const offsets = groups.map((_, index) => groups.slice(0, index).reduce((sum, group) => sum + group.items.length, 0));

  return (
    <section ref={rootRef} id={id} data-surface={surface} aria-labelledby={titleId} className="kit-section section-space">
      <div className="wrap">
        <Heading id={titleId} className="kit-display text-center text-title">
          <AccentText text={title} accentClassName="text-fg-emph" />
        </Heading>

        {groups.map((group, groupIndex) => (
          <div key={group.label} className="mt-16 md:mt-24">
            <LabelTag className="type-micro text-fg-muted">{group.label}</LabelTag>
            <ul className="mt-5">
              {group.items.map((item, itemIndex) => {
                const number = offsets[groupIndex] + itemIndex + 1;
                const key = `${group.label}-${number}`;
                const expanded = open.includes(key);
                const buttonId = `${baseId}-domanda-${number}`;
                const panelId = `${baseId}-risposta-${number}`;
                return (
                  <li key={key} className="relative">
                    <span data-faq-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-fg-line" />
                    <div data-faq-row>
                      <QuestionTag>
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={expanded}
                          aria-controls={panelId}
                          onClick={() => toggle(key)}
                          className="group/faq grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 py-5 text-left focus-visible:-outline-offset-2 md:grid-cols-[repeat(12,minmax(0,1fr))] md:gap-x-(--gutter) md:py-7"
                        >
                          <span className="type-micro text-fg-muted tabular-nums md:col-span-1">{pad(number)}</span>
                          <span
                            className={`text-lead font-medium tracking-[-0.01em] text-balance md:col-span-9 ${
                              level === "none" ? "" : "transition-colors duration-(--duration-brand-fast)"
                            } text-fg group-hover/faq:text-fg-emph`}
                          >
                            {item.question}
                          </span>
                          {/* Più che diventa croce */}
                          <span
                            aria-hidden="true"
                            className={`relative grid size-9 place-items-center self-center justify-self-end rounded-full border md:col-span-2 md:size-10 ${
                              level === "none"
                                ? ""
                                : "transition-[rotate,background-color,color,border-color] duration-(--duration-brand) ease-(--ease-brand-out)"
                            } ${expanded ? "rotate-45 border-indaco bg-indaco text-carta" : "border-fg-line text-fg group-hover/faq:border-fg"}`}
                          >
                            <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current" strokeWidth={1.6}>
                              <path d="M8 2v12M2 8h12" />
                            </svg>
                          </span>
                        </button>
                      </QuestionTag>
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className={`grid ${panelTransition}`}
                        style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                      >
                        {/* Chiuso: invisibile anche ai lettori di schermo, ma solo a chiusura finita */}
                        <div
                          className={`min-h-0 overflow-hidden ${
                            expanded
                              ? "visible"
                              : `invisible ${level === "none" ? "" : "transition-[visibility] delay-[calc(var(--duration-brand)*0.75)]"}`
                          }`}
                        >
                          <div className="grid grid-cols-[2.5rem_1fr] gap-x-3 pb-7 md:grid-cols-[repeat(12,minmax(0,1fr))] md:gap-x-(--gutter) md:pb-10">
                            <div className="col-start-2 flex min-w-0 max-w-[62ch] flex-col gap-4 text-answer text-fg-muted md:col-span-8 md:col-start-2">
                              {item.answer.map((part, partIndex) =>
                                part.type === "code" ? (
                                  <CopyCommand key={partIndex} command={part.code} />
                                ) : (
                                  <p key={partIndex}>
                                    <RichText text={part.text} />
                                  </p>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <span data-faq-rule aria-hidden="true" className="block h-px origin-left bg-fg-line" />
          </div>
        ))}
      </div>
    </section>
  );
}
