import type { ComponentProps, ReactNode } from "react";
import { TransitionLink } from "@/components/site/transition-link";

/*
  Link del kit: i blocchi non scelgono mai il tipo di link, lo sceglie l'href.
  - "/..." interno: TransitionLink del sito (con la tenda).
  - "#..." ancora nella pagina, "mailto:" e "tel:": <a> normale.
  - "http..." esterno: nuova scheda, annunciata a chi usa un lettore di schermo.
*/
type AnchorProps = Omit<ComponentProps<"a">, "href" | "children">;

export interface KitLinkProps extends AnchorProps {
  href: string;
  children: ReactNode;
}

export function isInternalHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

export function KitLink({ href, children, ...rest }: KitLinkProps) {
  if (isInternalHref(href)) {
    return (
      <TransitionLink href={href} {...rest}>
        {children}
      </TransitionLink>
    );
  }

  const external = /^https?:\/\//.test(href) || href.startsWith("//");
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className="sr-only"> (si apre in una nuova scheda)</span>
      </a>
    );
  }

  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
