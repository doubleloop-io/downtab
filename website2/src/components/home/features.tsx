import type { Icon } from "@phosphor-icons/react";
import {
  AppWindow,
  ArrowUUpLeft,
  ClockCounterClockwise,
  Command,
  EyeSlash,
  Keyboard,
  Monitor,
  SlidersHorizontal,
  SquaresFour,
  Stack,
} from "@phosphor-icons/react/dist/ssr";
import { AccentText } from "@/components/home/accent-text";
import { IconTile } from "@/components/home/icon-tile";
import { Keys } from "@/components/home/keys";
import { RichText } from "@/components/home/rich-text";

interface FeatureBox {
  title: string;
  text: string;
  // Icona Phosphor in alto a sinistra, scelta sul contenuto del box
  icon: Icon;
  // Righe di scorciatoie sotto il testo (solo "Your own shortcuts")
  shortcuts?: { name: string; combo: string; back: string }[];
}

interface FeatureGroup {
  id: string;
  label: string;
  phrase: string;
  boxes: FeatureBox[];
}

// Testi da COPY.md, sezione Funzioni (gruppi 1-3; il quarto è la sezione scura, FeaturesPrivate)
const GROUPS: FeatureGroup[] = [
  {
    id: "same",
    label: "Same as ⌘Tab",
    phrase: "Your hands already know it. *Same gesture, same order.*",
    boxes: [
      {
        title: "Most recent first",
        icon: ClockCounterClockwise,
        text: "Hold ⌥ and press Tab. Apps line up in the order you last used them, exactly as in the native switcher.",
      },
      {
        title: "Quick press",
        icon: ArrowUUpLeft,
        text: "Tap ⌥Tab and let go to jump back to the previous app, without the switcher appearing.",
      },
    ],
  },
  {
    id: "windows",
    label: "The window level",
    phrase: "Below each app, *its windows*, by title.",
    boxes: [
      {
        title: "↓ to a window",
        icon: AppWindow,
        text: "On an app with two or more windows, ↓ opens the list. Pick one and it comes forward alone.",
      },
      {
        title: "Window shortcut",
        icon: Keyboard,
        text: "⌥` opens the switcher on the app you are in, with its windows already listed. Press ` to move on, ⇧` to go back.",
      },
      {
        title: "Window count",
        icon: Stack,
        text: "A small number on the icon shows which apps have more than one window open.",
      },
      {
        title: "Minimized and hidden",
        icon: EyeSlash,
        text: "Marked in the list. Pick one and it comes back.",
      },
      {
        title: "Current Space only",
        icon: SquaresFour,
        text: "Only windows on the Spaces you are looking at, on every display. Downtab never moves you to another Space.",
      },
    ],
  },
  {
    id: "your-way",
    label: "Your way",
    phrase: "Change the keys. *Choose the screen.*",
    boxes: [
      {
        title: "Your own shortcuts",
        icon: SlidersHorizontal,
        text: "Click a field in Preferences and type the new combination. Any key works with ⌘, ⌥ or ⌃. ⇧ stays free for going back, and Restore Defaults puts everything back.",
        shortcuts: [
          { name: "App shortcut", combo: "⌥Tab", back: "⌥⇧Tab" },
          { name: "Window shortcut", combo: "⌥`", back: "⌥⇧`" },
        ],
      },
      {
        title: "Take over ⌘Tab",
        icon: Command,
        text: "Want Downtab on ⌘Tab or ⌘`? Record it as a shortcut. Downtab turns the native one off while it runs and back on when you quit.",
      },
      {
        title: "The screen you want",
        icon: Monitor,
        text: "Open the switcher on the display under the pointer, the one with the menu bar, or the one with the focused window.",
      },
    ],
  },
];

function Box({ box, wide = false }: { box: FeatureBox; wide?: boolean }) {
  return (
    <li
      className={`feature-box flex flex-col rounded-2xl border border-linea bg-nebbia p-7 ${
        wide ? "md:col-span-2 md:row-span-2 md:p-9" : ""
      }`}
    >
      <IconTile icon={box.icon} />
      <h4 className="mt-6 text-box font-medium text-inchiostro">
        <RichText text={box.title} />
      </h4>
      <p className="mt-2 text-body text-grafite">
        <RichText text={box.text} />
      </p>
      {box.shortcuts ? (
        // Mini pannello delle preferenze: le due scorciatoie predefinite, con il tasto per tornare indietro
        <dl className="mt-6 grid gap-3 md:mt-8">
          {box.shortcuts.map((shortcut) => (
            <div
              key={shortcut.name}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[6px] border border-linea bg-carta px-4 py-3"
            >
              <dt className="mr-auto text-body font-medium text-inchiostro">
                {shortcut.name}
              </dt>
              <dd className="flex items-center gap-3 text-code text-grafite">
                <Keys combo={shortcut.combo} />
                <span className="whitespace-nowrap">· back</span>
                <Keys combo={shortcut.back} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </li>
  );
}

/*
  Funzioni (strato adattato): frase chiave centrata e dettagli in box piccoli (AccessGrid).
  Movimento 20 Scorrimento nativo, solo CSS (globals.css): filetto che si traccia e box che salgono di poco.
*/
export function Features() {
  return (
    <section
      id="features"
      data-surface="carta"
      aria-labelledby="features-title"
      className="section-space bg-carta"
    >
      <div className="wrap">
        <h2
          id="features-title"
          className="text-center text-title font-medium text-inchiostro"
        >
          Nothing to relearn. One level more.
        </h2>

        {GROUPS.map((group) => {
          const twoBoxes = group.boxes.length === 2;
          const featured = group.id === "your-way";
          return (
            <div key={group.id} id={group.id} className="mt-20 md:mt-32">
              <span
                aria-hidden="true"
                className="feature-rule block h-px bg-linea"
              />
              <p className="mt-10 text-center type-micro text-grafite md:mt-14">
                <RichText text={group.label} />
              </p>
              <h3 className="mx-auto mt-4 max-w-[47.5rem] text-center text-key font-medium text-grafite">
                <AccentText text={group.phrase} />
              </h3>
              <ul
                className={`mt-10 gap-4 md:mt-14 ${
                  twoBoxes
                    ? "mx-auto grid max-w-[50rem] sm:grid-cols-2"
                    : featured
                      ? "grid sm:grid-cols-2 md:grid-cols-3"
                      : // righe incomplete centrate (correzione di Guido, 2026-12-04)
                        "flex flex-wrap justify-center *:w-full sm:*:w-[calc((100%-1rem)/2)] md:*:w-[calc((100%-2rem)/3)]"
                }`}
              >
                {group.boxes.map((box, index) => (
                  <Box
                    key={box.title}
                    box={box}
                    wide={featured && index === 0}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
