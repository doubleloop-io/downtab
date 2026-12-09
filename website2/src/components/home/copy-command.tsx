"use client";

import { useEffect, useRef, useState } from "react";

interface CopyCommandProps {
  command: string;
  // Etichetta visibile sopra il campo, collegata con aria-labelledby
  labelId?: string;
}

/*
  Riga di comando in Geist Mono con il pulsante di copia (COPY.md: "Copy", poi "Copied").
  Il riscontro è interfaccia, non un effetto: il testo del pulsante cambia e lo annuncia ai lettori di schermo.
*/
export function CopyCommand({ command, labelId }: CopyCommandProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Appunti non disponibili (pagina non sicura o permesso negato): il comando resta selezionabile a mano
      setCopied(false);
    }
  };

  return (
    <div className="flex min-w-0 items-stretch gap-2 rounded-[6px] border border-linea bg-nebbia p-1.5 pl-3 text-inchiostro">
      <code
        aria-labelledby={labelId}
        className="type-code flex min-w-0 flex-1 items-center py-1.5 [overflow-wrap:anywhere] select-all"
      >
        {command}
      </code>
      <button
        type="button"
        onClick={copy}
        className="type-code inline-flex min-h-11 shrink-0 items-center rounded-[6px] border border-linea bg-carta px-3 text-inchiostro transition-colors duration-(--duration-fast) hover:border-indaco hover:text-indaco md:min-h-9"
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
