import { Laptop, ShieldCheck, TextAa } from "@phosphor-icons/react/dist/ssr";
import { AccentText } from "@/components/home/accent-text";
import { IconTile } from "@/components/home/icon-tile";

const BOXES = [
  {
    title: "Titles, no thumbnails",
    icon: TextAa,
    text: "Windows are listed by name. The list stays easy to read with many windows open, and there is no capture lag.",
  },
  {
    title: "Accessibility only",
    icon: ShieldCheck,
    text: "The only permission Downtab asks for. Screen Recording isn’t one of them.",
  },
  {
    title: "Stays on your Mac",
    icon: Laptop,
    text: "The only network request is the daily update check. Nothing about your apps or windows is sent anywhere.",
  },
];

/*
  Quarto gruppo delle Funzioni, "Light and private": l'unica sezione scura (DESIGN.md), un dark mode completo.
  Fondo inchiostro, testo carta, secondario argento, box in notte con bordo carta al 12%, indaco solo a corpo grande.
  Passaggio netto, senza sfumature, tra Funzioni (chiara) e Installazione (chiara).
*/
export function FeaturesPrivate() {
  return (
    <section
      data-surface="inchiostro"
      aria-labelledby="private-title"
      className="section-space bg-inchiostro text-carta"
    >
      <div className="wrap">
        <p className="text-center type-micro text-argento">Light and private</p>
        <h3
          id="private-title"
          className="mx-auto mt-4 max-w-[47.5rem] text-center text-key font-medium text-carta"
        >
          <AccentText text="Titles only. *One permission.* Nothing sent." />
        </h3>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 md:mt-14 md:grid-cols-3">
          {BOXES.map((box) => (
            <li
              key={box.title}
              className="feature-box rounded-2xl border border-carta/12 bg-notte p-7"
            >
              <IconTile icon={box.icon} dark />
              <h4 className="mt-6 text-box font-medium text-carta">
                {box.title}
              </h4>
              <p className="mt-2 text-body text-argento">{box.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
