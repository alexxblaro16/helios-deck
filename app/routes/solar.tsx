import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/solar";
import { useI18n, resolveLocale } from "../i18n";
import {
  fetchSolarWind,
  fetchKp,
  type SolarWindPoint,
  type KpPoint,
} from "../services/noaa.server";
import {
  fetchSolarFlares,
  fetchCMEs,
  type SolarFlare,
  type CME,
} from "../services/nasa.server";
import { Card } from "../components/ui/Card";
import { KpiCard } from "../components/ui/KpiCard";
import { DidYouKnow } from "../components/ui/DidYouKnow";
import { SolarWindChart } from "../components/visualizations/SolarWindChart";
import { KpGauge } from "../components/visualizations/KpGauge";
import { DonkiTimeline } from "../components/visualizations/DonkiTimeline";

export async function loader({ params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const [windR, kpR, flareR, cmeR] = await Promise.allSettled([
    fetchSolarWind(),
    fetchKp(),
    fetchSolarFlares(30),
    fetchCMEs(30),
  ]);
  return {
    locale,
    wind: windR.status === "fulfilled" ? windR.value : ([] as SolarWindPoint[]),
    kp: kpR.status === "fulfilled" ? kpR.value : ([] as KpPoint[]),
    flares:
      flareR.status === "fulfilled" ? flareR.value : ([] as SolarFlare[]),
    cmes: cmeR.status === "fulfilled" ? cmeR.value : ([] as CME[]),
  };
}

export default function Solar({ loaderData }: Route.ComponentProps) {
  const { t } = useI18n();

  // useQuery refresca viento + Kp cada minuto sin recargar pagina
  const { data: solar } = useQuery({
    queryKey: ["solar", "wind+kp"],
    queryFn: async () => {
      const res = await fetch("/api/solar");
      if (!res.ok) throw new Error("API failed");
      return res.json() as Promise<{ wind: SolarWindPoint[]; kp: KpPoint[] }>;
    },
    initialData: { wind: loaderData.wind, kp: loaderData.kp },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });

  const wind = solar?.wind ?? loaderData.wind;
  const kp = solar?.kp ?? loaderData.kp;
  const lastWind = wind[wind.length - 1];
  const lastKp = kp[kp.length - 1]?.kp ?? 0;

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-6">
        <p className="text-xs uppercase tracking-widest text-amber-300 font-mono">
          NOAA SWPC + NASA DONKI · live
        </p>
        <h1 className="text-4xl font-extrabold text-glow-violet mt-1">
          {t.nav.solar}
        </h1>
      </header>

      <div className="grid lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label={t.common.speed}
          value={lastWind?.speed.toFixed(0) ?? "—"}
          unit="km/s"
          glow="amber"
          live
        />
        <KpiCard
          label={t.common.density}
          value={lastWind?.density.toFixed(2) ?? "—"}
          unit="p/cm³"
          glow="violet"
          live
          delay={0.05}
        />
        <KpiCard
          label={t.common.kpIndex}
          value={lastKp.toFixed(1)}
          glow={lastKp >= 5 ? "pink" : "emerald"}
          live
          delay={0.1}
        />
        <KpiCard
          label="Events (30d)"
          value={loaderData.flares.length + loaderData.cmes.length}
          glow="cyan"
          delay={0.15}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        <Card
          title="Solar wind · last 2h"
          subtitle="Speed and density from NOAA SWPC"
          className="lg:col-span-2"
          accent="cyan"
        >
          <SolarWindChart data={wind} />
        </Card>
        <Card title={t.common.kpIndex} subtitle="Geomagnetic activity" accent="amber">
          <KpGauge kp={lastKp} />
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <Card
          title={t.dashboard.donkiNow}
          subtitle="Last 30 days · NASA DONKI"
          accent="violet"
          className="md:col-span-2"
        >
          <DonkiTimeline flares={loaderData.flares} cmes={loaderData.cmes} />
        </Card>
        <DidYouKnow title={t.facts.solarTitle} icon="☀️">
          {t.facts.solarBody}
        </DidYouKnow>
      </div>
    </div>
  );
}
