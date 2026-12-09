import type { NextConfig } from "next";
import { NOINDEX } from "./src/lib/indexing";

// Intestazioni di sicurezza di base: valgono per tutte le pagine, anche in anteprima
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// STATIC_EXPORT=1: build in file statici (HTML, CSS, JS) nella cartella out, per la landing in downtab/website2.
// In questo modo le intestazioni qui sotto non valgono: le deve mettere l'hosting
const STATIC_EXPORT = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(STATIC_EXPORT ? { output: "export" as const, images: { unoptimized: true } } : {}),
  // L'indicatore di sviluppo copre il footer negli screenshot di verifica
  devIndicators: false,
  // Niente intestazione "X-Powered-By: Next.js": non serve dire a chi visita con cosa è fatto il sito
  poweredByHeader: false,
  ...(STATIC_EXPORT ? {} : { headers }),
};

// Intestazioni del server (solo con next start o Vercel, non nell'esportazione statica)
async function headers() {
  const list = [...SECURITY_HEADERS];
  // Con NEXT_PUBLIC_NOINDEX attivo il noindex sta anche negli header, oltre che nei meta e in robots.txt
  if (NOINDEX) list.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
  return [{ source: "/:path*", headers: list }];
}

export default nextConfig;
