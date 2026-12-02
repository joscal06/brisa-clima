import Link from "next/link";
import { NavLinks } from "./nav-links";

/** Encabezado (Server Component). Solo la navegación interactiva es Client Component. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-accent text-lg text-white">
            ≋
          </span>
          <span>
            Brisa <span className="hidden font-normal text-muted sm:inline">· clima SV</span>
          </span>
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
