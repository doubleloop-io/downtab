import { Fragment, type ReactNode } from "react";

/*
  Testo corrente con i tasti in capsula (DESIGN.md: i simboli dei tasti stanno in una capsula) e il codice in linea.
  - tasti: modificatori (⌘ ⌥ ⇧ ⌃) con l'eventuale Tab o ` che segue, ↓, ` da solo → capsule piccole;
  - §codice§ → Geist Mono.
  Le parole restano quelle di COPY.md: cambia solo l'impaginazione.
*/
const KEY_PATTERN = /([⌘⌥⇧⌃]+(?:Tab|`)?|↓|`)/g;
const MODIFIERS = new Set(["⌘", "⌥", "⇧", "⌃"]);

function splitCombo(combo: string) {
  const keys: string[] = [];
  let rest = combo;
  while (rest.length && MODIFIERS.has(rest[0])) {
    keys.push(rest[0]);
    rest = rest.slice(1);
  }
  if (rest) keys.push(rest);
  return keys;
}

function withKeys(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(KEY_PATTERN);
  return parts.map((part, index) => {
    if (!part) return null;
    if (index % 2 === 1) {
      // La punteggiatura subito dopo il tasto resta sulla stessa riga della capsula
      const trailing = parts[index + 1]?.match(/^[.,;:?!]+/)?.[0] ?? "";
      return (
        <span key={`${keyPrefix}-${index}`} className="whitespace-nowrap">
          <kbd className="inline-flex gap-[0.15em] align-baseline font-[inherit]">
            {splitCombo(part).map((key, keyIndex) => (
              <kbd key={keyIndex} className="keycap keycap-inline">
                {MODIFIERS.has(key) ? <span className="key-symbol">{key}</span> : key === "`" ? <span className="key-grave">{key}</span> : key}
              </kbd>
            ))}
          </kbd>
          {trailing}
        </span>
      );
    }
    // Toglie la punteggiatura già messa accanto al tasto precedente
    const text = index > 0 ? part.replace(/^[.,;:?!]+/, "") : part;
    return text ? <Fragment key={`${keyPrefix}-${index}`}>{text}</Fragment> : null;
  });
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(§[^§]+§)/g).map((part, index): ReactNode => {
        if (part.startsWith("§") && part.endsWith("§") && part.length > 2) {
          return (
            <code key={index} className="type-code text-[0.9em] text-fg">
              {part.slice(1, -1)}
            </code>
          );
        }
        return part ? <Fragment key={index}>{withKeys(part, String(index))}</Fragment> : null;
      })}
    </>
  );
}
