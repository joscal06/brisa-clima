import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ForecastView } from "@/components/forecast-view";
import { getPlace } from "@/lib/open-meteo";

function parseId(raw: string) {
  return /^\d{1,10}$/.test(raw) ? Number(raw) : null;
}

export async function generateMetadata({ params }: PageProps<"/lugar/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const place = id ? await getPlace(id) : null;
  return place ? { title: `Clima en ${place.name}` } : { title: "Lugar no encontrado" };
}

/**
 * Detalle de cualquier lugar encontrado en /buscar (id de GeoNames).
 * Para comprobar la UI de error se puede abrir con ?simular=error.
 */
export default async function LugarPage({ params, searchParams }: PageProps<"/lugar/[id]">) {
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);

  if (query.simular === "error") {
    throw new Error("Error simulado para demostrar la UI de error (error.tsx).");
  }

  const id = parseId(rawId);
  const place = id ? await getPlace(id) : null;
  if (!place) notFound();

  const subtitle = [place.admin1, place.country].filter(Boolean).join(", ");

  return (
    <ForecastView
      title={place.name}
      subtitle={subtitle || "Lugar"}
      lat={place.latitude}
      lon={place.longitude}
      favorite={{
        key: `geo-${place.id}`,
        name: place.name,
        detail: subtitle,
        lat: place.latitude,
        lon: place.longitude,
        href: `/lugar/${place.id}`,
      }}
    />
  );
}
