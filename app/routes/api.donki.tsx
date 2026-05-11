import type { Route } from "./+types/api.donki";
import { fetchSolarFlares, fetchCMEs } from "../services/nasa.server";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const daysBack = Number(url.searchParams.get("days") ?? "30");
  try {
    const [flares, cmes] = await Promise.all([
      fetchSolarFlares(daysBack),
      fetchCMEs(daysBack),
    ]);
    return Response.json(
      { flares, cmes },
      { headers: { "Cache-Control": "public, max-age=300" } },
    );
  } catch (e) {
    return Response.json(
      { error: (e as Error).message },
      { status: 502 },
    );
  }
}
