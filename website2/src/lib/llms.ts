import { NOINDEX } from "@/lib/indexing";
import { answerToPlainText, FAQ_GROUPS } from "@/lib/faq";
import { HOMEBREW_COMMAND, LINKS, ROUTES, SITE, VERSION_TAG } from "@/lib/site";

/*
  Testi per i modelli linguistici (standard llms.txt), costruiti dai dati del sito e dalle domande frequenti.
  Con NOINDEX restano raggiungibili: il divieto lo portano l'header X-Robots-Tag e robots.txt.
*/

function header() {
  const lines = [`# ${SITE.name}`, "", `> ${SITE.description}`];
  if (NOINDEX) lines.push("", "Note: preview, not indexed. Content may be provisional.");
  return lines;
}

function pageList() {
  return Object.entries(ROUTES).map(
    ([path, route]) => `- [${route.label}](${SITE.url}${path === "/" ? "" : path}): ${route.description}`,
  );
}

function linkLines() {
  return [
    `- Download (.dmg): ${LINKS.download}`,
    `- Homebrew: ${HOMEBREW_COMMAND}`,
    `- Version: ${VERSION_TAG}`,
    `- Source code: ${LINKS.github}`,
    `- Releases: ${LINKS.releases}`,
    `- Made by: ${SITE.publisher}, ${LINKS.doubleloop}`,
  ];
}

export function buildLlms() {
  return [...header(), "", "## Pages", "", ...pageList(), "", "## Links", "", ...linkLines(), ""].join("\n");
}

export function buildLlmsFull() {
  const faq = FAQ_GROUPS.flatMap((group) => [
    `### ${group.label}`,
    "",
    ...group.items.flatMap((item) => [`**${item.question}**`, "", answerToPlainText(item.answer), ""]),
  ]);
  return [...header(), "", "## Links", "", ...linkLines(), "", "## Questions", "", ...faq, "## Pages", "", ...pageList(), ""].join(
    "\n",
  );
}
