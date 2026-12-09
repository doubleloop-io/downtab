import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_COLORS, SITE } from "@/lib/site";

// Generato una volta alla build: serve anche per l'esportazione statica
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

/*
  Servita come /og-image.png: con l'estensione GitHub Pages la manda come immagine (senza, come file generico).
  Immagine di anteprima tipografica generata al build, nei colori di DESIGN.md: icona dell'app,
  nome e titolo d'apertura (COPY.md), con ⌘ disegnato in SVG. Carattere di default di next/og: Satori non legge i woff2 di next/font.
*/
// ⌘ disegnato: il carattere di next/og non ha il simbolo e scaricarlo in build vorrebbe dire una richiesta esterna
function CommandSymbol() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={BRAND_COLORS.grafite} strokeWidth="1.8">
      <path d="M8 5.5v13M16 5.5v13M5.5 8h13M5.5 16h13" />
      <circle cx="5.5" cy="5.5" r="2.5" />
      <circle cx="18.5" cy="5.5" r="2.5" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

export async function GET() {
  const icon = await readFile(join(process.cwd(), "public/downtab-icon.svg"));
  const iconSrc = `data:image/svg+xml;base64,${icon.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: BRAND_COLORS.carta,
          color: BRAND_COLORS.inchiostro,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- dentro ImageResponse (Satori) next/image non esiste */}
        <img src={iconSrc} width={140} height={140} alt="" />
        <span style={{ marginTop: 24, fontSize: 112, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1 }}>
          {SITE.name}
        </span>
        <span style={{ display: "flex", alignItems: "center", marginTop: 28, fontSize: 44, color: BRAND_COLORS.grafite, letterSpacing: "-0.02em" }}>
          The&nbsp;
          <CommandSymbol />
          Tab you know.&nbsp;<span style={{ color: BRAND_COLORS.indaco }}>One level deeper.</span>
        </span>
      </div>
    ),
    size,
  );
}
