import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes";

// Estructura: redirigimos / a /en, todo lo demas vive bajo /:locale (en/es).
// Las rutas /api/* son resource routes que devuelven JSON al cliente (React Query).
export default [
  index("routes/root-redirect.tsx"),
  route("api/healthz", "routes/api.healthz.tsx"),
  route("api/iss", "routes/api.iss.tsx"),
  route("api/earthquakes", "routes/api.earthquakes.tsx"),
  route("api/solar", "routes/api.solar.tsx"),
  route("api/donki", "routes/api.donki.tsx"),
  ...prefix(":locale", [
    layout("routes/layouts/locale-layout.tsx", [
      index("routes/home.tsx"),
      route("login", "routes/login.tsx"),
      route("register", "routes/register.tsx"),
      route("logout", "routes/logout.tsx"),
      route("earthquakes", "routes/earthquakes.tsx"),
      route("solar", "routes/solar.tsx"),
      route("iss", "routes/iss.tsx"),
      layout("routes/layouts/protected-layout.tsx", [
        route("dashboard", "routes/dashboard.tsx"),
      ]),
    ]),
  ]),
] satisfies RouteConfig;
