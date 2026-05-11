import { redirect } from "react-router";
import type { Route } from "./+types/root-redirect";

// Redirige / al locale por defecto (en).
// Si en el futuro queremos detectar Accept-Language, se hace aqui.
export async function loader({ request }: Route.LoaderArgs) {
  const accept = request.headers.get("accept-language") ?? "";
  const prefersEs = accept.toLowerCase().includes("es");
  return redirect(prefersEs ? "/es" : "/en");
}

export default function RootRedirect() {
  return null;
}
