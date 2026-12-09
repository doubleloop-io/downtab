"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { isKitVideo, type KitMedia as KitMediaData, type KitVideo } from "@/components/kit/kit-types";
import { useKitMotion } from "@/components/kit/use-kit-motion";
import { MOBILE_QUERY } from "@/lib/gsap";

/*
  Cornice media del kit: immagine (next/image) o video con poster.
  Il contenitore lo dimensiona chi la usa (aspect-*, h-*, inset-0): il media lo riempie con object-cover.
  Video: muto, in loop, parte solo quando è in vista e si ferma fuori vista; versione mobile sotto 768px;
  con movimento ridotto (sistema o data-motion="ridotto") resta sul poster. Bottone pausa sempre raggiungibile (WCAG 2.2.2).
*/
export interface KitMediaProps {
  media: KitMediaData;
  // Attributo sizes di next/image: dichiararlo sempre, il default è a tutta larghezza
  sizes?: string;
  // Media sopra la piega (hero): caricato subito
  preload?: boolean;
  // Classi del contenitore (dimensioni, raggio: rounded-(--radius-m))
  className?: string;
  // Classi del media (object-position, trasformazioni iniziali)
  mediaClassName?: string;
  // Bottone pausa/riproduci sui video; false solo se il blocco ne offre uno suo
  controls?: boolean;
}

export function KitMedia({ media, sizes = "100vw", preload = false, className = "", mediaClassName = "", controls = true }: KitMediaProps) {
  // Se chi la usa la posiziona (absolute inset-0), niente relative: in Tailwind vincerebbe relative
  const position = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className) ? "" : "relative";
  return (
    <div className={`${position} overflow-hidden ${className}`}>
      {isKitVideo(media) ? (
        <KitVideoPlayer video={media} className={mediaClassName} controls={controls} />
      ) : (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          preload={preload}
          className={`object-cover ${mediaClassName}`}
        />
      )}
    </div>
  );
}

interface KitVideoPlayerProps {
  video: KitVideo;
  className: string;
  controls: boolean;
}

function KitVideoPlayer({ video, className, controls }: KitVideoPlayerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  // Sorgente scelta sul client: il server non conosce lo schermo, e senza src il browser non scarica nulla prima del tempo
  const [src, setSrc] = useState<string | null>(null);
  const [paused, setPaused] = useState(true);
  // Pausa voluta da chi guarda: la visibilità non deve farlo ripartire
  const userPausedRef = useRef(false);
  // Movimento ridotto del sistema o scelto sul sito (data-motion="ridotto"): il video resta sul poster
  const reduced = useKitMotion("sobrio") === "none";

  useEffect(() => {
    if (!reduced) return;
    userPausedRef.current = true;
    ref.current?.pause();
  }, [reduced]);

  useEffect(() => {
    const mobile = window.matchMedia(MOBILE_QUERY).matches;
    // Il setState qui è voluto: la sorgente dipende dallo schermo, noto solo dopo il montaggio
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(mobile && video.srcMobile ? video.srcMobile : video.src);
  }, [video.src, video.srcMobile]);

  useEffect(() => {
    const element = ref.current;
    if (!element || !src) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPausedRef.current) {
          element.play().catch(() => setPaused(true));
        } else {
          element.pause();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [src]);

  const toggle = () => {
    const element = ref.current;
    if (!element) return;
    if (element.paused) {
      userPausedRef.current = false;
      element.play().catch(() => setPaused(true));
    } else {
      userPausedRef.current = true;
      element.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        src={src ?? undefined}
        poster={video.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={video.alt || undefined}
        aria-hidden={video.alt ? undefined : true}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        className={`absolute inset-0 size-full object-cover ${className}`}
      />
      {controls ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? "Riproduci il video" : "Metti in pausa il video"}
          className="absolute right-3 bottom-3 z-10 grid size-10 place-items-center rounded-full bg-inverse/70 text-ink-inverse backdrop-blur-sm transition-colors duration-(--duration-brand-fast) hover:bg-inverse"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
            {paused ? <path d="M4 2.5v11l9.5-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
          </svg>
        </button>
      ) : null}
    </>
  );
}
