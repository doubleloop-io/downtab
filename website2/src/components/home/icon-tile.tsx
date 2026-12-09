import type { Icon } from "@phosphor-icons/react";

/*
  Riquadro dell'icona dei box (headroom.com, DESIGN.md aggiunte del 2026-12-04): 44 px, raggio 14,
  fondo indaco al 10% e icona Phosphor regular da 20 px in indaco. Sulla sezione scura: fondo indaco al 18%
  e icona in indaco chiaro (4,5:1 sul riquadro). Decorativo: il titolo del box dice già tutto.
*/
export function IconTile({ icon: IconGlyph, dark = false }: { icon: Icon; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-11 shrink-0 place-items-center rounded-[14px] ${
        dark ? "bg-indaco/18 text-indaco-chiaro" : "bg-indaco/10 text-indaco"
      }`}
    >
      <IconGlyph size={20} weight="regular" />
    </span>
  );
}
