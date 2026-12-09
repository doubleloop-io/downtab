"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/site/transition-link";
import { CTA, NAV_ITEMS, SITE } from "@/lib/site";

/*
  Navigazione a pillola (samuraimemory, vestita con DESIGN.md): staccata dai bordi, fondo carta all'85% con sfocatura,
  bordo linea, ombra morbida. Ferma e sempre visibile, uguale su ogni campitura (è un oggetto sopra la pagina);
  si toglie di mezzo solo quando arriva il footer, che ha già i suoi link.
  Telefono: icona, nome, pulsante e "Menu", che apre le ancore in un pannello sotto la pillola.
*/
export function SiteNav() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [overFooter, setOverFooter] = useState(false);
  // Sulla home le ancore restano nella pagina; dalle altre pagine portano alla home
  const anchor = (href: string) => (pathname === "/" ? href.replace(/^\//, "") : href);

  // La pillola sparisce quando il footer arriva sotto di lei
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const footer = document.querySelector<HTMLElement>("[data-footer-slot]");
      if (!footer) return;
      setOverFooter(footer.getBoundingClientRect().top < 96);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Menu aperto: pagina inerte, Esc chiude, il Tab gira dentro la nav, il focus va alla prima voce
  useEffect(() => {
    if (!open) return;
    const inertTargets = document.querySelectorAll<HTMLElement>("[data-inert-with-menu]");
    inertTargets.forEach((element) => {
      element.inert = true;
    });
    headerRef.current?.querySelector<HTMLElement>("#menu-mobile a")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close(true);
        return;
      }
      if (event.key !== "Tab" || !headerRef.current) return;
      const focusables = Array.from(
        headerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((element) => element.offsetParent !== null);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      inertTargets.forEach((element) => {
        element.inert = false;
      });
    };
  }, [open, close]);

  // Chiude il menu se si passa a desktop con il menu aperto
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const hidden = overFooter && !open;

  return (
    <header ref={headerRef} data-nav className="site-nav">
      <a
        href="#content"
        onClick={() => document.getElementById("content")?.focus()}
        className="fixed top-3 left-3 z-90 inline-flex min-h-11 -translate-y-24 items-center rounded-full bg-inchiostro px-5 py-3 text-small text-carta focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <div
        className="fixed inset-x-0 top-4 z-50 px-4 transition-transform md:px-(--margin) duration-(--duration-base) ease-out-expo"
        style={{ transform: hidden ? "translateY(-160%)" : "translateY(0)" }}
        onFocusCapture={() => setOverFooter(false)}
      >
        <div className="relative mx-auto max-w-(--content-max)">
          <div className="flex h-14 items-center justify-between gap-2 rounded-full border border-linea nav-pill pr-1.5 pl-2 shadow-[0_8px_24px_-12px_rgb(23_23_26/0.18)] backdrop-blur-md md:grid md:grid-cols-[1fr_auto_1fr] md:pl-3">
            <TransitionLink
              href="/"
              className="flex min-h-11 min-w-11 items-center gap-2 rounded-full pr-1 text-inchiostro md:pr-2"
              onClick={() => close(false)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- icona dell'app, decorativa: il nome è scritto accanto */}
              <img src="/downtab-icon.svg" alt="" width={32} height={32} className="size-7 md:size-8" />
              <span className="text-[0.9375rem] font-medium tracking-[-0.01em] max-[359px]:sr-only">{SITE.name}</span>
            </TransitionLink>

            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex gap-1 lg:gap-2">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={anchor(item.href)}
                      className="inline-flex min-h-11 items-center rounded-full px-3 text-[0.9375rem] font-medium text-grafite transition-colors duration-(--duration-fast) hover:text-inchiostro"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-1 md:justify-end">
              <a href={CTA.href} className="btn-primary btn-primary-sm max-[359px]:px-3">
                {CTA.label}
              </a>
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={open}
                aria-controls="menu-mobile"
                aria-label={open ? "Close menu" : "Menu"}
                onClick={() => setOpen((value) => !value)}
                className="flex min-h-11 items-center rounded-full px-2.5 text-[0.9375rem] font-medium text-inchiostro md:hidden"
              >
                <span>Menu</span>
              </button>
            </div>
          </div>

          {open ? (
            <div
              id="menu-mobile"
              className="menu-panel absolute inset-x-0 top-full mt-2 rounded-2xl border border-linea bg-carta p-2 shadow-[0_8px_24px_-12px_rgb(23_23_26/0.18)] md:hidden"
            >
              <nav aria-label="Menu">
                <ul>
                  {NAV_ITEMS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={anchor(item.href)}
                        onClick={() => close(false)}
                        className="flex min-h-12 items-center rounded-[6px] px-4 text-lead font-medium text-inchiostro hover:bg-nebbia"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          ) : (
            <div id="menu-mobile" hidden />
          )}
        </div>
      </div>
    </header>
  );
}
