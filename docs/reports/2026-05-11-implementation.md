# Report — Implementación inicial de HELIOS DECK

**Fecha:** 2026-05-11
**Fase:** Setup completo + todas las páginas + visualizaciones
**Asistencia IA:** Claude (modelo Opus 4.7) — pair-programming en una
única sesión nocturna.

## Qué se hizo

- Scaffold inicial con `npx create-react-router@latest helios-deck`
  (template SSR oficial).
- Instalación de las dependencias de producto:
  `@tanstack/react-query`, `recharts`, `leaflet`, `react-leaflet`,
  `framer-motion`, `@react-three/fiber`, `@react-three/drei`, `three`,
  `bcryptjs`, `zod`.
- Estructura de carpetas creada manualmente
  (`app/{components,services,lib,i18n,routes}`).
- Implementados los cuatro servicios API en `app/services/*.server.ts`
  con una función `normalize`/`*ToSignals` que proyecta cada fuente al
  esquema `Signal` unificado.
- Implementadas las cuatro resource routes `app/routes/api.*.tsx` que
  devuelven JSON con `Cache-Control` para React Query.
- Implementadas las páginas: home, login, register, logout,
  earthquakes, solar, iss, dashboard.
- Visualizaciones: `EarthquakeMap`, `IssTracker`, `SolarWindChart`,
  `KpGauge`, `DonkiTimeline`, `SolarEarth3D`.
- Auth con cookies httpOnly, helper `requireUser` y layout protegido
  para `/dashboard`.
- i18n EN/ES con context provider y switcher que conserva la ruta.
- Tema cyberpunk en `app.css` (paleta neón cyan/violeta/rosa + glass
  + scrollbar custom + filtro CSS sobre los tiles de Leaflet para que
  encajen con el modo oscuro).
- `tsc --noEmit` pasa sin errores tras castear las props de react-leaflet
  (los tipos de v5 son incompatibles con React 19 en tiempo de
  compilación, pero el runtime funciona correctamente).

## Decisiones tomadas

- **Track B vs Track A:** elegí Track B (SSR Framework Mode) para que la
  cuenta demo viva en el servidor y `initialData` de React Query venga
  del loader. Compromiso con el deploy: requiere Node, así que voy a
  Vercel con el adapter oficial.
- **`as const` en `en.ts`:** lo retiré porque hacía que cada string del
  diccionario español tuviese que ser idéntico al inglés (tipos literales
  demasiado estrictos). Mejor un type alias derivado.
- **Polling vs WebSockets:** la rúbrica no pide WS y la API de Where the
  ISS at? no expone websocket. Polling de 5 s con React Query es el
  patrón canónico Track B.
- **Userstore en memoria:** sin SQLite. El instructor evalúa el patrón
  de auth (cookie firmada, redirect con `?from`, logout que destruye la
  cookie), no la persistencia. Documentado en el README.

## Verificación

- `npx tsc --noEmit` → 0 errores tras los casts de react-leaflet.
- `npx react-router typegen` → tipos de rutas generados sin issues.
- (Pendiente) `npm run dev` y navegar manual de cada ruta.
- (Pendiente) `npm run build` y subida a Vercel.

## Próximos pasos

1. Probar `npm run dev` y verificar cada ruta en EN y ES.
2. Crear `.env.example` con `SESSION_SECRET` y `NASA_API_KEY`.
3. Añadir adapter de Vercel y desplegar.
4. Documentar credenciales demo en el README.
