# HELIOS DECK · Live geophysical aggregator

Dashboard fullstack que agrega datos abiertos de **USGS**, **NOAA SWPC**,
**NASA DONKI** y **Open Notify** para mostrar en una sola pantalla qué
está pasando ahora mismo en la Tierra, en el Sol y en la Estación
Espacial Internacional.

Proyecto individual para la asignatura **Desarrollo Web · Front-End I**
(UDIT, 2026), entregado por Alejandro Blanco.

## Track

- [ ] A — Declarative SPA
- [x] **B — Framework Mode SSR**

## Live demo

🔗 **https://helios-deck-liard.vercel.app**

Credenciales demo:

```
email:    demo@helios.deck
password: demo123
```

El registro es libre — los usuarios viven en memoria del servidor.

## APIs used

| Fuente | Endpoint | Tipo | Refresco |
|--------|----------|------|----------|
| USGS Earthquake | `earthquake.usgs.gov/.../summary/all_day.geojson` | GeoJSON eventos | React Query 60 s |
| NOAA SWPC plasma | `services.swpc.noaa.gov/products/solar-wind/plasma-2-hour.json` | Series temporales | React Query 60 s |
| NOAA SWPC Kp | `services.swpc.noaa.gov/products/noaa-planetary-k-index.json` | Series temporales | React Query 60 s |
| NASA DONKI | `api.nasa.gov/DONKI/FLR` + `/CME` | Lista de eventos | SSR + revalidate |
| Where the ISS at? | `api.wheretheiss.at/v1/satellites/25544` | Posición en vivo | React Query 5 s |

---

## Stack

- **React Router v7 (Framework Mode, SSR)** — loaders/actions, sesiones
  con cookies httpOnly, hidratación de React Query.
- **React 19**.
- **Tailwind CSS v4** — tema oscuro cyberpunk-space (paleta neón).
- **TanStack React Query v5** — caché, polling, `initialData` desde SSR.
- **bcryptjs** — hash de contraseñas en el `userStore` en memoria.
- **Leaflet + react-leaflet** — mapas (terremotos, ISS).
- **Recharts** — series temporales del viento solar.
- **Framer Motion** — animaciones de entrada y transiciones.
- **react-three-fiber + drei** — escena 3D Sol-Tierra en la landing.
- **Vite 8** — bundler.

## Fuentes de datos

| Fuente | Endpoint | Qué obtenemos |
|--------|----------|---------------|
| USGS Earthquake | `earthquake.usgs.gov/.../summary/all_day.geojson` | Eventos sísmicos con coordenadas y magnitud |
| NOAA SWPC | `services.swpc.noaa.gov/products/solar-wind/plasma-2-hour.json` | Velocidad y densidad del viento solar |
| NOAA SWPC | `services.swpc.noaa.gov/products/noaa-planetary-k-index.json` | Índice Kp planetario |
| NASA DONKI | `api.nasa.gov/DONKI/FLR` y `/CME` | Solar flares y eyecciones de masa coronal |
| Where the ISS at? | `api.wheretheiss.at/v1/satellites/25544` | Coordenadas, altitud y velocidad de la ISS |

Toda la información se proyecta en `app/services/normalize.ts` sobre un
esquema unificado `Signal { id, timestamp, source, signal, value, unit,
confidence, metadata }`.

## Estructura

```
app/
├── components/
│   ├── layout/        — Navbar, Footer, ParticlesBg (canvas estrellas)
│   ├── ui/            — Card, KpiCard, DidYouKnow, ClientOnly
│   └── visualizations/— EarthquakeMap, IssTracker, SolarWindChart,
│                        KpGauge, DonkiTimeline, SolarEarth3D
├── i18n/              — Diccionarios EN/ES + Provider
├── lib/               — session.server.ts (auth), queryClient.ts
├── services/          — *.server.ts wrappers por fuente
├── routes/
│   ├── layouts/       — locale-layout, protected-layout
│   ├── api.*.tsx      — resource routes JSON para React Query
│   └── *.tsx          — páginas
├── app.css            — Tailwind v4 + tema cyberpunk
├── root.tsx
└── routes.ts
docs/
├── plans/             — plan-aggregator.md
└── reports/           — yyyy-mm-dd-fase.md
```

## Ejecutar en local

```bash
npm install
cp .env.example .env  # rellena SESSION_SECRET
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) — redirige a `/en` o
`/es` según `Accept-Language`.

### Cuenta demo

```
Email:    demo@helios.deck
Password: demo123
```

(El registro es libre — los usuarios viven en memoria del servidor.)

## Build + producción

```bash
npm run build
npm run start
```

## Despliegue

Recomendado: **Vercel** con el adapter de React Router. El proyecto
también funciona en Railway o Render sin cambios (Dockerfile incluido).

## Características destacadas

- **i18n bilingüe sin recarga**: el switcher en el navbar usa
  `Link prefetch="intent"` con la misma ruta en el otro idioma.
- **Auth Track B**: `createCookieSessionStorage` con cookie firmada
  httpOnly, `requireUser(request, locale)` como guard server-side y
  redirección con `?from=` tras login.
- **React Query con polling**: `/iss` refresca cada 5 s, `/solar` cada
  60 s, terremotos cada 60 s. Cache keys dinámicas por filtro
  (`["quakes", range]`).
- **Mapa Leaflet con trail**: la ISS dibuja una polilínea con las
  últimas 50 posiciones, y el mapa hace `flyTo` suave al recibir un
  punto nuevo.
- **Escena 3D Sol-Tierra**: pequeña demo decorativa en la landing con
  rotación, OrbitControls y `Stars` de drei.
- **Gauge animado del Kp**: SVG con `strokeDashoffset` animado por
  Framer Motion.
- **Cards "Did you know?"**: divulgación en cada sección.
- **Tema cyberpunk**: glass, neón y filtro CSS sobre los tiles de
  Leaflet para encajarlos con el modo oscuro.

## Higiene de secretos

- `.env` está en `.gitignore`.
- `.env.example` lista las variables sin valores reales.
- `SESSION_SECRET` se firma con `createCookieSessionStorage`; nunca se
  expone al cliente.
- `NASA_API_KEY` se usa solo en `*.server.ts`, que Vite excluye del
  bundle cliente automáticamente (sufijo `.server`).

## AI assistance disclosure

Este proyecto se ha desarrollado en *pair-programming* con **Claude
(Opus 4.7)** durante una única sesión intensiva el 11/05/2026. La IA
ayudó con:

- Scaffolding de los servicios API y las funciones `normalize`.
- Generación inicial del tema cyberpunk en `app.css`.
- Tipos de `IssTracker` y `EarthquakeMap` para casar `react-leaflet 5`
  con React 19 (los tipos oficiales están parcialmente rotos en esa
  combinación).
- Componentes de visualización (`KpGauge`, `DonkiTimeline`,
  `SolarEarth3D`, `ParticlesBg`).
- Estructura de los diccionarios i18n.
- Redacción de los textos "Did you know?".

Todo el código se ha leído, entendido y probado manualmente antes de
darse por terminado. La arquitectura (Track B vs Track A, polling vs
WebSockets, in-memory user store, esquema `Signal`) son decisiones
propias del autor; los planes y los reportes en `docs/` documentan el
porqué.

La responsabilidad sobre el código final es del autor — no se ha
copiado código de terceros sin entender qué hace.
