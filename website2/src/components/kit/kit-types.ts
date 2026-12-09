/*
  Tipi condivisi dal kit dei moduli (repertorio/moduli/README.md).
  Ogni modulo li usa per i suoi contenuti.
*/

// Regia del movimento di un blocco: con prefers-reduced-motion vale sempre "none"
export type KitMotion = "none" | "sobrio" | "espressivo";

export const KIT_MOTIONS: readonly KitMotion[] = ["none", "sobrio", "espressivo"];

// Campitura della sezione: il blocco la scrive in data-surface, nav e colori contestuali la leggono da lì
export type KitSurface = "surface" | "surface-alt" | "inverse" | "accent";

export type KitHeadingLevel = "h1" | "h2" | "h3";

export interface KitImage {
  src: string;
  // Obbligatorio: "" solo per immagini decorative
  alt: string;
  width: number;
  height: number;
}

export interface KitVideo {
  src: string;
  poster: string;
  // Versione leggera per schermi sotto 768px
  srcMobile?: string;
  // Descrizione per chi non vede il video; vuota se decorativo
  alt?: string;
}

export type KitMedia = KitImage | KitVideo;

export interface KitLinkData {
  label: string;
  // "/..." link interno (con la tenda nei siti), "#..." ancora, http, mailto: e tel: link normali
  href: string;
}

export function isKitVideo(media: KitMedia): media is KitVideo {
  return "poster" in media;
}
