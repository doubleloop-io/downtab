"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { useSmoothScroll } from "@/components/site/smooth-scroll-provider";
import { EASE, MOBILE_QUERY, REDUCED_MOTION_QUERY, gsap, ScrollTrigger } from "@/lib/gsap";
import { holdReveal } from "@/lib/reveal";
import { PAGE_TRANSITION_ENABLED } from "@/lib/constants";
import { ROUTES, SITE } from "@/lib/site";

interface PageTransitionContextValue {
  // Restituisce true se la navigazione la gestisce il provider (il link deve fermarsi)
  navigate: (href: string) => boolean;
}

interface PendingJob {
  pathname: string;
  hash: string;
  fast: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({ navigate: () => false });

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

// Tenda: copre, cambia pagina sotto, si alza. Il nome della pagina di arrivo viene da ROUTES in lib/site.ts

// Se la route nuova non arriva (errore di rete, rotta lenta), la tenda si alza comunque
const LANDING_TIMEOUT_MS = 6000;

interface PageTransitionProviderProps {
  children: ReactNode;
}

export function PageTransitionProvider({ children }: PageTransitionProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { getLenis } = useSmoothScroll();
  const curtainRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const busyRef = useRef(false);
  const pendingRef = useRef<PendingJob | null>(null);
  const releaseRef = useRef<(() => void) | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const scrollToTarget = useCallback(
    (hash: string, immediate: boolean) => {
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      const lenis = getLenis();
      if (lenis) {
        // Lenis tiene in cache l'altezza della pagina: dopo un cambio di route va rimisurata o l'ancora viene tagliata
        lenis.resize();
        lenis.scrollTo(target ?? 0, { immediate, force: true });
        return;
      }
      if (target) target.scrollIntoView({ behavior: immediate ? "instant" : "smooth" });
      else window.scrollTo({ top: 0, behavior: immediate ? "instant" : "smooth" });
    },
    [getLenis],
  );

  const land = useCallback(
    (job: PendingJob) => {
      const curtain = curtainRef.current;
      const label = labelRef.current;
      if (!curtain || !label) return;
      pendingRef.current = null;
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);

      ScrollTrigger.refresh();
      // Dopo il refresh le posizioni sono giuste: ora si può saltare all'ancora
      scrollToTarget(job.hash, true);

      const release = () => {
        releaseRef.current?.();
        releaseRef.current = null;
      };

      gsap
        .timeline({
          onComplete: () => {
            gsap.set(curtain, { y: 0, yPercent: 100 });
            gsap.set(label, { yPercent: 0, autoAlpha: 0 });
            busyRef.current = false;
          },
        })
        .to(label, { yPercent: -60, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 0)
        // La tenda si alza e libera le intro della pagina nuova mentre sale, non dopo
        .to(
          curtain,
          {
            yPercent: -100,
            duration: job.fast ? 0.6 : 0.85,
            ease: EASE.inOut,
            onStart: () => {
              getLenis()?.start();
              window.setTimeout(release, 200);
            },
          },
          0.15,
        );
    },
    [getLenis, scrollToTarget],
  );

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return false;
      if (busyRef.current) return true;

      // Stessa pagina: niente tenda, solo scorrimento all'ancora o in cima
      if (url.pathname === window.location.pathname) {
        scrollToTarget(url.hash, false);
        if (url.hash) window.history.replaceState(window.history.state, "", url.hash);
        return true;
      }

      // Tenda spenta (DIREZIONE.md) o movimento ridotto: navigazione normale di Next
      if (!PAGE_TRANSITION_ENABLED || window.matchMedia(REDUCED_MOTION_QUERY).matches) return false;
      const curtain = curtainRef.current;
      const label = labelRef.current;
      if (!curtain || !label) return false;

      busyRef.current = true;
      releaseRef.current = holdReveal();
      const fast = window.matchMedia(MOBILE_QUERY).matches;
      label.textContent = ROUTES[url.pathname]?.label ?? SITE.name;
      router.prefetch(url.pathname);
      getLenis()?.stop();

      // y: 0 esplicito: GSAP leggerebbe il translateY(100%) iniziale come pixel e ci sommerebbe yPercent
      gsap
        .timeline({
          onComplete: () => {
            pendingRef.current = { pathname: url.pathname, hash: url.hash, fast };
            router.push(url.pathname + url.hash, { scroll: false });
            timeoutRef.current = window.setTimeout(() => {
              const job = pendingRef.current;
              if (job) land(job);
            }, LANDING_TIMEOUT_MS);
          },
        })
        .fromTo(curtain, { y: 0, yPercent: 100 }, { yPercent: 0, duration: fast ? 0.55 : 0.8, ease: EASE.inOut }, 0)
        .fromTo(
          label,
          { yPercent: 110, autoAlpha: 1 },
          { yPercent: 0, duration: fast ? 0.6 : 0.8, ease: EASE.out },
          fast ? 0.2 : 0.3,
        );
      return true;
    },
    [getLenis, land, router, scrollToTarget],
  );

  useEffect(() => {
    const job = pendingRef.current;
    if (!job || job.pathname !== pathname) return;

    // La pagina nuova parte dall'alto mentre è ancora coperta
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);

    // Due frame: il primo monta il layout, il secondo lo misura stabile
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => land(job));
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, getLenis, land]);

  // Avanti e indietro del browser arrivano senza tenda: le posizioni degli ScrollTrigger vanno ricalcolate
  useEffect(() => {
    if (busyRef.current) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      releaseRef.current?.();
      getLenis()?.start();
    };
  }, [getLenis]);

  return (
    <PageTransitionContext value={{ navigate }}>
      {children}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-60 overflow-hidden">
        {/* transform e non la classe translate-y-full: in Tailwind v4 quella usa la proprietà translate, che si somma a GSAP */}
        <div
          ref={curtainRef}
          className="absolute inset-0 flex flex-col justify-between bg-indaco px-(--margin) pt-6 pb-8 text-carta md:pb-10"
          style={{ transform: "translateY(100%)" }}
        >
          <p className="flex justify-between type-micro">
            <span>{SITE.name}</span>
            <span>{SITE.publisher}</span>
          </p>
          <span className="block overflow-hidden pb-[0.06em]">
            <span ref={labelRef} className="block type-display text-display opacity-0" />
          </span>
        </div>
      </div>
    </PageTransitionContext>
  );
}
