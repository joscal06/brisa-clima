# Bitácora de Vibe Coding · Brisa

Este documento registra cómo se construyó **Brisa** con la metodología *Vibe Coding*: el estudiante define qué se quiere y por qué, y un asistente de IA genera el código. El estudiante revisa cada entrega, la prueba en el navegador y decide qué se acepta, qué se corrige y qué se descarta.

- **Asistente de IA:** agente de programación con IA integrado en el editor, con acceso a la terminal (npm, git), al navegador integrado para probar la app y a la documentación local de Next.js.
- **Rol del estudiante:** definir el producto y el alcance, escribir los prompts, revisar el código, validar cada iteración en el navegador (escritorio y móvil) y aprobar los commits.
- **Stack:** Next.js 16.4.6 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Open-Meteo.

---

## 1. Concepción del proyecto

**Prompt 0: idea y restricciones**

> Necesito una aplicación Next.js 16 con App Router y TypeScript para una tarea de Vibe Coding. Requisitos: mínimo 4 rutas, consumo de una API mediante Route Handlers, Server y Client Components combinados, `useState` y `useEffect`, diseño responsive, loading y error UI, variables en `.env.local` y despliegue en Vercel. El tema es libre. Propón una idea útil para El Salvador que use una API pública **sin registro**, para que el despliegue no dependa de claves.

**Respuesta de la IA:** propuso un tablero del clima con **Open-Meteo** (pronóstico, calidad del aire y geocodificación, gratis y sin clave para uso no comercial).

**Decisión del estudiante:** se aceptó la idea. Antes de escribir código se comprobaron en la terminal los tres endpoints (`/v1/forecast`, `/v1/air-quality`, `/v1/search` y `/v1/get`) y se confirmó que la API acepta **varias coordenadas en una sola petición**. Así se pueden traer las 14 cabeceras con un único `fetch`.

**Mapa de rutas acordado:**

| Ruta | Componente principal | Por qué |
| --- | --- | --- |
| `/` | Server | Los datos son iguales para todos los usuarios, así que se pueden cachear y prerenderizar. |
| `/ciudad/[slug]` | Server | Son 14 páginas conocidas: se generan con `generateStaticParams`. |
| `/lugar/[id]` | Server | Muestra cualquier lugar del buscador y reutiliza la misma vista que `/ciudad`. |
| `/buscar` | Client (dentro de una página Server) | Depende de lo que el usuario escribe: necesita `useState`, `useEffect` y debounce. |
| `/comparar` | Client (dentro de una página Server) | La selección cambia en el navegador y se piden datos a `/api/clima`. |
| `/favoritos` | Client (dentro de una página Server) | `localStorage` solo existe en el navegador. |

---

## 2. Iteraciones

Cada iteración terminó con una prueba manual en el navegador y un commit descriptivo. El historial de `git log` sigue el mismo orden.

### Iteración 1: andamiaje · `chore: crear proyecto Next.js 16…`

> Crea el proyecto con create-next-app: TypeScript, Tailwind, ESLint, App Router, carpeta `src/` y alias `@/*`. Usa la última versión **estable** de Next 16.

- **Problema:** `next@16.5.0` se había publicado **el mismo día**. Por prudencia se fijó la **16.4.6**, publicada tres semanas antes.
- **Hallazgo:** el andamiaje trae `AGENTS.md`, que avisa que esta versión cambia APIs y apunta a la documentación incluida en `node_modules/next/dist/docs/`. Se le pidió a la IA **leer esas guías antes de programar**. Así se supo que **Cache Components** viene activado por defecto y que `error.tsx` recibe `retry()` en vez de `reset()`.

### Iteración 2: capa de datos · `feat: cliente de Open-Meteo con caché…`

> Crea `src/lib/open-meteo.ts`, que solo se ejecute en el servidor, con funciones tipadas: `getSummaries` (varios puntos en una sola llamada), `getForecast` (actual + 24 h + 7 días), `getAirQuality`, `searchPlaces` y `getPlace`. Convierte la respuesta cruda (snake_case) a tipos propios en camelCase. Usa `"use cache"` con `cacheLife` de 15 minutos para el clima y de días para la geocodificación. Las URL y la clave opcional se leen de variables de entorno.

