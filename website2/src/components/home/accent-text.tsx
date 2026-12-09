import { Fragment, type ReactNode } from "react";

/*
  Frase chiave con le parole in evidenza: "*parole*" in indaco (COPY.md), stesso carattere e stesso peso.
  Gli asterischi non vanno a schermo.
*/
export function AccentText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, index): ReactNode => {
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return (
            <span key={index} className="text-indaco">
              {part.slice(1, -1)}
            </span>
          );
        }
        return part ? <Fragment key={index}>{part}</Fragment> : null;
      })}
    </>
  );
}
