# Brisa · El clima de El Salvador

Aplicación web hecha con **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4** que muestra el clima actual, el pronóstico por hora y de 7 días, y la calidad del aire de las **14 cabeceras departamentales de El Salvador** y de cualquier lugar del mundo.

Se construyó con la metodología **Vibe Coding**, con un asistente de IA como copiloto. El proceso completo (prompts, iteraciones, decisiones y problemas resueltos) está en [`VIBE_CODING.md`](./VIBE_CODING.md).

- **Producción:** https://brisa-clima-xi.vercel.app
- **Repositorio:** https://github.com/joscal06/brisa-clima
- **Datos:** [Open-Meteo](https://open-meteo.com/) (pronóstico, calidad del aire y geocodificación; licencia CC BY 4.0)

---

## Funcionalidades

| Ruta | Tipo | Qué hace |
| --- | --- | --- |
| `/` | Server Component + `<Suspense>` | Clima actual de las 14 cabeceras, agrupadas por zona, con un resumen nacional (promedio, la más calurosa, la más fresca y la de mayor probabilidad de lluvia). |
| `/ciudad/[slug]` | Server Component (14 rutas prerenderizadas con `generateStaticParams`) | Detalle de una cabecera: condiciones actuales, gráfico de 24 horas, 7 días, índice UV, viento, salida y puesta del sol, y calidad del aire. |
| `/lugar/[id]` | Server Component | El mismo detalle para cualquier lugar encontrado en el buscador (id de GeoNames). |
| `/buscar` | Página de servidor + buscador cliente | Búsqueda con *debounce* en El Salvador o en todo el mundo. El texto buscado queda en la URL (`?q=`). |
| `/comparar` | Página de servidor + comparador cliente | Compara dos cabeceras (o favoritos) lado a lado y resalta el valor más alto o más bajo de cada fila. |
| `/favoritos` | Página de servidor + lista cliente | Lugares guardados en `localStorage`, cada uno con su clima actual. |
| `/api/clima` | Route Handler | `GET ?lat=&lon=` devuelve un resumen; con `&detalle=1` devuelve el pronóstico completo y la calidad del aire. |
| `/api/buscar` | Route Handler | `GET ?q=&pais=SV` busca lugares (`pais=*` busca en todo el mundo). |

Además:

- **Loading UI:** `loading.tsx` global y por segmento (`/ciudad/[slug]`, `/lugar/[id]`), y *skeletons* dentro de `<Suspense>`.
- **Error UI:** `error.tsx` (con `retry()`), `global-error.tsx` y `not-found.tsx`. Para ver la pantalla de error en vivo, abre `/lugar/3583090?simular=error`.
- **Responsive:** está diseñada primero para móvil (menú desplegable, cuadrículas de 1 a 4 columnas, gráfico con desplazamiento horizontal) y tiene modo oscuro automático.

## Arquitectura

```
src/
├─ app/
│  ├─ layout.tsx            # Layout raíz (Server): fuentes, encabezado, pie
│  ├─ page.tsx              # Inicio (Server) + <Suspense> con la cuadrícula
│  ├─ loading.tsx · error.tsx · global-error.tsx · not-found.tsx
│  ├─ ciudad/[slug]/        # page.tsx (Server) + loading.tsx
│  ├─ lugar/[id]/           # page.tsx (Server) + loading.tsx
│  ├─ buscar/ · comparar/ · favoritos/   # páginas Server que montan componentes Client
│  └─ api/
│     ├─ clima/route.ts     # Route Handler: valida lat/lon → Open-Meteo
│     └─ buscar/route.ts    # Route Handler: valida q/pais → geocodificación
├─ components/
│  ├─ (Server) site-header, city-card, cabeceras-grid, forecast-view, hourly-chart
│  └─ (Client) nav-links, favorite-button, search-box, favorites-list, comparator
└─ lib/
   ├─ open-meteo.ts         # server-only: fetch + "use cache" + cacheLife
   ├─ env.ts                # server-only: variables de entorno
   ├─ use-favorites.ts      # hook cliente: useState + useEffect + localStorage
   ├─ use-weather.ts        # hook cliente: useEffect + fetch a /api/clima
   ├─ weather.ts            # utilidades puras (códigos WMO, AQI, UV, formato)
   ├─ departamentos.ts · nav.ts · types.ts
```

**Server y Client Components:**

- Los datos del clima se piden **en el servidor**: `lib/open-meteo.ts` usa `"use cache"` y `cacheLife` (15 min), así que la página de inicio y las 14 cabeceras se prerenderizan y se revalidan solas (ISR).
- Los **Client Components** (`"use client"`) son solo las partes interactivas: el menú móvil, el botón de favoritos, el buscador, la lista de favoritos y el comparador. Estas partes llaman a nuestros **Route Handlers** (`/api/clima`, `/api/buscar`) y no a Open-Meteo directamente.
- `server-only` impide importar por accidente `env.ts` u `open-meteo.ts` en el navegador.

**Hooks de React usados:** `useState` (texto de búsqueda, ámbito, selección del comparador, menú, favoritos), `useEffect` (debounce, `fetch` con `AbortController`, lectura de `localStorage`, tecla Escape), `useId` y `useCallback`. En el servidor se usa `Suspense`.

## Instalación

Requisitos: **Node.js 20.9 o superior** (probado con Node 22) y npm.

```bash
git clone https://github.com/joscal06/brisa-clima.git
cd brisa-clima
npm install
cp .env.example .env.local   # opcional: todas las variables tienen valor por defecto
npm run dev                  # http://localhost:3000
```

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Build de producción (TypeScript + prerender) |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint (`eslint-config-next`) |

### Variables de entorno

Todas son **opcionales** y están documentadas en [`.env.example`](./.env.example):

| Variable | Por defecto | Uso |
| --- | --- | --- |
| `OPEN_METEO_API_KEY` | _(vacía)_ | Clave del plan comercial de Open-Meteo. Si existe, se usan los servidores `customer-*`. |
| `OPEN_METEO_FORECAST_URL` | `https://api.open-meteo.com` | URL base del pronóstico |
| `OPEN_METEO_AIR_QUALITY_URL` | `https://air-quality-api.open-meteo.com` | URL base de calidad del aire |
| `OPEN_METEO_GEOCODING_URL` | `https://geocoding-api.open-meteo.com` | URL base de la geocodificación |
| `WEATHER_REVALIDATE_SECONDS` | `900` | Cada cuántos segundos se revalidan los datos del clima |

`.env.local` está en `.gitignore`, así que las claves nunca se suben al repositorio.

## Uso de la API interna

```bash
# Resumen actual de San Salvador
curl "http://localhost:3000/api/clima?lat=13.69&lon=-89.19"

# Pronóstico completo + calidad del aire
curl "http://localhost:3000/api/clima?lat=13.69&lon=-89.19&detalle=1"

# Buscar lugares en El Salvador / en todo el mundo
curl "http://localhost:3000/api/buscar?q=suchitoto"
curl "http://localhost:3000/api/buscar?q=tegucigalpa&pais=*"
```

Las respuestas siempre tienen la forma `{ "ok": true, "data": … }` o `{ "ok": false, "error": "…" }`, con el código HTTP que corresponde (400 si los parámetros son inválidos, 502 o 504 si Open-Meteo falla).

## Despliegue en Vercel

1. Importar el repositorio en [vercel.com/new](https://vercel.com/new). Vercel detecta Next.js solo, no hace falta configurar nada.
2. (Opcional) Agregar las variables de `.env.example` en **Settings → Environment Variables**.
3. Cada `git push` a `main` vuelve a desplegar la app.

## Créditos

- Datos meteorológicos: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
- Geocodificación: GeoNames, a través de Open-Meteo.
