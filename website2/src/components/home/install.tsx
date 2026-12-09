import { CopyCommand } from "@/components/home/copy-command";
import { CTA, HOMEBREW_COMMAND, LINKS, VERSION_TAG } from "@/lib/site";

/*
  Installazione (strato base): niente tra chi visita e il pulsante o il comando. Nessun effetto;
  il riscontro "Copied" del comando è interfaccia.
*/
export function Install() {
  return (
    <section id="install" data-surface="nebbia" aria-labelledby="install-title" className="section-space bg-nebbia">
      <div className="wrap">
        <h2 id="install-title" className="text-center text-title font-medium text-inchiostro">
          Get Downtab
        </h2>

        <div className="mx-auto mt-12 grid max-w-[56rem] gap-4 md:mt-16 md:grid-cols-2">
          <div className="flex flex-col items-start gap-6 card-soft rounded-2xl p-6 md:p-8">
            <p className="text-body text-grafite">
              Download the .dmg, open it and drag Downtab to Applications. On first launch it walks you through the
              Accessibility permission.
            </p>
            <a href={CTA.href} className="btn-primary mt-auto">
              {CTA.label}
            </a>
          </div>
          <div className="flex flex-col gap-4 card-soft rounded-2xl p-6 md:p-8">
            <p id="homebrew-label" className="type-micro text-grafite">
              Or with Homebrew
            </p>
            <CopyCommand command={HOMEBREW_COMMAND} labelId="homebrew-label" />
          </div>
        </div>

        <p className="mx-auto mt-10 max-w-[40rem] text-center text-body text-grafite md:mt-12">
          Either way, Downtab updates itself. Signed and notarized by Apple.
        </p>
        <p className="mx-auto mt-3 flex max-w-[48rem] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-small text-grafite">
          <span>macOS 15 Sequoia or later</span>
          <span aria-hidden="true">·</span>
          <span>Apple silicon only</span>
          <span aria-hidden="true">·</span>
          <span>
            Version <span className="type-code">{VERSION_TAG}</span>
          </span>
          <span aria-hidden="true">·</span>
          <a href={LINKS.releaseNotes} target="_blank" rel="noopener noreferrer" className="invite min-h-11 text-small text-inchiostro">
            <span className="invite-label">Release notes</span>
            <span aria-hidden="true">↗</span>
          </a>
        </p>
      </div>
    </section>
  );
}
