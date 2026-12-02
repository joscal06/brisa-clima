import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ForecastView } from "@/components/forecast-view";
import { CABECERAS, getCabecera } from "@/lib/departamentos";

/** Las 14 cabeceras se prerenderizan en el build. */
export function generateStaticParams() {
  return CABECERAS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/ciudad/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cabecera = getCabecera(slug);
  return cabecera
    ? { title: `Clima en ${cabecera.ciudad}`, description: `Pronóstico por hora y de 7 días para ${cabecera.ciudad}, ${cabecera.departamento}.` }
    : { title: "Ciudad no encontrada" };
}

/** Detalle de una cabecera departamental. loading.tsx muestra el skeleton mientras llega. */
export default async function CiudadPage({ params }: PageProps<"/ciudad/[slug]">) {
  const { slug } = await params;
  const cabecera = getCabecera(slug);
  if (!cabecera) notFound();

  return (
    <ForecastView
      title={cabecera.ciudad}
      subtitle={`Cabecera del departamento de ${cabecera.departamento} · Zona ${cabecera.zona.toLowerCase()}`}
      lat={cabecera.lat}
      lon={cabecera.lon}
      favorite={{
        key: cabecera.slug,
        name: cabecera.ciudad,
        detail: `Depto. de ${cabecera.departamento}`,
        lat: cabecera.lat,
        lon: cabecera.lon,
        href: `/ciudad/${cabecera.slug}`,
      }}
    />
  );
}
