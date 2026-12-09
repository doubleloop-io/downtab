/*
  Indicizzazione governata da NEXT_PUBLIC_NOINDEX. Se manca vale "1": un'anteprima o un sito
  dimostrativo non finisce su Google per dimenticanza. Solo la produzione vera la mette a "0".
  Letto da metadata (layout), robots.ts e dagli header in next.config.ts.
*/
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX !== "0";
