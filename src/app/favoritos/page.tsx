import type { Metadata } from "next";
import { FavoritesList } from "@/components/favorites-list";

export const metadata: Metadata = {
  title: "Mis favoritos",
  description: "Los lugares que guardaste, con su clima actual.",
};

/** Encabezado estático (servidor) + lista interactiva (cliente, lee localStorage). */
export default function FavoritosPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Mis favoritos</h1>
        <p className="mt-1 text-muted">
          Se guardan solo en este navegador. Cada tarjeta consulta su clima actual a través de{" "}
          <code className="rounded bg-surface-muted px-1 text-sm">/api/clima</code>.
        </p>
      </header>
      <FavoritesList />
    </div>
  );
}
