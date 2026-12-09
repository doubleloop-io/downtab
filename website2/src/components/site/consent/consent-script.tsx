"use client";

import Script from "next/script";
import { type ConsentCategory, useConsent } from "@/components/site/consent/consent-store";

interface ConsentScriptProps {
  category: ConsentCategory;
  // Identificativo unico: next/script lo usa per non caricare due volte lo stesso script
  id: string;
  src?: string;
  // Codice in linea (es. la configurazione di gtag), eseguito dopo src se entrambi presenti
  inline?: string;
}

/*
  Script di terze parti montato SOLO se la categoria è stata accettata: prima della scelta non parte
  nessuna richiesta. Uso, nel layout dentro <body>:
    <ConsentScript category="statistics" id="gtag" src="https://www.googletagmanager.com/gtag/js?id=G-XXXX" />
*/
export function ConsentScript({ category, id, src, inline }: ConsentScriptProps) {
  const consent = useConsent();
  if (!consent?.[category]) return null;

  return (
    <>
      {src ? <Script id={id} src={src} strategy="afterInteractive" /> : null}
      {inline ? (
        <Script id={`${id}-inline`} strategy="afterInteractive">
          {inline}
        </Script>
      ) : null}
    </>
  );
}
