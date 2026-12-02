import { NextRequest } from "next/server";
import { searchPlaces, WeatherApiError } from "@/lib/open-meteo";
import type { ApiResult, Place } from "@/lib/types";

/**
 * GET /api/buscar?q=suchitoto            → lugares de El Salvador
 * GET /api/buscar?q=tegucigalpa&pais=*   → lugares de cualquier país
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = (searchParams.get("q") ?? "").trim();
  const pais = (searchParams.get("pais") ?? "SV").trim().toUpperCase();

  if (q.length < 2 || q.length > 80) {
    return Response.json(
      { ok: false, error: "Escribe entre 2 y 80 caracteres para buscar." } satisfies ApiResult<Place[]>,
      { status: 400 },
    );
  }
  if (pais !== "*" && !/^[A-Z]{2}$/.test(pais)) {
    return Response.json(
      { ok: false, error: "El parámetro 'pais' debe ser un código de 2 letras o '*'." } satisfies ApiResult<Place[]>,
      { status: 400 },
    );
  }

  try {
    const places = await searchPlaces(q.toLowerCase(), pais === "*" ? undefined : pais);
    return Response.json({ ok: true, data: places } satisfies ApiResult<Place[]>, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (error) {
    const status = error instanceof WeatherApiError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Error inesperado.";
    return Response.json({ ok: false, error: message } satisfies ApiResult<Place[]>, { status });
  }
}
