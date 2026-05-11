import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { Route } from "./+types/earthquakes";
import { useI18n, resolveLocale } from "../i18n";
import { fetchQuakes, type Quake } from "../services/usgs.server";
import { Card } from "../components/ui/Card";
import { KpiCard } from "../components/ui/KpiCard";
import { clientLazy } from "../components/ui/ClientOnly";
import { DidYouKnow } from "../components/ui/DidYouKnow";
import { EarthquakeList } from "../components/visualizations/EarthquakeList";
import { MagnitudeHistogram } from "../components/visualizations/MagnitudeHistogram";

const EarthquakeMap = clientLazy<{
  quakes: Quake[];
  height?: number;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}>(() => import("../components/visualizations/EarthquakeMap"));

type Range = "hour" | "day" | "week" | "big_month";

export async function loader({ request, params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const url = new URL(request.url);
  const range = (url.searchParams.get("range") ?? "day") as Range;
  const quakes = await fetchQuakes(range).catch(() => [] as Quake[]);
  return { locale, range, quakes };
}

// Region por hemisferios para filtros visuales
type Region = "all" | "americas" | "europe-africa" | "asia-oceania" | "pacific-ring";
const REGION_LABELS: Record<Region, { en: string; es: string }> = {
  all: { en: "All", es: "Todos" },
  americas: { en: "Americas", es: "Américas" },
  "europe-africa": { en: "Europe & Africa", es: "Europa y África" },
  "asia-oceania": { en: "Asia & Oceania", es: "Asia y Oceanía" },
  "pacific-ring": { en: "Pacific Ring", es: "Cinturón Pacífico" },
};

function inRegion(q: Quake, r: Region): boolean {
  if (r === "all") return true;
  const { lat, lng } = q;
  if (r === "americas") return lng <= -30 && lng >= -180;
  if (r === "europe-africa") return lng > -30 && lng < 60;
  if (r === "asia-oceania") return lng >= 60 && lng <= 180;
  if (r === "pacific-ring") {
    // Cinturón de Fuego del Pacífico, aproximado
    const westPacific = lng >= 120 && lng <= 180 && lat >= -50 && lat <= 60;
    const eastPacific = lng <= -100 && lng >= -180 && lat >= -55 && lat <= 65;
    return westPacific || eastPacific;
  }
  return true;
}

export default function Earthquakes({ loaderData }: Route.ComponentProps) {
  const { t, locale } = useI18n();
  const [range, setRange] = useState<Range>(loaderData.range);
  const [minMag, setMinMag] = useState(0);
  const [region, setRegion] = useState<Region>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // useQuery con cache key dinamica + initialData del loader SSR
  const { data: quakes = [], isFetching, dataUpdatedAt } = useQuery({
    queryKey: ["quakes", range],
    queryFn: async (): Promise<Quake[]> => {
      const res = await fetch(`/api/earthquakes?range=${range}`);
      if (!res.ok) throw new Error("API failed");
      return res.json();
    },
    initialData: range === loaderData.range ? loaderData.quakes : undefined,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });

  const filtered = useMemo(
    () => quakes.filter((q) => q.mag >= minMag && inRegion(q, region)),
    [quakes, minMag, region],
  );

  // Stats agregadas
  const stats = useMemo(() => {
    if (!filtered.length) {
      return {
        total: 0,
        maxMag: 0,
        maxQuake: null as Quake | null,
        avgDepth: 0,
        deepest: 0,
        m5plus: 0,
      };
    }
    const max = filtered.reduce((m, q) => (q.mag > m.mag ? q : m), filtered[0]);
    const avgDepth =
      filtered.reduce((sum, q) => sum + q.depth, 0) / filtered.length;
    const deepest = filtered.reduce((d, q) => Math.max(d, q.depth), 0);
    const m5plus = filtered.filter((q) => q.mag >= 5).length;
    return {
      total: filtered.length,
      maxMag: max.mag,
      maxQuake: max,
      avgDepth,
      deepest,
      m5plus,
    };
  }, [filtered]);

  const updatedSecondsAgo = Math.floor((Date.now() - dataUpdatedAt) / 1000);

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-saber-blue font-mono">
            USGS · live feed
          </p>
          <h1 className="text-4xl font-extrabold text-glow-cyan mt-1">
            {t.nav.earthquakes}
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            {locale === "es"
              ? `Actualizado hace ${updatedSecondsAgo}s · refresco automático cada 60s`
              : `Updated ${updatedSecondsAgo}s ago · auto-refresh every 60s`}
            {isFetching && (
              <span className="ml-2 text-saber-green text-xs">
                ● {locale === "es" ? "sincronizando..." : "syncing..."}
              </span>
            )}
          </p>
        </div>
        {stats.maxQuake && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-xl px-4 py-2 text-right"
            style={{
              borderColor:
                stats.maxMag >= 6
                  ? "#ef4444"
                  : stats.maxMag >= 5
                    ? "#fb923c"
                    : "#fbbf24",
            }}
          >
            <p className="text-[10px] uppercase tracking-widest text-gray-400">
              {locale === "es" ? "Mayor magnitud" : "Largest magnitude"}
            </p>
            <p
              className="text-2xl font-bold font-mono"
              style={{
                color:
                  stats.maxMag >= 6
                    ? "#ef4444"
                    : stats.maxMag >= 5
                      ? "#fb923c"
                      : "#fbbf24",
              }}
            >
              M{stats.maxMag.toFixed(1)}
            </p>
            <p className="text-xs text-gray-300 max-w-[180px] truncate">
              {stats.maxQuake.place}
            </p>
          </motion.div>
        )}
      </header>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <KpiCard
          label={locale === "es" ? "Eventos" : "Events"}
          value={stats.total}
          glow="cyan"
        />
        <KpiCard
          label="M ≥ 5"
          value={stats.m5plus}
          glow={stats.m5plus > 0 ? "pink" : "cyan"}
          delay={0.05}
        />
        <KpiCard
          label={locale === "es" ? "Prof. media" : "Avg depth"}
          value={stats.avgDepth.toFixed(0)}
          unit="km"
          glow="violet"
          delay={0.1}
        />
        <KpiCard
          label={locale === "es" ? "Más profundo" : "Deepest"}
          value={stats.deepest.toFixed(0)}
          unit="km"
          glow="amber"
          delay={0.15}
        />
      </div>

      {/* Filtros */}
      <div className="glass rounded-xl p-4 grid md:grid-cols-3 gap-4 mb-6">
        <label className="block">
          <span className="block text-xs uppercase tracking-widest text-gray-400 mb-1">
            {locale === "es" ? "Rango" : "Range"}
          </span>
          <select
            value={range}
            onChange={(e) => {
              setRange(e.target.value as Range);
              setSelectedId(null);
            }}
            className="w-full rounded-lg bg-space-900/80 border border-white/10 px-3 py-2 outline-none focus:border-saber-blue/70 text-sm"
          >
            <option value="hour">{locale === "es" ? "Última hora" : "Last hour"}</option>
            <option value="day">{t.common.last24h}</option>
            <option value="week">{t.common.last7d}</option>
            <option value="big_month">
              {locale === "es" ? "M≥4.5 · 30 días" : "M≥4.5 · 30 days"}
            </option>
          </select>
        </label>

        <label className="block">
          <span className="block text-xs uppercase tracking-widest text-gray-400 mb-1">
            {t.common.minMagnitude}: <span className="text-saber-blue font-mono">{minMag.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={8}
            step={0.5}
            value={minMag}
            onChange={(e) => setMinMag(Number(e.target.value))}
            className="w-full accent-saber-blue"
          />
        </label>

        <div className="block">
          <span className="block text-xs uppercase tracking-widest text-gray-400 mb-1">
            {locale === "es" ? "Región" : "Region"}
          </span>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(REGION_LABELS) as Region[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className="text-[11px] px-2 py-1 rounded-md transition-colors"
                style={{
                  background:
                    region === r
                      ? "rgba(179,136,255,0.15)"
                      : "rgba(255,255,255,0.04)",
                  border: `1px solid ${
                    region === r ? "rgba(179,136,255,0.6)" : "rgba(255,255,255,0.1)"
                  }`,
                  color: region === r ? "#b388ff" : "#cbd5e1",
                }}
              >
                {REGION_LABELS[r][locale]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mapa + lista lateral */}
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        <div className="lg:col-span-2">
          <Card
            title={`${filtered.length} ${locale === "es" ? "eventos visibles" : "events visible"}`}
            subtitle={
              locale === "es"
                ? "Haz click en un marcador o en la lista de la derecha"
                : "Click any marker or list item to focus"
            }
            accent="violet"
          >
            <EarthquakeMap
              quakes={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
              fallback={
                <div
                  className="rounded-xl bg-space-900 border border-white/10 skeleton"
                  style={{ height: 520 }}
                />
              }
            />
          </Card>
        </div>

        <div>
          <Card
            title={locale === "es" ? "Lista de eventos" : "Event list"}
            subtitle={
              locale === "es"
                ? "Sincronizada con el mapa"
                : "Synced with the map"
            }
            accent="cyan"
          >
            <EarthquakeList
              quakes={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </Card>
        </div>
      </div>

      {/* Histograma + did you know */}
      <div className="grid md:grid-cols-3 gap-5">
        <Card
          title={
            locale === "es"
              ? "Distribución por magnitud"
              : "Magnitude distribution"
          }
          subtitle={
            locale === "es"
              ? "Cubos de 0.5 magnitudes"
              : "Buckets of 0.5 magnitudes"
          }
          accent="amber"
          className="md:col-span-2"
        >
          <MagnitudeHistogram quakes={filtered} />
        </Card>

        <DidYouKnow title={t.facts.earthquakesTitle} icon="🌋">
          {t.facts.earthquakesBody}
        </DidYouKnow>
      </div>
    </div>
  );
}
