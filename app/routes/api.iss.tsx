import type { Route } from "./+types/api.iss";
import { fetchISS } from "../services/iss.server";

// Resource route: devuelve JSON con la ultima posicion de la ISS.
// React Query la consume con polling desde el cliente.
export async function loader(_args: Route.LoaderArgs) {
  try {
    const pos = await fetchISS();
    return Response.json(pos, {
      headers: { "Cache-Control": "public, max-age=2" },
    });
  } catch (e) {
    return Response.json(
      { error: (e as Error).message },
      { status: 502 },
    );
  }
}
