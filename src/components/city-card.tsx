import Link from "next/link";
import type { WeatherSummary } from "@/lib/types";
import { describeCode, round } from "@/lib/weather";

interface Props {
  href: string;
  title: string;
  subtitle?: string;
  summary: WeatherSummary;
}

/** Tarjeta de resumen del clima (Server Component, sin estado). */
export function CityCard({ href, title, subtitle, summary }: Props) {
  const { current, today } = summary;
  const code = describeCode(current.weatherCode, current.isDay);

  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-semibold group-hover:text-accent">{title}</h3>
          {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
        </div>
        <span className="text-3xl leading-none" role="img" aria-label={code.label}>
          {code.icon}
        </span>
      </div>
      <div className="flex items-end justify-between gap-2">
        <p className="text-4xl font-semibold tracking-tight tabular-nums">{round(current.temperature)}°</p>
        <p className="text-right text-xs text-muted tabular-nums">
          <span className="text-warm">↑{round(today.max)}°</span> <span className="text-accent">↓{round(today.min)}°</span>
          <br />
          💧 {today.precipitationProbability}%
        </p>
      </div>
      <p className="truncate text-sm text-muted">{code.label}</p>
    </Link>
  );
}

export function CityCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4" aria-hidden>
      <div className="skeleton h-5 w-2/3" />
      <div className="skeleton h-10 w-1/3" />
      <div className="skeleton h-4 w-1/2" />
    </div>
  );
}
