import { ForecastSkeleton } from "@/components/forecast-view";

/** Loading UI del segmento: Next.js envuelve la página en <Suspense> con este fallback. */
export default function Loading() {
  return <ForecastSkeleton />;
}
