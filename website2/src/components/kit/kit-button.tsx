import type { ReactNode } from "react";
import { KitLink } from "@/components/kit/kit-link";

/*
  Bottone del kit. Colori contestuali: giusto su qualunque campitura (data-surface) senza saperlo.
  - primary: pieno nel colore del testo; al passaggio l'accento sale dal basso
  - secondary: contorno nel colore del testo; al passaggio si riempie
  - accent: pieno nell'accento (non usarlo su una sezione data-surface="accent": sparirebbe)
  Forma, carattere, maiuscolo e tracking li decide il brand (--radius-button, --button-*).
*/
export type KitButtonVariant = "primary" | "secondary" | "accent";

interface KitButtonCommonProps {
  children: ReactNode;
  variant?: KitButtonVariant;
  // Freccia finale; false per toglierla
  arrow?: boolean;
  // Area magnetica per il cursore del sito (data-magnetic del modello): senza cursore non fa nulla
  magnetic?: boolean;
  className?: string;
}

interface KitButtonLinkProps extends KitButtonCommonProps {
  href: string;
  type?: never;
  onClick?: never;
}

interface KitButtonActionProps extends KitButtonCommonProps {
  href?: never;
  type?: "button" | "submit";
  onClick?: () => void;
}

export type KitButtonProps = KitButtonLinkProps | KitButtonActionProps;

const VARIANT_CLASSES: Record<KitButtonVariant, { base: string; fill: string }> = {
  primary: {
    base: "bg-fg text-context hover:text-ink-accent focus-visible:text-ink-accent",
    fill: "bg-accent",
  },
  secondary: {
    base: "border border-fg text-fg hover:text-context focus-visible:text-context",
    fill: "bg-fg",
  },
  accent: {
    base: "bg-accent text-ink-accent hover:text-context focus-visible:text-context",
    fill: "bg-fg",
  },
};

export function KitButton({
  children,
  variant = "primary",
  arrow = true,
  magnetic = true,
  className = "",
  ...rest
}: KitButtonProps) {
  const styles = VARIANT_CLASSES[variant];
  const classes = `kit-button group/kit-button relative isolate inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden px-6 py-3.5 text-small transition-colors duration-(--duration-brand-fast) ease-brand ${styles.base} ${className}`;

  const label = (
    <>
      {/* Riempimento che sale dal basso: solo transform, nessun elemento animato da GSAP */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-(--duration-brand-fast) ease-brand group-hover/kit-button:scale-y-100 group-focus-visible/kit-button:scale-y-100 ${styles.fill}`}
      />
      <span data-magnetic-label className="flex items-center gap-3">
        {children}
        {arrow ? (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current" strokeWidth={1.8}>
            <path d="M3 13 13 3M5 3h8v8" />
          </svg>
        ) : null}
      </span>
    </>
  );

  const element =
    rest.href !== undefined ? (
      <KitLink href={rest.href} data-magnetic className={classes}>
        {label}
      </KitLink>
    ) : (
      <button type={rest.type ?? "button"} onClick={rest.onClick} data-magnetic className={classes}>
        {label}
      </button>
    );

  if (!magnetic) return element;

  // L'area magnetica è più grande del bottone: il margine negativo la rende invisibile al layout
  return (
    <span data-magnetic-area className="-m-4 inline-block p-4">
      {element}
    </span>
  );
}
