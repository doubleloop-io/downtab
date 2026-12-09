import type { MetadataRoute } from "next";
import { ROUTES, SITE } from "@/lib/site";

// Generato una volta alla build: serve anche per l'esportazione statica
export const dynamic = "force-static";

// Data dell’ultima modifica sostanziale dei contenuti: da aggiornare a ogni rilascio
const LAST_MODIFIED = new Date("2026-12-04");

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(ROUTES).map((path) => ({
    url: `${SITE.url}${path === "/" ? "" : path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
