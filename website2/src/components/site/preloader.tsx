"use client";

import { useRef } from "react";
import { useSmoothScroll } from "@/components/site/smooth-scroll-provider";
import { PRELOADER_SESSION_KEY } from "@/lib/constants";
import { EASE, MOBILE_QUERY, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { endPreload } from "@/lib/reveal";
import { SITE } from "@/lib/site";

// Il nome si compone lettera per lettera; le parole restano unite per andare a capo intere.
// Le maschere hanno margine sopra: gli accenti delle maiuscole (À, È) escono dall'interlinea chiusa
const WORDS = SITE.name.split(" ").map((word) => Array.from(word));

// Il contatore segue il caricamento vero ma non aspetta oltre questa soglia: tutto il preloader resta sotto 1,8 s
const MAX_COUNT_SECONDS = 0.85;
// Se qualcosa si inceppa, la pagina si apre comunque
const SAFETY_MS = 3000;

function pad3(value: number) {
  return String(Math.round(value)).padStart(3, "0");
}

// Promessa che si risolve quando l'immagine è scaricata e decodificata: il contatore conta pixel pronti
function whenImageReady(image: HTMLImageElement) {
  return new Promise<void>((resolve) => {
    const decode = () => {
      image
        .decode()
        .catch(() => undefined)
        .then(() => resolve());
    };
    if (image.complete && image.naturalWidth > 0) {
      decode();
      return;
    }
    image.addEventListener("load", decode, { once: true });
    image.addEventListener("error", () => resolve(), { once: true });
  });
}

/*
  Preloader della prima visita di sessione. Lo decide lo script inline in <head> (classe is-preloading su <html>):
  così il fondo c'è dal primo paint, senza lampi di pagina. Con movimento ridotto non parte.
  Si spegne con PRELOADER_ENABLED in lib/constants.ts.
*/
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const { getLenis } = useSmoothScroll();

  useGSAP(
    () => {
      const root = rootRef.current;
      const counter = counterRef.current;
      if (!root || !counter || !document.documentElement.classList.contains("is-preloading")) return;

      const mobile = window.matchMedia(MOBILE_QUERY).matches;
      const letters = root.querySelectorAll<HTMLElement>("[data-preloader-letter]");
      const parts = root.querySelectorAll("[data-preloader-part]");
      const content = document.getElementById("site-content");
      let finished = false;

      window.scrollTo(0, 0);
      if (content) content.inert = true;
      // Lenis nasce nell'effetto del provider: lo fermo al frame dopo, quando esiste
      gsap.delayedCall(0.02, () => getLenis()?.stop());

      const finish = () => {
        if (finished) return;
        finished = true;
        try {
          sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
        } catch {
          // Navigazione privata senza storage: il preloader tornerà alla prossima visita, pazienza
        }
        if (content) content.inert = false;
        getLenis()?.start();
        // Resta visibile per l'uscita anche quando la classe su <html> sparisce
        gsap.set(root, { display: "flex" });
        // Le intro della pagina partono mentre la tenda si apre, non dopo
        endPreload();
        ScrollTrigger.refresh();

        gsap
          .timeline({
            onComplete: () => {
              gsap.set(root, { clearProps: "all" });
            },
          })
          .to(parts, { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 0)
          .to(letters, { yPercent: -130, duration: 0.45, ease: "power3.in", stagger: 0.02 }, 0)
          .fromTo(
            root,
            { clipPath: "inset(0% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 100% 0%)", duration: mobile ? 0.5 : 0.6, ease: EASE.inOut },
            0.12,
          );
      };

      // Sfalsamento a durata totale fissa: un nome lungo non allunga l'attesa
      const entry = gsap
        .timeline()
        .fromTo(parts, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0)
        .fromTo(
          letters,
          { y: 0, yPercent: 130 },
          { yPercent: 0, duration: 0.75, ease: EASE.out, stagger: { amount: Math.min(0.3, letters.length * 0.05) } },
          0.05,
        );

      // Cosa si aspetta davvero: i font e le immagini già nel primo schermo
      const images = Array.from(document.querySelectorAll<HTMLImageElement>("main img")).filter(
        (image) => image.getBoundingClientRect().top < window.innerHeight,
      );
      const tasks: Promise<unknown>[] = [document.fonts.ready, ...images.map(whenImageReady)];
      let loaded = 0;
      const progress = { value: 0 };
      const start = performance.now();

      const render = () => {
        const real = (loaded / tasks.length) * 100;
        // Il tempo fa da pavimento: se la rete è lenta il numero non si ferma, arriva comunque a 100 entro la soglia
        const floor = Math.min(100, ((performance.now() - start) / 1000 / MAX_COUNT_SECONDS) * 100);
        const target = Math.max(real, floor);
        progress.value += (target - progress.value) * 0.25;
        if (target >= 100 && progress.value > 99.5) progress.value = 100;
        counter.textContent = pad3(progress.value);
        if (progress.value >= 100) {
          gsap.ticker.remove(render);
          // Il nome deve finire di comporsi prima di uscire
          if (entry.progress() < 1) entry.eventCallback("onComplete", finish);
          else finish();
        }
      };

      tasks.forEach((task) => {
        void task.then(() => {
          loaded += 1;
        });
      });
      gsap.ticker.add(render);
      const safety = window.setTimeout(finish, SAFETY_MS);

      return () => {
        gsap.ticker.remove(render);
        window.clearTimeout(safety);
        if (!finished && content) content.inert = false;
      };
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      data-preloader
      aria-hidden="true"
      className="fixed inset-0 z-70 flex-col justify-between overflow-hidden bg-indaco px-(--margin) pt-6 pb-8 text-carta md:pb-10"
    >
      <p data-preloader-part className="flex justify-between type-micro">
        <span>{SITE.name}</span>
        <span>{SITE.publisher}</span>
      </p>

      <div className="flex flex-col-reverse gap-2 md:flex-row md:items-end md:justify-between md:gap-6">
        <p className="flex flex-wrap gap-x-[0.25em] type-display text-display">
          {WORDS.map((word, wordIndex) => (
            <span key={`${word.join("")}-${wordIndex}`} className="flex">
              {word.map((letter, index) => (
                <span key={`${letter}-${index}`} className="-mt-[0.2em] block overflow-hidden pt-[0.2em] pb-[0.04em]">
                  {/* transform inline e non classe translate: GSAP lo sovrascrive senza sommarsi */}
                  <span data-preloader-letter className="block" style={{ transform: "translateY(130%)" }}>
                    {letter}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </p>
        <span data-preloader-part className="self-end type-accent text-title tabular-nums md:mb-[0.2em]">
          <span ref={counterRef}>000</span>
        </span>
      </div>
    </div>
  );
}
