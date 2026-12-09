import { AccentText } from "@/components/home/accent-text";
import { GestureVideo } from "@/components/home/gesture-video";
import { Keys } from "@/components/home/keys";
import { RichText } from "@/components/home/rich-text";

// I tre passi del gesto: la sequenza di COPY.md "⌥ Tab · ↓ · release", un pezzo per passo
const STEPS = [
  { keys: ["⌥", "Tab"], text: "Hold ⌥ and press Tab to reach the app." },
  { keys: ["↓"], text: "Press ↓ to list its windows by title, and ↓ again to move down." },
  { keys: [], word: "release", text: "Let go of ⌥. Only that window comes forward." },
];

/*
  Gesto (strato firma). La frase del problema sta ferma sopra; sotto il video parte stretto e si allarga
  scorrendo fino alla larghezza del contenuto (GestureVideo). Il gesto è scritto anche nel testo, con le capsule.
*/
export function Gesture() {
  return (
    <section id="how-it-works" data-surface="nebbia" aria-labelledby="gesture-title" className="section-space bg-nebbia">
      <div className="wrap">
        <h2 id="gesture-title" className="mx-auto max-w-[47.5rem] text-center text-key font-medium text-grafite">
          <AccentText text="⌘Tab brings forward *every window* of an app at once, and gives you no way to pick just one. Downtab adds *one more step*." />
        </h2>

        <GestureVideo />

        <ol className="mt-10 grid gap-4 md:mt-16 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.text} className="card-soft rounded-2xl p-6">
              <p aria-hidden="true" className="flex min-h-8 items-center gap-1 text-code">
                {step.keys.map((key) => (
                  <Keys key={key} combo={key} />
                ))}
                {step.word ? <span className="keycap keycap-word">{step.word}</span> : null}
              </p>
              <p className="mt-4 text-body text-grafite">
                <RichText text={step.text} />
              </p>
            </li>
          ))}
        </ol>

        {/* Riga sui tasti predefiniti (decisione del 2026-12-09): ⌥Tab di base, ⌘Tab si prende dalle preferenze */}
        <p className="mt-8 text-center text-body text-grafite md:mt-10">
          Downtab starts on ⌥Tab, so ⌘Tab stays as it is. Want it on ⌘Tab?{" "}
          <a
            href="#your-way"
            className="font-medium text-inchiostro underline decoration-1 underline-offset-[0.3em] transition-colors hover:text-indaco"
          >
            Set it in Preferences
          </a>
        </p>
      </div>
    </section>
  );
}
