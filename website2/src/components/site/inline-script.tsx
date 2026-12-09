interface InlineScriptProps {
  html: string;
}

// Script eseguito prima del primo paint; sul client diventa text/plain per non rieseguirlo né generare warning
export function InlineScript({ html }: InlineScriptProps) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
