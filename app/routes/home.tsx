import { Link } from "react-router";
import { motion } from "framer-motion";
import type { Route } from "./+types/home";
import { useI18n, resolveLocale } from "../i18n";
import { fetchQuakes } from "../services/usgs.server";
import { fetchSolarWind } from "../services/noaa.server";
import { fetchISS } from "../services/iss.server";
import { KpiCard } from "../components/ui/KpiCard";
import { Card } from "../components/ui/Card";
import { clientLazy } from "../components/ui/ClientOnly";

// Carga 3D solo en cliente (three usa WebGL)
const SolarEarth3D = clientLazy<Record<string, unknown>>(
  () => import("../components/visualizations/SolarEarth3D"),
);

export async function loader({ params }: Route.LoaderArgs) {
  // En la landing fetcheamos en paralelo y toleramos fallos individuales.
  const locale = resolveLocale(params.locale);
  const [quakesRes, windRes, issRes] = await Promise.allSettled([
    fetchQuakes("day"),
    fetchSolarWind(),
    fetchISS(),
  ]);

  const quakes = quakesRes.status === "fulfilled" ? quakesRes.value : [];
  const wind = windRes.status === "fulfilled" ? windRes.value : [];
  const iss = issRes.status === "fulfilled" ? issRes.value : null;

  const big = quakes.filter((q) => q.mag >= 5).length;
  const latestSpeed = wind.length ? wind[wind.length - 1].speed : null;

  return {
    locale,
    stats: {
      quakes24h: quakes.length,
      bigQuakes: big,
      solarWind: latestSpeed,
      issAlt: iss?.altitudeKm ?? null,
    },
  };
}

export const meta: Route.MetaFunction = ({ data }) => [
  {
    title: data
      ? `HELIOS DECK · ${(data as any).stats.quakes24h} quakes / 24h`
      : "HELIOS DECK",
  },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const { t, locale } = useI18n();
  const { stats } = loaderData;

  const sections = [
    {
      to: `/${locale}/earthquakes`,
      title: t.nav.earthquakes,
      desc: t.landing.sectionEarthquakesDesc,
      glow: "from-cyan-400/40 to-violet-500/0",
      icon: "🌍",
    },
    {
      to: `/${locale}/solar`,
      title: t.nav.solar,
      desc: t.landing.sectionSolarDesc,
      glow: "from-amber-400/40 to-pink-500/0",
      icon: "☀️",
    },
    {
      to: `/${locale}/iss`,
      title: t.nav.iss,
      desc: t.landing.sectionIssDesc,
      glow: "from-emerald-400/40 to-cyan-400/0",
      icon: "🛰️",
    },
    {
      to: `/${locale}/dashboard`,
      title: t.nav.dashboard,
      desc: t.landing.sectionDashboardDesc,
      glow: "from-violet-500/40 to-pink-500/0",
      icon: "🧭",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      {/* HERO */}
      <section className="grid md:grid-cols-2 gap-10 items-center py-10">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-400/40 bg-cyan-400/5 text-xs font-mono uppercase tracking-widest text-cyan-300"
          >
            <span className="live-dot" />
            {t.landing.heroBadge}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="mt-5 text-5xl md:text-6xl font-extrabold leading-tight tracking-tight"
          >
            {t.landing.heroTitle}{" "}
            <span className="text-glow-cyan">
              {t.landing.heroTitleAccent}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="mt-5 text-lg text-gray-300 max-w-prose"
          >
            {t.landing.heroSubtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25 }}
            className="mt-7 flex flex-wrap gap-3"
          >
            <Link to={`/${locale}/dashboard`} className="btn-neon">
              {t.landing.ctaExplore} →
            </Link>
            <Link
              to={`/${locale}/earthquakes`}
              className="btn-outline-neon"
            >
              {t.landing.ctaEarthquakes}
            </Link>
          </motion.div>
        </div>

        {/* 3D Sol-Tierra */}
        <SolarEarth3D
          fallback={
            <div className="w-full h-[420px] rounded-2xl border border-violet-500/30 bg-space-900 skeleton" />
          }
        />
      </section>

      {/* STATS */}
      <section className="mt-12">
        <h2 className="text-sm uppercase tracking-widest text-gray-400 mb-4">
          {t.landing.statsTitle}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label={t.landing.statQuakes24h}
            value={stats.quakes24h ?? "—"}
            glow="cyan"
            delay={0}
            live
          />
          <KpiCard
            label={t.landing.statBigQuakes}
            value={stats.bigQuakes ?? "—"}
            glow="pink"
            delay={0.05}
          />
          <KpiCard
            label={t.landing.statSolarWind}
            value={
              stats.solarWind != null ? stats.solarWind.toFixed(0) : "—"
            }
            unit="km/s"
            glow="amber"
            delay={0.1}
            live
          />
          <KpiCard
            label={t.landing.statIssAlt}
            value={stats.issAlt != null ? stats.issAlt.toFixed(0) : "—"}
            unit="km"
            glow="emerald"
            delay={0.15}
            live
          />
        </div>
      </section>

      {/* SECCIONES */}
      <section className="mt-16">
        <h2 className="text-sm uppercase tracking-widest text-gray-400 mb-4">
          {t.landing.sectionsTitle}
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          {sections.map((s, i) => (
            <motion.div
              key={s.to}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
            >
              <Link
                to={s.to}
                className="block glass rounded-2xl p-6 relative overflow-hidden group hover:translate-y-[-2px] transition-transform"
                prefetch="intent"
              >
                <div
                  className={`pointer-events-none absolute -top-20 -right-10 w-56 h-56 rounded-full blur-3xl opacity-50 bg-gradient-to-br ${s.glow}`}
                />
                <div className="flex items-start gap-4 relative">
                  <span className="text-4xl">{s.icon}</span>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {s.title}
                    </h3>
                    <p className="text-gray-300 mt-1">{s.desc}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
