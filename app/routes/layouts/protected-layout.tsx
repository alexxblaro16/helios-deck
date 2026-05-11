import { Outlet } from "react-router";
import type { Route } from "./+types/protected-layout";
import { requireUser } from "../../lib/session.server";
import { resolveLocale } from "../../i18n";

// Guard server-side: si no hay sesion, redirige a /:locale/login?from=...
export async function loader({ request, params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const user = await requireUser(request, locale);
  return {
    user: { id: user.id, email: user.email, name: user.name },
  };
}

export default function ProtectedLayout() {
  return <Outlet />;
}
