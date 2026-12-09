import type { FaqAccordionGroup } from "@/components/blocks/faq/accordion";

/*
  Domande e risposte da COPY.md (sezione Domande), parola per parola, con apostrofi tipografici.
  §così§ segna il codice in linea (non il backtick: ` è anche un tasto nei testi) (solo impaginazione, stesse parole).
  Le usano la sezione Domande, i dati strutturati FAQPage e llms-full.txt: stesso testo ovunque.
  Testi [PROVVISORIO] in COPY.md, messi come sono per decisione di Guido: disinstallazione dal .dmg,
  comando Homebrew per disinstallare, voce Login Items, Mac Intel, opzione --status.
*/
export const FAQ_GROUPS: FaqAccordionGroup[] = [
  {
    label: "Before you install",
    items: [
      {
        question: "Which permissions does Downtab need?",
        answer: [
          {
            type: "text",
            text: "Accessibility, and nothing else. Downtab uses it to tell when you let go of the modifier keys, so without it the shortcuts do nothing. It never asks for Screen Recording, because it shows window titles instead of thumbnails.",
          },
        ],
      },
      {
        question: "Does Downtab send any data?",
        answer: [
          {
            type: "text",
            text: "No. It goes online once a day to check for updates, against the release feed on GitHub. Nothing about your apps or windows leaves your Mac, and the code is public if you want to check.",
          },
        ],
      },
      {
        question: "How do updates work?",
        answer: [
          {
            type: "text",
            text: "Downtab checks for a new version every day, downloads it in the background and installs it when you quit. A dot on the menu bar icon tells you one is ready; choose Restart to Update to install it right away. Installed with Homebrew? Same thing, Downtab handles its own updates.",
          },
        ],
      },
      {
        question: "Does it run on Intel Macs?",
        answer: [{ type: "text", text: "No. Downtab needs a Mac with Apple silicon and macOS 15 Sequoia or later." }],
      },
      {
        question: "I already use AltTab. How is Downtab different?",
        answer: [
          {
            type: "text",
            text: "In Downtab the app row behaves like ⌘Tab, with the same gesture, the same order and one icon per app. Windows are a second level you open with ↓, listed by title.",
          },
        ],
      },
      {
        question: "How do I uninstall it?",
        answer: [
          {
            type: "text",
            text: "Quit Downtab from the menu bar icon, which turns the native ⌘Tab back on, then move it from Applications to the Trash. With Homebrew, run §brew uninstall --cask downtab§ instead, and add §--zap§ to remove its preferences too. In both cases, remove Downtab yourself from Login Items and from Privacy & Security › Accessibility in System Settings.",
          },
        ],
      },
    ],
  },
  {
    label: "Troubleshooting",
    items: [
      {
        question: "Downtab doesn’t react, but Accessibility is on",
        answer: [
          {
            type: "text",
            text: "Updated from 0.4.x or earlier? That permission doesn’t carry over to the notarized app. Reset it, relaunch Downtab and grant Accessibility again.",
          },
          { type: "code", code: "tccutil reset Accessibility io.doubleloop.downtab" },
          {
            type: "text",
            text: "If an older Downtab entry is still in System Settings › Privacy & Security › Accessibility, remove it with the − button.",
          },
        ],
      },
      {
        question: "⌘Tab stopped working",
        answer: [
          {
            type: "text",
            text: "This only happens if you set ⌘Tab or ⌘` as a Downtab shortcut. The defaults, ⌥Tab and ⌥`, never touch them. After a crash or a forced quit the native ones can stay off. Open Downtab and quit it from the menu bar, and they come back on. If Downtab doesn’t start, run this in Terminal.",
          },
          { type: "code", code: "/Applications/Downtab.app/Contents/MacOS/RestoreCommandTab" },
          { type: "text", text: "Add §--status§ to see whether the native shortcuts are on." },
          { type: "code", code: "/Applications/Downtab.app/Contents/MacOS/RestoreCommandTab --status" },
        ],
      },
    ],
  },
];

// Risposta come testo semplice (dati strutturati, llms): paragrafi e codice in fila, senza i segni del codice in linea
export function answerToPlainText(parts: FaqAccordionGroup["items"][number]["answer"]) {
  return parts.map((part) => (part.type === "code" ? part.code : part.text.replace(/§/g, ""))).join(" ");
}