- **Decisiones:**
  - `import "server-only"` en `env.ts` y `open-meteo.ts`, para que el build falle si un Client Component intenta importarlos y la clave nunca llegue al navegador.
  - Si falla la **calidad del aire**, la función devuelve `null` y la página sigue funcionando. Ese dato es secundario.
  - Los tipos van en `types.ts`, aparte, para que el cliente pueda importarlos sin arrastrar código de servidor.
  - `weather.ts` solo tiene funciones puras (códigos WMO a texto e ícono, AQI, UV, formato de horas) y la usan tanto el servidor como el cliente.
- **Revisión:** la hora se formatea leyendo el texto `"2026-12-02T14:00"` que manda Open-Meteo, sin `new Date()`. Así el servidor y el navegador muestran lo mismo y no hay errores de hidratación por zona horaria.

### Iteración 3: Route Handlers · `feat: route handlers /api/clima y /api/buscar…`

> Crea `GET /api/clima?lat&lon[&detalle=1]` y `GET /api/buscar?q&pais`. Valida los parámetros, responde siempre `{ ok, data | error }` con el código HTTP correcto y agrega `Cache-Control` para el CDN.

- **Validación:** se probaron 6 casos con `Invoke-WebRequest`: válidos, `lat=abc` (400), `q=x` (400) y búsqueda mundial con `pais=*`. Todos dieron la respuesta esperada.
- **Decisión:** el navegador **nunca llama a Open-Meteo directamente**. Así se centraliza la validación, se puede usar la clave del plan comercial sin exponerla y se aprovecha la caché del servidor.

### Iteración 4: layout e inicio · `feat: layout en español, navegación responsive…`

> Diseña un layout en español con tokens de color claro/oscuro (Tailwind v4 `@theme`), encabezado *sticky* y menú móvil. En el inicio, muestra las 14 cabeceras agrupadas por zona y 4 indicadores nacionales. La cuadrícula debe llegar por streaming dentro de `<Suspense>` con un skeleton.

- **Separación Server/Client:** `SiteHeader` es Server. Solo `NavLinks` es Client, porque necesita `useState` (menú abierto) y `usePathname` (enlace activo).
- **Corrección propia:** la primera versión cerraba el menú con un `useEffect` que escuchaba `pathname`, pero eso cambia el estado dentro de un efecto, algo que la regla de ESLint de React desaconseja. Se cambió por `onClick` en cada enlace. El `useEffect` quedó para algo que sí lo necesita: escuchar la tecla Escape.
- **Error transitorio:** el servidor de desarrollo mostró `Module not found: @/components/site-header` porque el layout se guardó antes que el componente. Se resolvió solo al crear el archivo. Lección: crear primero las dependencias.

### Iteración 5: detalle por ciudad · `feat: detalle del clima por ciudad y por lugar…`

> Crea `ForecastView`, un Server Component asíncrono que se pueda reutilizar en `/ciudad/[slug]` y `/lugar/[id]`. Debe tener: condiciones actuales, 6 tarjetas de detalle, un gráfico de 24 h en SVG sin librerías, la lista de 7 días con una barra de rango de temperatura y la calidad del aire. Agrega un `FavoriteButton` cliente y un hook `useFavorites` con `useState` + `useEffect` sobre `localStorage`.

- **Decisiones:**
  - El **gráfico SVG se genera en el servidor**, así que no manda JavaScript al navegador. En móvil tiene un ancho mínimo y se desplaza horizontalmente, para que los textos no queden ilegibles.
  - `useFavorites` lee `localStorage` **después del montaje**, con una bandera `ready` para evitar errores de hidratación. También escucha el evento `storage` (otras pestañas) y un evento propio para que los componentes de la misma pestaña se sincronicen.
  - `/ciudad/[slug]` usa `generateStaticParams` para las 14 cabeceras. Un slug que no existe llama a `notFound()`.
- **Bug detectado al revisar:** las fechas salían como «Vie 4 **Dic**» porque la clase `capitalize` de CSS pone en mayúscula **cada palabra**. Se quitó la clase y se escribieron los días ya con mayúscula inicial en el código.
- **Dato que parecía error:** la salida del sol aparecía como «6 a. m.» exacto. Se consultó la API directamente y el valor real era `06:00`, así que no había nada que corregir.

