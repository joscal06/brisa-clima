import type { HourPoint } from "@/lib/types";
import { describeCode, formatHour, round } from "@/lib/weather";

const W = 720;
const H = 200;
const PAD_X = 20;
const TEMP_TOP = 44;
const TEMP_BOTTOM = 120;
const BAR_BOTTOM = 172;
const BAR_MAX = 36;

/**
 * Gráfico SVG de las próximas 24 horas, generado en el servidor (sin
 * librerías ni JavaScript en el cliente): línea de temperatura y barras de
 * probabilidad de lluvia.
 */
export function HourlyChart({ hours }: { hours: HourPoint[] }) {
  if (hours.length < 2) return null;

  const temps = hours.map((h) => h.temperature);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const span = Math.max(max - min, 1);
  const step = (W - PAD_X * 2) / (hours.length - 1);

  const x = (i: number) => PAD_X + i * step;
  const y = (t: number) => TEMP_BOTTOM - ((t - min) / span) * (TEMP_BOTTOM - TEMP_TOP);

  const line = hours.map((h, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(h.temperature).toFixed(1)}`).join(" ");
  const area = `${line} L${x(hours.length - 1).toFixed(1)},${TEMP_BOTTOM + 8} L${x(0).toFixed(1)},${TEMP_BOTTOM + 8} Z`;

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="min-w-[640px] text-muted"
        role="img"
        aria-label={`Temperatura de las próximas 24 horas: entre ${round(min)} y ${round(max)} grados.`}
      >
        <defs>
          <linearGradient id="temp-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--warm)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--warm)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {hours.map((h, i) => {
          const barH = (h.precipitationProbability / 100) * BAR_MAX;
          return (
            <rect
              key={`bar-${h.time}`}
              x={x(i) - 6}
              y={BAR_BOTTOM - barH}
              width={12}
              height={Math.max(barH, 1)}
              rx={3}
              fill="var(--accent)"
              opacity={h.precipitationProbability > 0 ? 0.75 : 0.2}
            >
              <title>{`${formatHour(h.time)}: ${h.precipitationProbability}% de lluvia`}</title>
            </rect>
          );
        })}

        <path d={area} fill="url(#temp-area)" />
        <path d={line} fill="none" stroke="var(--warm)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

        {hours.map((h, i) =>
          i % 3 === 0 ? (
            <g key={`lbl-${h.time}`}>
              <circle cx={x(i)} cy={y(h.temperature)} r={3.5} fill="var(--surface)" stroke="var(--warm)" strokeWidth={2} />
              <text x={x(i)} y={y(h.temperature) - 10} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--text)">
                {round(h.temperature)}°
              </text>
              <text x={x(i)} y={20} textAnchor="middle" fontSize={14}>
                {describeCode(h.weatherCode, h.isDay).icon}
              </text>
              <text x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="currentColor">
                {i === 0 ? "Ahora" : formatHour(h.time)}
              </text>
            </g>
          ) : null,
        )}
      </svg>
      <p className="mt-1 flex gap-4 text-xs text-muted">
        <span><span className="mr-1 inline-block h-0.5 w-4 align-middle bg-warm" />Temperatura (°C)</span>
        <span><span className="mr-1 inline-block size-2.5 rounded-sm align-middle bg-accent/75" />Prob. de lluvia</span>
      </p>
    </div>
  );
}
