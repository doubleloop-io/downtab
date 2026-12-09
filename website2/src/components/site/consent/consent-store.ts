"use client";

import { useSyncExternalStore } from "react";

export type ConsentCategory = "statistics" | "marketing";

export interface ConsentChoice {
  statistics: boolean;
  marketing: boolean;
  // Versione dell'informativa: se cambia, la scelta vecchia non vale più e il banner ritorna
  version: number;
  decidedAt: string;
}

export const CONSENT_CATEGORIES: { id: ConsentCategory; label: string; description: string }[] = [
  {
    id: "statistics",
    label: "Statistiche",
    description: "Ci dicono quante persone visitano il sito e quali pagine leggono, in forma aggregata.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Servono a mostrarti annunci pertinenti su altri siti e a misurarne l'efficacia.",
  },
];

// Da incrementare quando cambiano categorie o strumenti: chiede di nuovo il consenso a tutti
const CONSENT_VERSION = 1;
const STORAGE_KEY = "site-consent";
const CHANGE_EVENT = "site-consent-change";
const OPEN_EVENT = "site-consent-open";

function isChoice(value: unknown): value is ConsentChoice {
  if (typeof value !== "object" || value === null) return false;
  return (
    "statistics" in value &&
    typeof value.statistics === "boolean" &&
    "marketing" in value &&
    typeof value.marketing === "boolean" &&
    "version" in value &&
    value.version === CONSENT_VERSION
  );
}

// Cache della lettura: useSyncExternalStore vuole lo stesso oggetto finché il dato non cambia
let cachedRaw: string | null = null;
let cachedChoice: ConsentChoice | null = null;

function readChoice(): ConsentChoice | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage bloccato (navigazione privata, impostazioni): nessuna scelta salvata, il banner resta
    return null;
  }
  if (raw === cachedRaw) return cachedChoice;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    cachedChoice = isChoice(parsed) ? parsed : null;
  } catch {
    cachedChoice = null;
  }
  return cachedChoice;
}

export function saveConsent(choice: Record<ConsentCategory, boolean>) {
  const previous = readChoice();
  const next: ConsentChoice = { ...choice, version: CONSENT_VERSION, decidedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Senza storage la scelta vale solo per questa pagina: meglio che bloccare il sito
    cachedRaw = JSON.stringify(next);
    cachedChoice = next;
  }
  // Una categoria revocata non si "scarica": gli script già eseguiti restano in memoria, serve ricaricare
  const revoked = previous && ((previous.statistics && !next.statistics) || (previous.marketing && !next.marketing));
  if (revoked) {
    window.location.reload();
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// undefined = non ancora letto (server e primo render), null = nessuna scelta, oggetto = scelta fatta
export function useConsent(): ConsentChoice | null | undefined {
  return useSyncExternalStore(subscribe, readChoice, () => undefined);
}

// Riapre il pannello delle preferenze (link nel footer, bottone in /privacy)
export function openConsentPreferences() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onConsentOpen(listener: () => void) {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}