### Iteración 6: buscador · `feat: buscador de lugares con debounce…`

> Crea `/buscar` con un buscador cliente: debounce de 400 ms con `useEffect` + `setTimeout`, cancelación de la petición anterior con `AbortController`, selector «El Salvador / Todo el mundo», estados vacío, cargando, error, sin resultados y con resultados, y el texto sincronizado con `?q=` en la URL.

- **Diseño del estado:** el resultado se guarda junto con la **llave de la petición** (`"SV|suchi"`). El estado «cargando» se **calcula** (la llave actual todavía no tiene respuesta), en lugar de activarse con un `setState` dentro del efecto. Así se evitan renders de más y condiciones de carrera: una respuesta vieja nunca se muestra para una búsqueda nueva. El mismo patrón se usó después en `useWeather`.
- **Server/Client:** `useSearchParams()` en un Client Component exige un `<Suspense>` por encima. Por eso `/buscar/page.tsx` es Server y envuelve al buscador.
- **Ajuste visual:** el contorno de foco global se aplicaba también al `<input>`. Se limitó a enlaces, botones y `select`, y el campo ahora usa `focus-within:ring` en su contenedor.

### Iteración 7: favoritos y comparador · `feat: páginas de favoritos y comparador…`

> Crea `/favoritos` (tarjetas que piden su clima por separado, con reintento si fallan) y `/comparar` (dos `select` con las cabeceras y los favoritos, un botón para intercambiar y una tabla que resalte el valor ganador por fila).

- **Reutilización:** las dos páginas usan `useWeather(lat, lon)`, que llama a `/api/clima`, y `useFavorites`.
- **Server/Client:** la página `/comparar` es Server y le pasa la lista de cabeceras como *props* serializables al `Comparator` cliente.
- **Prueba:** en el navegador se guardaron Suchitoto y Santa Ana, y se verificó que aparecen en `/favoritos` y en el selector del comparador.

### Iteración 8: loading y error globales · `feat: UI global de carga, error…`

> Agrega `loading.tsx`, `error.tsx` (con `retry()` y registro del error con `useEffect`), `global-error.tsx` y `not-found.tsx`, todos en español y con el estilo de la app. Agrega una forma de provocar un error a propósito para demostrar el boundary.

- **Decisión:** `/lugar/[id]?simular=error` lanza una excepción a propósito. Así se puede ver la pantalla de error en producción sin romper nada.
- **Verificación:** el boundary muestra «Se nubló la conexión» con el `digest` del error y los botones Reintentar y Volver al inicio.

### Iteración 9: el build de producción falla · `fix: envolver la navegación en <Suspense>…`

> `npm run build` falla con `Next.js encountered URL data usePathname() in a Client Component outside of <Suspense>` en `/lugar/[id]`. Explica la causa y corrígela sin desactivar el prerender.

- **Causa (explicada por la IA):** con Cache Components, `usePathname()` es un dato que solo existe al recibir la petición. Para rutas dinámicas como `/lugar/[id]`, el build no puede generar la parte estática de la página si un componente fuera de `<Suspense>` depende de ese dato.
- **Solución:** `SiteHeader` envuelve `NavLinks` en `<Suspense>`, con un menú estático (sin enlace activo) como *fallback*. La opción `export const instant = false` se descartó porque volvía bloqueante toda la ruta.
- **Segundo bug, encontrado al revisar la solución:** el menú estático importaba `NAV_LINKS` desde `nav-links.tsx`, que tiene `"use client"`. Una constante exportada desde un archivo cliente llega al servidor como **referencia de cliente** y no como un arreglo. Se movió a `src/lib/nav.ts`.
- **Extra:** se fijó `turbopack.root` porque Turbopack detectaba un `package-lock.json` en una carpeta superior.
- **Resultado:** el build pasa. `/` y las 14 cabeceras quedan como estáticas con revalidación cada 15 min y expiración a 1 h, y `/lugar/[id]` queda con prerender parcial.

### Iteración 10: pulido responsive · `style: ajustes responsive…`

> Revisa todas las rutas a 375 px de ancho y corrige lo que se vea mal.

