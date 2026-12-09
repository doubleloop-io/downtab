/*
  Una combinazione di tasti come capsule (DESIGN.md): "⌥⇧Tab" → [⌥] [⇧] [Tab].
  I modificatori sono una capsula ciascuno, il resto è un tasto solo. Il testo resta vero: un lettore di schermo legge i simboli.
*/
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

interface KeysProps {
  combo: string;
  className?: string;
}

export function Keys({ combo, className = "" }: KeysProps) {
  return (
    <kbd className={`inline-flex items-center gap-1 align-middle font-[inherit] ${className}`}>
      {splitCombo(combo).map((key, index) => (
        <kbd key={`${key}-${index}`} className="keycap">
          {MODIFIERS.has(key) ? <span className="key-symbol">{key}</span> : key === "`" ? <span className="key-grave">{key}</span> : key}
        </kbd>
      ))}
    </kbd>
  );
}
