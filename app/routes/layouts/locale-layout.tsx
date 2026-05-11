import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/locale-layout";
import {
  I18nProvider,
  resolveLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from "../../i18n";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/layout/Footer";
import { ParticlesBg } from "../../components/layout/ParticlesBg";
import { getUser } from "../../lib/session.server";
import { ThemeProvider } from "../../lib/theme";

export async function loader({ params, request }: Route.LoaderArgs) {
  // Si el locale del URL no es valido, redirigimos al default
  const raw = params.locale ?? "";
  if (!SUPPORTED_LOCALES.includes(raw as Locale)) {
    throw redirect("/en");
  }
  const locale = raw as Locale;
  const user = await getUser(request);
  return {
    locale,
    user: user
      ? { id: user.id, email: user.email, name: user.name }
      : null,
  };
}

export default function LocaleLayout({ loaderData }: Route.ComponentProps) {
  const { locale, user } = loaderData;
  return (
    <I18nProvider locale={locale}>
      <ThemeProvider>
        <ParticlesBg />
        <div className="relative flex min-h-screen flex-col">
          <Navbar locale={locale} user={user} />
          <main className="flex-1 relative z-10">
            <Outlet />
          </main>
          <Footer />
        </div>
      </ThemeProvider>
    </I18nProvider>
  );
}
