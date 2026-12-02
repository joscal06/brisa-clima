import type { Metadata } from "next";
import { Comparator } from "@/components/comparator";
import { CABECERAS } from "@/lib/departamentos";

export const metadata: Metadata = {
  title: "Comparar ciudades",
  description: "Compara el clima actual de dos cabeceras departamentales o de tus lugares favoritos.",
};

/** La lista de cabeceras viene del servidor; la selección y las peticiones ocurren en el cliente. */
export default function CompararPage() {
  const options = CABECERAS.map((c) => ({
    key: c.slug,
    name: c.ciudad,
    detail: `Depto. de ${c.departamento}`,
    lat: c.lat,
    lon: c.lon,
    href: `/ciudad/${c.slug}`,
  }));

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Comparar dos lugares</h1>
        <p className="mt-1 text-muted">
          Elige dos cabeceras (o tus favoritos) y compara sus condiciones actuales lado a lado.
        </p>
      </header>
      <Comparator cabeceras={options} />
    </div>
  );
}
