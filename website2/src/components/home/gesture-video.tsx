"use client";

import { useEffect, useRef, useState } from "react";
import { FULL_MOTION_QUERY, MOBILE_QUERY, REDUCED_MOTION_QUERY, gsap, useGSAP } from "@/lib/gsap";

const VIDEO = {
  desktop: "/media/downtab-demo.mp4",
  mobile: "/media/downtab-demo-mobile.mp4",
  poster: "/media/downtab-demo-cover.jpg",
  width: 1600,
  height: 922,
};

/*
  Video del gesto che si allarga (strato firma, preso da Antigravity; dalla scheda 10 solo telefono e movimento ridotto).
  - desktop: parte al 62% e arriva alla larghezza del contenuto, legato allo scorrimento (scrub 0,8), senza pin.
    Si anima solo transform (scale), mai la larghezza: lo spazio è riservato dalle proporzioni fisse.
  - telefono: parte già quasi largo (92%), cresce poco; video in versione leggera.
  - movimento ridotto: già a tutta larghezza, fermo sulla copertina; parte solo con il pulsante.
  Sempre: poster, muted playsinline, carica solo quando serve, gira solo in vista, pausa da tastiera (loop di 17 s).
*/
export function GestureVideo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  // Sorgente scelta una volta: leggera sotto i 768 px
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.src = window.matchMedia(MOBILE_QUERY).matches ? VIDEO.mobile : VIDEO.desktop;

    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    // Con movimento ridotto non parte da solo: resta la copertina finché non si preme Play
    if (reduced) userPaused.current = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPaused.current) void video.play().catch(() => setPlaying(false));
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(video);

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    return () => {
      observer.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ full: FULL_MOTION_QUERY, mobile: MOBILE_QUERY }, (context) => {
        const { full, mobile } = context.conditions ?? {};
        const frame = frameRef.current;
        if (!full || !frame) return;
        gsap.fromTo(
          frame,
          { scale: mobile ? 0.92 : 0.62 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: mobile ? "top 95%" : "top 92%",
              end: mobile ? "top 55%" : "top 18%",
              scrub: 0.8,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: frameRef },
  );

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      void video.play().catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <div className="mt-12 md:mt-16">
      <div
        ref={frameRef}
        className="relative overflow-hidden rounded-2xl bg-inchiostro shadow-[0_24px_64px_-24px_rgb(23_23_26/0.35)]"
        style={{ aspectRatio: `${VIDEO.width} / ${VIDEO.height}`, transformOrigin: "50% 0%" }}
      >
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          poster={VIDEO.poster}
          width={VIDEO.width}
          height={VIDEO.height}
          aria-label="Downtab demo. Holding ⌥, Tab moves to an editor, ↓ opens its list of windows, and releasing ⌥ brings up only the one selected."
          className="block size-full object-cover"
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause video" : "Play video"}
          className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full border border-linea bg-carta text-inchiostro transition-colors duration-(--duration-fast) hover:border-indaco hover:text-indaco md:right-4 md:bottom-4"
        >
          {playing ? (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
              <path d="M4 3h3v10H4zM9 3h3v10H9z" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
              <path d="M5 3l8 5-8 5z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
