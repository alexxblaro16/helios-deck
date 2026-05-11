import { useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import type { Route } from "./+types/home";
import { useI18n, resolveLocale } from "../i18n";
import { fetchQuakes } from "../services/usgs.server";
import { fetchSolarWind } from "../services/noaa.server";
import { fetchISS } from "../services/iss.server";
import { KpiCard } from "../components/ui/KpiCard";
import { clientLazy } from "../components/ui/ClientOnly";
import { PlanetInfoPanel } from "../components/visualizations/PlanetInfoPanel";
import { PLANETS, SUN, getBodyById, type BodyId } from "../data/planets";

// Carga 3D solo en cliente (three usa WebGL)
const SolarSystem3D = clientLazy<{
  selectedId: BodyId | null;
  onSelect: (id: BodyId | null) => void;
}>(() => import("../components/visualizations/SolarEarth3D"));

export async function loader({ params }: Route.LoaderArgs) {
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
  const [selectedId, setSelectedId] = useState<BodyId | null>(null);
  const selectedBody = selectedId ? getBodyById(selectedId) ?? null : null;

  const sections = [
    {
      to: `/${locale}/earthquakes`,
      title: t.nav.earthquakes,
      desc: t.landing.sectionEarthquakesDesc,
      glow: "from-saber-blue/40 to-saber-purple/0",
      icon: "🌍",
    },
    {
      to: `/${locale}/solar`,
      title: t.nav.solar,
      desc: t.landing.sectionSolarDesc,
      glow: "from-imperial/40 to-saber-red/0",
      icon: "☀️",
    },
    {
      to: `/${locale}/iss`,
      title: t.nav.iss,
      desc: t.landing.sectionIssDesc,
      glow: "from-saber-green/40 to-saber-blue/0",
      icon: "🛰️",
    },
    {
      to: `/${locale}/dashboard`,
      title: t.nav.dashboard,
      desc: t.landing.sectionDashboardDesc,
      glow: "from-saber-purple/40 to-saber-red/0",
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
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-saber-blue/40 bg-saber-blue/5 text-xs font-mono uppercase tracking-widest text-saber-blue"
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
            <Link to={`/${locale}/earthquakes`} className="btn-outline-neon">
              {t.landing.ctaEarthquakes}
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-xs text-gray-500 font-mono"
          >
            ↗ {locale === "es"
              ? "Haz click en un planeta para explorarlo"
              : "Click on any planet to explore it"}
          </motion.p>
        </div>

        {/* Sistema solar 3D interactivo */}
        <SolarSystem3D
          selectedId={selectedId}
          onSelect={setSelectedId}
          fallback={
            <div className="w-full h-[480px] rounded-2xl border border-saber-purple/30 bg-space-900 skeleton" />
          }
        />
      </section>

      {/* PANEL DE INFO — sticky lateral al hero cuando hay seleccion */}
      <AnimatePresence>
        {selectedBody && (
          <motion.section
            key="planet-panel"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-5 gap-5 mb-12"
          >
            <div className="md:col-span-2">
              <PlanetInfoPanel
                body={selectedBody}
                onClose={() => setSelectedId(null)}
                onSelectBody={setSelectedId}
              />
            </div>
            <div className="md:col-span-3 glass rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-3">
                {locale === "es" ? "Navegación rápida" : "Quick navigation"}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[
                  { id: "sun" as BodyId, data: SUN, label: "0 AU" },
                  ...PLANETS.map((p) => ({
                    id: p.id as BodyId,
                    data: p,
                    label: `${p.facts.distanceAuFromSun} AU`,
                  })),
                ].slice(0, 9).map((b) => {
                  const sel = b.id === selectedId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedId(b.id)}
                      className="rounded-lg p-2 text-center transition-all"
                      style={{
                        background: sel
                          ? `${b.data.theme.primary}22`
                          : "rgba(255,255,255,0.02)",
                        border: `1px solid ${sel ? b.data.theme.primary + "88" : "rgba(255,255,255,0.06)"}`,
                        boxShadow: sel ? `0 0 16px ${b.data.theme.glow}` : "none",
                      }}
                    >
                      <span
                        className="block w-7 h-7 mx-auto rounded-full mb-1"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${b.data.theme.secondary} 0%, ${b.data.theme.primary} 55%, ${b.data.theme.background} 100%)`,
                          boxShadow: sel
                            ? `0 0 10px ${b.data.theme.glow}`
                            : `0 0 4px ${b.data.theme.glow}`,
                        }}
                      />
                      <span
                        className="block text-[11px] font-mono"
                        style={{
                          color: sel ? b.data.theme.primary : "#cbd5e1",
                        }}
                      >
                        {b.data.name[locale]}
                      </span>
                      <span className="block text-[9px] text-gray-500 mt-0.5">
                        {b.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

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
            value={stats.solarWind != null ? stats.solarWind.toFixed(0) : "—"}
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
                    <h3 className="text-xl font-bold text-white group-hover:text-saber-blue transition-colors">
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
