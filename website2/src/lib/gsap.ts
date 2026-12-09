import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import {
  FINE_POINTER_QUERY,
  FULL_MOTION_QUERY,
  MOBILE_QUERY,
  REDUCED_MOTION_QUERY,
} from "@/lib/constants";

/*
  Registrazione unica: ogni componente importa da qui, mai direttamente da "gsap/*".
  Flip e DrawSVGPlugin restano registrati: li usano diversi effetti del repertorio.
  Plugin in più (Draggable, InertiaPlugin, ScrambleTextPlugin...) sono gratuiti:
  si aggiungono qui, a import, registerPlugin ed export, solo quando una sezione li usa davvero.
*/
// Draggable, Inertia e ScrambleText servono ad alcuni effetti (gallerie trascinabili, testi che si decifrano): se un sito non li usa si possono togliere da qui
gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip, DrawSVGPlugin, Draggable, InertiaPlugin, ScrambleTextPlugin, useGSAP);

// Stessa curva di --ease-brand in globals.css, così CSS e GSAP parlano la stessa lingua
CustomEase.create("brand", "0.65,0.05,0,1");

export const EASE = {
  out: "expo.out",
  outSoft: "power4.out",
  inOut: "expo.inOut",
  brand: "brand",
} as const;

// Stessi valori di --duration-* in globals.css, in secondi
export const DURATION = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  reveal: 1.4,
} as const;

export { FINE_POINTER_QUERY, FULL_MOTION_QUERY, MOBILE_QUERY, REDUCED_MOTION_QUERY };
export { gsap, ScrollTrigger, SplitText, CustomEase, Flip, DrawSVGPlugin, Draggable, InertiaPlugin, ScrambleTextPlugin, useGSAP };
