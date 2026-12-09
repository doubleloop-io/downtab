"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { usePageTransition } from "@/components/site/page-transition-provider";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
};

// Link interno con la tenda. Da usare al posto di next/link per ogni navigazione tra pagine del sito
export function TransitionLink({ href, children, ...rest }: TransitionLinkProps) {
  const { navigate } = usePageTransition();

  return (
    <Link
      href={href}
      // onNavigate scatta solo per la navigazione interna: Cmd+clic e nuove schede restano normali
      onNavigate={(event) => {
        if (navigate(href)) event.preventDefault();
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
