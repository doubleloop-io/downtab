import type { MetadataRoute } from "next";
import { NOINDEX } from "@/lib/indexing";
import { SITE } from "@/lib/site";

// Generato una volta alla build: serve anche per l'esportazione statica
export const dynamic = "force-static";

// Con noindex restano ammessi solo i bot delle anteprime dei link, che leggono l'immagine OG
const PREVIEW_BOTS = ["facebookexternalhit", "WhatsApp", "Slackbot", "TelegramBot", "Twitterbot", "LinkedInBot"];

export default function robots(): MetadataRoute.Robots {
  if (NOINDEX) {
    return {
      rules: [
        { userAgent: PREVIEW_BOTS, allow: "/" },
        { userAgent: "*", disallow: "/" },
      ],
    };
  }
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
