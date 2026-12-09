"use client";

import { openConsentPreferences } from "@/components/site/consent/consent-store";

interface ConsentPreferencesLinkProps {
  className?: string;
}

// Revoca e modifica del consenso da qualunque pagina: il GDPR vuole che sia facile come darlo
export function ConsentPreferencesLink({ className = "" }: ConsentPreferencesLinkProps) {
  return (
    <button
      type="button"
      onClick={(event) => {
        // Safari non mette a fuoco i bottoni al clic: senza, il banner non saprebbe dove riportare il focus
        event.currentTarget.focus();
        openConsentPreferences();
      }}
      className={className}
    >
      Preferenze cookie
    </button>
  );
}
