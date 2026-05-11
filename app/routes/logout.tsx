import { redirect } from "react-router";
import type { Route } from "./+types/logout";
import { logout } from "../lib/session.server";
import { resolveLocale } from "../i18n";

// Logout via POST; si entra alguien por GET, devolvemos al home.
export async function action({ request, params }: Route.ActionArgs) {
  const locale = resolveLocale(params.locale);
  return logout(request, locale);
}

export async function loader({ params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  return redirect(`/${locale}`);
}

export default function Logout() {
  return null;
}
