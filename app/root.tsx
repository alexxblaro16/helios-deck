import { useState } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";

import type { Route } from "./+types/root";
import "./app.css";
import { getQueryClient } from "./lib/queryClient";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap",
  },
  // Estilos Leaflet (necesarios para que el mapa renderice bien)
  {
    rel: "stylesheet",
    href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  },
];

export const meta: Route.MetaFunction = () => [
  { title: "HELIOS DECK · Live geophysical aggregator" },
  {
    name: "description",
    content:
      "Real-time dashboard aggregating USGS, NOAA SWPC, NASA DONKI and Open Notify data.",
  },
  { property: "og:title", content: "HELIOS DECK" },
  {
    property: "og:description",
    content: "Earth, Sun and orbit in real time.",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  // Un QueryClient por request en SSR, uno por sesion en cliente
  const [queryClient] = useState(() => getQueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="container mx-auto pt-16 p-4">
      <div className="glass rounded-xl p-8 max-w-xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-glow-pink mb-2">{message}</h1>
        <p className="text-gray-300 mb-6">{details}</p>
        <a href="/en" className="btn-outline-neon">
          Back home
        </a>
        {stack && (
          <pre className="mt-6 w-full p-4 overflow-x-auto text-xs text-left bg-black/50 rounded">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
