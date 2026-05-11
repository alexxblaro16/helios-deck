import type { Route } from "./+types/api.solar";
import { fetchSolarWind, fetchKp } from "../services/noaa.server";

export async function loader(_args: Route.LoaderArgs) {
  try {
    const [wind, kp] = await Promise.all([fetchSolarWind(), fetchKp()]);
    return Response.json(
      { wind, kp },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  } catch (e) {
    return Response.json(
      { error: (e as Error).message },
      { status: 502 },
    );
  }
}