- Se verificó con JavaScript que no hay scroll horizontal en la página (`scrollWidth === innerWidth`). También se probó el menú móvil.
- Se redujo el tamaño de la temperatura en la cabecera del comparador para móvil, y se agregó título a la página 404.

---

## 3. Decisiones técnicas (resumen)

| Decisión | Alternativa descartada | Motivo |
| --- | --- | --- |
| Open-Meteo como fuente | OpenWeatherMap, WeatherAPI | No exige registro ni clave, tiene licencia abierta y acepta varios puntos por petición. |
| Route Handlers como intermediario | Llamar a Open-Meteo desde el cliente | Validación en un solo lugar, clave oculta, caché compartida y la misma forma de respuesta en toda la app. |
| `"use cache"` + `cacheLife` | `fetch` con `next.revalidate` (modelo anterior) | Es el modelo recomendado cuando Cache Components está activo. Permite prerenderizar el inicio y las cabeceras. |
| Gráfico SVG hecho a mano | Recharts o Chart.js | No suma dependencias, no manda JS al cliente y respeta los colores del tema. |
| Emojis para los íconos del clima | Librería de íconos | Cero dependencias. Cada ícono lleva `role="img"` y `aria-label` para lectores de pantalla. |
| Favoritos en `localStorage` | Base de datos + autenticación | Fuera del alcance de la tarea. Así la app funciona sin cuentas. |
| Estado «cargando» calculado a partir de la llave de la petición | `setLoading(true)` dentro del efecto | Evita condiciones de carrera y cumple las reglas de ESLint de React. |
| Next 16.4.6 fijado | 16.5.0 (publicada ese mismo día) | Más estable para la entrega. |

## 4. Desafíos y cómo se resolvieron con la IA

1. **Una versión de Next.js con cambios recientes.** La IA leyó la documentación incluida en el paquete (`node_modules/next/dist/docs`) en vez de confiar en lo que ya sabía. Eso evitó usar `reset()` en `error.tsx` y usar el modelo de caché anterior.
2. **Build roto por `usePathname()` fuera de `<Suspense>`.** La IA explicó el error de prerender y propuso dos soluciones. Se eligió la que mantiene la página estática (iteración 9).
3. **Constantes exportadas desde un archivo `"use client"`.** Se detectó al revisar la solución anterior: lo que se importa de un archivo cliente en el servidor llega como referencia, no como valor.
4. **`notFound()` durante el streaming.** En desarrollo, una ciudad inexistente muestra la página 404 pero con estado HTTP 200, porque la respuesta ya empezó a enviarse cuando el `loading.tsx` está activo. `dynamicParams = false` no está disponible con Cache Components. En producción se comprobó lo siguiente. En `/ciudad/[slug]` la primera visita a un slug inexistente devuelve 200; desde la segunda, Next.js sirve la versión cacheada con estado **404**. En `/lugar/[id]`, que es totalmente dinámica, siempre devuelve 200 con la página 404 (y una etiqueta `noindex`). Se aceptó como una limitación del streaming y se documentó.
5. **Errores de hidratación por `localStorage`.** Se evitaron leyendo el almacenamiento solo dentro de `useEffect` y mostrando un skeleton hasta que `ready` es `true`.
6. **Condiciones de carrera en la búsqueda.** Se resolvieron con `AbortController` y con la llave de petición guardada junto al resultado.

## 5. Validación final

- `npx tsc --noEmit`: sin errores.
- `npm run lint`: sin advertencias.
- `npm run build`: correcto, con 25 páginas generadas.
- Prueba con el servidor de producción (`npm run start`): las 6 rutas, los 2 endpoints, la página 404 y la UI de error con `?simular=error` respondieron bien. También se revisó la vista móvil (375 px) y la de escritorio.

## 6. Lo que aprendí sobre trabajar con IA

- La IA es más útil cuando el prompt incluye **restricciones verificables**: versión exacta, qué parte va en servidor y qué parte en cliente, y qué estados de la interfaz deben existir.
- Hay que **probar cada entrega en el navegador y en el build de producción**. El error de la iteración 9 no aparecía con `npm run dev`.
- Pedir a la IA que **explique la causa** antes de corregir llevó a mejores soluciones: se mantuvo el prerender en vez de desactivarlo.
