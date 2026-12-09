import { FaqAccordion } from "@/components/blocks/faq/accordion";
import { FAQ_GROUPS } from "@/lib/faq";

// Domande (strato adattato): modulo M08 vestito con DESIGN.md, movimento "sobrio"
export function Faq() {
  return <FaqAccordion id="faq" title="Questions" groups={FAQ_GROUPS} surface="carta" motion="sobrio" />;
}
