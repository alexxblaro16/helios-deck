import { Link, NavLink, useLocation } from "react-router";
import { motion } from "framer-motion";
import { useI18n, type Locale } from "../../i18n";
import { ThemeSelector } from "./ThemeSelector";

type Props = {
  locale: Locale;
  user: { id: string; email: string; name: string } | null;
};

export function Navbar({ locale, user }: Props) {
  const { t } = useI18n();
  const location = useLocation();

  // Construye el equivalente a la URL actual en el otro idioma
  const otherLocale: Locale = locale === "en" ? "es" : "en";
  const switchPath = (() => {
    // /:locale -> /:otherLocale, manteniendo el resto del path
    const parts = location.pathname.split("/");
    if (parts[1] === "en" || parts[1] === "es") {
      parts[1] = otherLocale;
      return parts.join("/") + location.search;
    }
    return `/${otherLocale}`;
  })();

  const linkBase =
    "px-3 py-2 rounded-md text-sm font-medium transition-colors";
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `${linkBase} ${
      isActive
        ? "text-glow-cyan"
        : "text-gray-300 hover:text-white hover:bg-white/5"
    }`;

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-space-950/70 border-b border-white/5">
      <nav className="container mx-auto flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link to={`/${locale}`} className="flex items-center gap-2 group">
          <motion.span
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            className="text-2xl"
            aria-hidden
          >
            🛰️
          </motion.span>
          <span className="font-bold tracking-wider text-glow-cyan">
            {t.appName}
          </span>
        </Link>

        {/* Links de navegacion */}
        <div className="hidden md:flex items-center gap-1">
          <NavLink to={`/${locale}`} end className={linkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to={`/${locale}/earthquakes`} className={linkClass}>
            {t.nav.earthquakes}
          </NavLink>
          <NavLink to={`/${locale}/solar`} className={linkClass}>
            {t.nav.solar}
          </NavLink>
          <NavLink to={`/${locale}/iss`} className={linkClass}>
            {t.nav.iss}
          </NavLink>
          <NavLink to={`/${locale}/dashboard`} className={linkClass}>
            {t.nav.dashboard}
          </NavLink>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-2">
          {/* Selector de tema planetario (oculto en mobile pequeno) */}
          <div className="hidden lg:flex items-center mr-1 pr-2 border-r border-white/10">
            <ThemeSelector />
          </div>
          {/* Language switcher: cambia URL sin recargar */}
          <Link
            to={switchPath}
            className="text-xs font-mono uppercase tracking-widest border border-white/15 rounded-md px-2 py-1 hover:border-saber-blue/60 hover:text-saber-blue transition-colors"
            aria-label={t.nav.language}
            prefetch="intent"
          >
            {otherLocale}
          </Link>
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs text-gray-400">
                {t.auth.loggedInAs}{" "}
                <span className="text-saber-blue">{user.name}</span>
              </span>
              <form method="post" action={`/${locale}/logout`}>
                <button type="submit" className="btn-outline-neon">
                  {t.nav.logout}
                </button>
              </form>
            </div>
          ) : (
            <>
              <Link
                to={`/${locale}/login`}
                className="btn-outline-neon hidden sm:inline-flex"
              >
                {t.nav.login}
              </Link>
              <Link to={`/${locale}/register`} className="btn-neon">
                {t.nav.register}
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Mobile links (siempre debajo) */}
      <div className="md:hidden border-t border-white/5">
        <div className="container mx-auto flex overflow-x-auto gap-1 px-3 py-2 text-sm">
          <NavLink to={`/${locale}`} end className={linkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to={`/${locale}/earthquakes`} className={linkClass}>
            {t.nav.earthquakes}
          </NavLink>
          <NavLink to={`/${locale}/solar`} className={linkClass}>
            {t.nav.solar}
          </NavLink>
          <NavLink to={`/${locale}/iss`} className={linkClass}>
            {t.nav.iss}
          </NavLink>
          <NavLink to={`/${locale}/dashboard`} className={linkClass}>
            {t.nav.dashboard}
          </NavLink>
        </div>
      </div>
    </header>
  );
}
