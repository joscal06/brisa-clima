import Link from "next/link";
import { Suspense } from "react";
import { NAV_LINKS } from "@/lib/nav";
import { NavLinks } from "./nav-links";

/**
 * Encabezado (Server Component). Solo la navegación interactiva es Client
 * Component. NavLinks lee la URL con usePathname(), que con Cache Components
 * es dato de tiempo de ejecución: por eso va dentro de <Suspense>, con un
 * fallback estático que forma parte del "static shell".
 */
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
        <Suspense fallback={<StaticNav />}>
          <NavLinks />
        </Suspense>
      </div>
    </header>
  );
}

function StaticNav() {
  return (
    <>
      <nav aria-label="Principal" className="hidden items-center gap-1 sm:flex">
        {NAV_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-muted">
            {l.label}
          </Link>
        ))}
      </nav>
      <span aria-hidden className="grid size-10 place-items-center text-xl text-muted sm:hidden">
        ☰
      </span>
    </>
  );
}
