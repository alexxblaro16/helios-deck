import type { Route } from "./+types/api.healthz";

/**
 * Health check endpoint.
 *
 * Util para plataformas como Render o Railway que duermen los servicios
 * tras inactividad: un cron externo apunta aqui para mantenerlos vivos.
 * Tambien lo usan monitores de uptime.
 */
export async function loader(_args: Route.LoaderArgs) {
  return Response.json(
    {
      status: "ok",
      service: "helios-deck",
      version: 1,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
