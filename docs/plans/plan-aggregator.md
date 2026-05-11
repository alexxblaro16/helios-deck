# Plan — Geophysical Aggregator (HELIOS DECK)

**Fecha:** 2026-05-11
**Autor:** Alejandro Blanco
**Asignatura:** Desarrollo Web · Front-End I (UDIT, Rubén Vega Balbás)

## Qué construyo

Un dashboard fullstack que agrega en (casi) tiempo real datos geofísicos y
heliofísicos de cuatro fuentes públicas distintas:

- **USGS Earthquake** — sismología (eventos con coordenadas)
- **NOAA SWPC** — viento solar e índice Kp (series temporales)
- **NASA DONKI** — eyecciones de masa coronal y solar flares (eventos)
- **Open Notify / Where the ISS at?** — posición de la ISS en vivo

El producto es una app multi-página con un *mission control* tipo SOC: un
panel personal donde un usuario logueado ve la "fotografía" del momento
y puede entrar en cada capa con un mapa, una serie temporal o una
línea de tiempo.

## Por qué este alcance

El proyecto pide **mínimo dos APIs de dominios distintos**. Yo meto cuatro
para que el dashboard tenga "carne" suficiente como para parecer un
producto real, no un ejercicio: una capa terrestre (terremotos), una
solar (viento + flares + CME) y una orbital (ISS).

Quiero que la app:

1. Pase los criterios de la rúbrica con holgura (RR v7 Track B, React Query
   con polling, auth con cookies httpOnly, i18n bilingüe, despliegue
   público).
2. Llame la atención visualmente: cards con efecto glass, animaciones con
   Framer Motion, mapa Leaflet con marker custom y trail de la ISS,
   pequeña escena 3D Sol-Tierra con react-three-fiber, gauge animado del Kp.
3. Tenga textos de divulgación ("Did you know?") para que aporte algo
   más que un volcado de datos.

## Track elegido — Track B (Framework Mode, SSR)

Track B porque:

- Los loaders en el servidor evitan exponer claves NASA si las usamos.
- `createCookieSessionStorage` cumple el patrón de auth httpOnly que pide
  la rúbrica.
- React Query se hidrata desde el SSR (`initialData`) y luego hace
  polling cliente — patrón "Excellent" en la rúbrica.

## Fases

1. **Setup base** — `create-react-router` con plantilla SSR, Tailwind v4,
   estructura de carpetas (`components/{layout,ui,visualizations}`,
   `services/`, `lib/`, `i18n/`).
2. **i18n** — diccionario EN/ES con mismo *shape*, context provider,
   parámetro `:locale` en la URL, switcher en el navbar.
3. **Servicios API** — un wrapper por fuente, todos retornan datos
   "limpios" + función `*ToSignals` que los proyecta sobre un esquema
   unificado `Signal { id, timestamp, source, signal, value, unit, ... }`.
4. **Auth** — `lib/session.server.ts` con cookie httpOnly firmada,
   `userStore` en memoria, helper `requireUser(request, locale)` que
   redirige a `/login?from=...` si no hay sesión, demo precargado.
5. **Resource routes** — `/api/iss`, `/api/earthquakes`, `/api/solar`,
   `/api/donki` devuelven JSON con `Cache-Control` y consumen los
   servicios. Sirven para que React Query refresque en cliente.
6. **Páginas** — Landing (hero + 3D + KPIs + secciones), Login, Register,
   Earthquakes (mapa + filtros), Solar (viento + Kp + DONKI timeline),
   ISS (mapa con trail en vivo), Dashboard (composición protegida).
7. **Polishing visual** — `ParticlesBg` (canvas con estrellas),
   gradientes neón, animaciones Framer Motion de entrada, *did you know*
   cards.
8. **Docs + AI disclosure + Deploy** — `docs/plans/` y `docs/reports/`,
   README completo, `.env.example`, despliegue Vercel con adaptador
   `@vercel/react-router`.

## Criterios de éxito

- [ ] Las cuatro APIs cargan datos reales y se ven en la UI.
- [ ] Cambiar EN ↔ ES no recarga la página y mantiene la ruta.
- [ ] Login con la cuenta demo redirige a dashboard; logout limpia la
      cookie; ruta protegida redirige con `?from=`.
- [ ] React Query refresca ISS cada 5 s en `/iss` y `/dashboard`.
- [ ] El despliegue público es accesible y funcional con la cuenta demo.
- [ ] No hay secretos en el repositorio; `.env.example` documenta lo
      necesario.

## Lo que NO hago (para acotar 11h reales)

- No persisto a SQLite — toda la cache vive en React Query.
- No implemento un sistema completo de favoritos/widgets — fuera del
  rubric.
- No tengo testing automatizado — no está en la rúbrica.
- No uso WebSockets — el polling de React Query cubre el caso real.
