import { useQuery } from "@tanstack/react-query";
import { Link, useRevalidator } from "react-router";
import { motion } from "framer-motion";
import type { Route } from "./+types/dashboard";
import { useI18n, resolveLocale } from "../i18n";
import { requireUser } from "../lib/session.server";
import { fetchQuakes, type Quake } from "../services/usgs.server";
import { fetchSolarWind, fetchKp } from "../services/noaa.server";
import { fetchISS, type IssPosition } from "../services/iss.server";
import { Card } from "../components/ui/Card";
import { KpiCard } from "../components/ui/KpiCard";
import { DidYouKnow } from "../components/ui/DidYouKnow";
import { clientLazy } from "../components/ui/ClientOnly";
import { SolarWindChart } from "../components/visualizations/SolarWindChart";
import { KpGauge } from "../components/visualizations/KpGauge";

const EarthquakeMap = clientLazy<{ quakes: Quake[]; height?: number }>(
  () => import("../components/visualizations/EarthquakeMap"),
);

export async function loader({ request, params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const user = await requireUser(request, locale);

  // Fetch en paralelo, toleramos fallos
  const [qR, wR, kR, iR] = await Promise.allSettled([
    fetchQuakes("day"),
    fetchSolarWind(),
    fetchKp(),
    fetchISS(),
  ]);
  return {
    locale,
    user: { name: user.name, email: user.email },
    quakes: qR.status === "fulfilled" ? qR.value : [],
    wind: wR.status === "fulfilled" ? wR.value : [],
    kp: kR.status === "fulfilled" ? kR.value : [],
    iss: iR.status === "fulfilled" ? iR.value : null,
  };
}

export default function Dashboard({ loaderData }: Route.ComponentProps) {
  const { t, locale } = useI18n();
  const revalidator = useRevalidator();

  // Polling ISS cada 5s (refresca solo el widget, no recarga la pagina)
  const { data: iss } = useQuery({
    queryKey: ["iss", "dashboard"],
    queryFn: async (): Promise<IssPosition> => {
      const res = await fetch("/api/iss");
      if (!res.ok) throw new Error("API failed");
      return res.json();
    },
    initialData: loaderData.iss ?? undefined,
    refetchInterval: 5000,
  });

  // useQuery con cache key diferente para terremotos top
  const { data: topQuakes } = useQuery({
    queryKey: ["quakes", "top-day"],
    queryFn: async (): Promise<Quake[]> => {
      const res = await fetch("/api/earthquakes?range=day");
      if (!res.ok) throw new Error("API failed");
      const all = (await res.json()) as Quake[];
      return [...all].sort((a, b) => b.mag - a.mag).slice(0, 6);
    },
    initialData: [...loaderData.quakes]
      .sort((a, b) => b.mag - a.mag)
      .slice(0, 6),
    staleTime: 60 * 1000,
    refetchInterval: 2 * 60 * 1000,
  });

  const lastWind = loaderData.wind[loaderData.wind.length - 1];
  const lastKp = loaderData.kp[loaderData.kp.length - 1]?.kp ?? 0;

  return (
    <div className="container mx-auto px-4 py-10">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-3 mb-8"
      >
        <div>
          <p className="text-xs uppercase tracking-widest text-saber-blue font-mono">
            {t.auth.welcomeBack}, {loaderData.user.name}
          </p>
          <h1 className="text-4xl font-extrabold text-glow-cyan mt-1">
            {t.dashboard.title}
          </h1>
          <p className="text-gray-400 mt-1">{t.dashboard.subtitle}</p>
        </div>
        <button
          onClick={() => revalidator.revalidate()}
          className="btn-outline-neon"
          disabled={revalidator.state === "loading"}
        >
          {revalidator.state === "loading"
            ? t.common.loading
            : t.dashboard.refreshNow}
        </button>
      </motion.header>

      {/* KPI overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label={t.nav.earthquakes}
          value={loaderData.quakes.length}
          unit="24h"
          glow="cyan"
        />
        <KpiCard
          label={t.common.speed}
          value={lastWind?.speed.toFixed(0) ?? "—"}
          unit="km/s"
          glow="amber"
          live
          delay={0.05}
        />
        <KpiCard
          label={t.common.kpIndex}
          value={lastKp.toFixed(1)}
          glow={lastKp >= 5 ? "pink" : "emerald"}
          delay={0.1}
        />
        <KpiCard
          label={t.common.altitude + " (ISS)"}
          value={iss?.altitudeKm.toFixed(0) ?? "—"}
          unit="km"
          glow="violet"
          live
          delay={0.15}
        />
      </div>

      {/* Fila 1: viento solar + Kp */}
      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        <Card
          title={t.dashboard.solarWindNow}
          subtitle="NOAA SWPC plasma — 2h"
          className="lg:col-span-2"
          accent="cyan"
        >
          <SolarWindChart data={loaderData.wind} height={260} />
        </Card>
        <Card title={t.common.kpIndex} accent="amber">
          <KpGauge kp={lastKp} />
        </Card>
      </div>

      {/* Fila 2: mapa terremotos + top */}
      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        <Card
          title={t.dashboard.latestQuakes}
          subtitle="USGS · live feed"
          className="lg:col-span-2"
          accent="violet"
        >
          <EarthquakeMap
            quakes={loaderData.quakes}
            height={400}
            fallback={
              <div
                className="rounded-xl bg-space-900 border border-white/10 skeleton"
                style={{ height: 400 }}
              />
            }
          />
        </Card>
        <Card title="Top events" accent="pink">
          <ul className="divide-y divide-white/5">
            {(topQuakes ?? []).map((q) => (
              <li
                key={q.id}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-mono text-lg text-glow-pink shrink-0">
                  M{q.mag.toFixed(1)}
                </span>
                <div className="flex-1 px-3 min-w-0">
                  <p className="truncate text-sm text-gray-200">{q.place}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(q.time).toLocaleTimeString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="pt-3 text-right">
            <Link
              to={`/${locale}/earthquakes`}
              className="text-saber-blue text-sm hover:underline"
              prefetch="intent"
            >
              {t.dashboard.seeMore} →
            </Link>
          </div>
        </Card>
      </div>

      {/* Fila 3: ISS + did you know */}
      <div className="grid md:grid-cols-3 gap-5">
        <Card title={t.dashboard.issNow} accent="emerald">
          <ul className="text-sm space-y-1.5 text-gray-300">
            <li>
              {t.common.latitude}:{" "}
              <span className="text-saber-blue font-mono">
                {iss?.lat.toFixed(3) ?? "—"}
              </span>
            </li>
            <li>
              {t.common.longitude}:{" "}
              <span className="text-saber-blue font-mono">
                {iss?.lng.toFixed(3) ?? "—"}
              </span>
            </li>
            <li>
              {t.common.speed}:{" "}
              <span className="text-saber-blue font-mono">
                {iss?.velocityKmh.toFixed(0) ?? "—"} km/h
              </span>
            </li>
            <li>
              Visibility:{" "}
              <span className="text-saber-blue">{iss?.visibility ?? "—"}</span>
            </li>
          </ul>
          <div className="pt-3 text-right">
            <Link
              to={`/${locale}/iss`}
              className="text-saber-blue text-sm hover:underline"
              prefetch="intent"
            >
              {t.dashboard.seeMore} →
            </Link>
          </div>
        </Card>
        <DidYouKnow title={t.facts.donkiTitle} icon="💫">
          {t.facts.donkiBody}
        </DidYouKnow>
        <DidYouKnow title={t.facts.issTitle} icon="🌌">
          {t.facts.issBody}
        </DidYouKnow>
      </div>
    </div>
  );
}
