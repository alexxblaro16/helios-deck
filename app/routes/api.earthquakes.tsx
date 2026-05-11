import type { Route } from "./+types/api.earthquakes";
import { fetchQuakes } from "../services/usgs.server";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const range = (url.searchParams.get("range") ?? "day") as
    | "hour"
    | "day"
    | "week"
    | "big_month";
  try {
    const quakes = await fetchQuakes(range);
    return Response.json(quakes, {
      headers: { "Cache-Control": "public, max-age=30" },
    });
  } catch (e) {
    return Response.json(
      { error: (e as Error).message },
      { status: 502 },
    );
  }
}
