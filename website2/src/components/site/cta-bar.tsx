import { CTA } from "@/lib/site";

// Barra fissa in basso solo su mobile, spenta (CTA_BAR_ENABLED): se si accende, porta al download
export function CtaBar() {
  return (
    <div
      data-inert-with-menu
      className="fixed inset-x-0 bottom-0 z-30 border-t border-linea bg-carta px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <a href={CTA.href} className="btn-primary w-full">
        {CTA.label}
      </a>
    </div>
  );
}
