import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { Route } from "./+types/earthquakes";
import { useI18n, resolveLocale } from "../i18n";
import { fetchQuakes, type Quake } from "../services/usgs.server";
import { Card } from "../components/ui/Card";
import { clientLazy } from "../components/ui/ClientOnly";
import { DidYouKnow } from "../components/ui/DidYouKnow";
import type { Quake as QuakeT } from "../services/usgs.server";

const EarthquakeMap = clientLazy<{ quakes: QuakeT[]; height?: number }>(
  () => import("../components/visualizations/EarthquakeMap"),
);

type Range = "hour" | "day" | "week" | "big_month";

export async function loader({ request, params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const url = new URL(request.url);
  const range = (url.searchParams.get("range") ?? "day") as Range;
  const quakes = await fetchQuakes(range).catch(() => [] as Quake[]);
  return { locale, range, quakes };
}

export default function Earthquakes({ loaderData }: Route.ComponentProps) {
  const { t } = useI18n();
  const [range, setRange] = useState<Range>(loaderData.range);
  const [minMag, setMinMag] = useState(0);

  // useQuery con cache key dinamica + initialData del loader SSR (patron Track B)
  const { data: quakes = [], isFetching } = useQuery({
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

  const filtered = quakes.filter((q) => q.mag >= minMag);
  const biggest = [...filtered]
    .sort((a, b) => b.mag - a.mag)
    .slice(0, 5);

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-6">
        <p className="text-xs uppercase tracking-widest text-cyan-300 font-mono">
          USGS · live feed
        </p>
        <h1 className="text-4xl font-extrabold text-glow-cyan mt-1">
          {t.nav.earthquakes}
        </h1>
      </header>

      {/* Filtros */}
      <div className="glass rounded-xl p-4 grid sm:grid-cols-2 gap-4 mb-6">
        <label className="block">
          <span className="block text-xs uppercase tracking-widest text-gray-400 mb-1">
            {t.common.filter}
          </span>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as Range)}
            className="w-full rounded-lg bg-space-900/80 border border-white/10 px-3 py-2 outline-none focus:border-cyan-400/70"
          >
            <option value="hour">Last hour</option>
            <option value="day">{t.common.last24h}</option>
            <option value="week">{t.common.last7d}</option>
            <option value="big_month">M≥4.5 last 30 days</option>
          </select>
        </label>
        <label className="block">
          <span className="block text-xs uppercase tracking-widest text-gray-400 mb-1">
            {t.common.minMagnitude}: {minMag.toFixed(1)}
          </span>
          <input
            type="range"
            min={0}
            max={8}
            step={0.5}
            value={minMag}
            onChange={(e) => setMinMag(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>
      </div>

      {/* Mapa */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-6"
      >
        <Card
          title={`${filtered.length} events`}
          subtitle={
            isFetching ? t.common.loading : `Updated automatically every minute`
          }
        >
          <EarthquakeMap
            quakes={filtered}
            fallback={
              <div
                className="rounded-xl bg-space-900 border border-white/10 skeleton"
                style={{ height: 520 }}
              />
            }
          />
        </Card>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Top magnitudes" accent="pink">
          <ul className="divide-y divide-white/5">
            {biggest.map((q) => (
              <li
                key={q.id}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-mono text-lg text-glow-pink">
                  M{q.mag.toFixed(1)}
                </span>
                <div className="flex-1 px-3 min-w-0">
                  <p className="truncate text-gray-200">{q.place}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(q.time).toLocaleString()} · {q.depth.toFixed(0)}{" "}
                    km
                  </p>
                </div>
                <a
                  href={q.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-300 text-sm hover:underline"
                >
                  USGS →
                </a>
              </li>
            ))}
          </ul>
        </Card>

        <DidYouKnow title={t.facts.earthquakesTitle} icon="🌋">
          {t.facts.earthquakesBody}
        </DidYouKnow>
      </div>
    </div>
  );
}
