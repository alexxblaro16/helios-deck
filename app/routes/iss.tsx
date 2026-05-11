import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/iss";
import { useI18n, resolveLocale } from "../i18n";
import { fetchISS, type IssPosition } from "../services/iss.server";
import { Card } from "../components/ui/Card";
import { KpiCard } from "../components/ui/KpiCard";
import { DidYouKnow } from "../components/ui/DidYouKnow";
import { clientLazy } from "../components/ui/ClientOnly";

const IssTracker = clientLazy<{ positions: IssPosition[]; height?: number }>(
  () => import("../components/visualizations/IssTracker"),
);

export async function loader({ params }: Route.LoaderArgs) {
  const locale = resolveLocale(params.locale);
  const pos = await fetchISS().catch(() => null);
  return { locale, initialPos: pos };
}

export default function ISS({ loaderData }: Route.ComponentProps) {
  const { t } = useI18n();
  const initial = loaderData.initialPos;

  // Polling cada 5s — patron clasico de useQuery con refetchInterval
  const { data: current } = useQuery({
    queryKey: ["iss", "now"],
    queryFn: async (): Promise<IssPosition> => {
      const res = await fetch("/api/iss");
      if (!res.ok) throw new Error("API failed");
      return res.json();
    },
    initialData: initial ?? undefined,
    refetchInterval: 5000,
    staleTime: 1000,
  });

  // Acumulamos un trail de posiciones para dibujar la trayectoria
  const trailRef = useRef<IssPosition[]>(initial ? [initial] : []);
  const [, force] = useState(0);
  useEffect(() => {
    if (!current) return;
    const last = trailRef.current[trailRef.current.length - 1];
    if (!last || last.timestamp !== current.timestamp) {
      trailRef.current = [...trailRef.current, current].slice(-50);
      force((n) => n + 1);
    }
  }, [current]);

  const positions = trailRef.current;
  const last = positions[positions.length - 1] ?? null;

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-6">
        <p className="text-xs uppercase tracking-widest text-saber-green font-mono">
          OPEN NOTIFY · live every 5s
        </p>
        <h1 className="text-4xl font-extrabold text-glow-cyan mt-1">
          {t.nav.iss}
        </h1>
      </header>

      <div className="grid lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label={t.common.latitude}
          value={last ? last.lat.toFixed(3) : "—"}
          glow="cyan"
          live
        />
        <KpiCard
          label={t.common.longitude}
          value={last ? last.lng.toFixed(3) : "—"}
          glow="violet"
          live
          delay={0.05}
        />
        <KpiCard
          label={t.common.altitude}
          value={last ? last.altitudeKm.toFixed(1) : "—"}
          unit="km"
          glow="emerald"
          live
          delay={0.1}
        />
        <KpiCard
          label={t.common.speed}
          value={last ? last.velocityKmh.toFixed(0) : "—"}
          unit="km/h"
          glow="amber"
          live
          delay={0.15}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <Card
          title="ISS trajectory"
          subtitle="Last 50 sampled points (one every 5s)"
          className="lg:col-span-2"
          accent="cyan"
        >
          <IssTracker
            positions={positions}
            fallback={
              <div
                className="rounded-xl bg-space-900 border border-white/10 skeleton"
                style={{ height: 520 }}
              />
            }
          />
        </Card>

        <div className="space-y-5">
          <DidYouKnow title={t.facts.issTitle} icon="🛰️">
            {t.facts.issBody}
          </DidYouKnow>
          <Card title="Current state" accent="emerald">
            <ul className="text-sm space-y-1 text-gray-300">
              <li>
                Visibility:{" "}
                <span className="text-saber-blue">{last?.visibility ?? "—"}</span>
              </li>
              <li>
                Solar latitude:{" "}
                <span className="text-saber-blue">
                  {last ? last.solarLat.toFixed(2) : "—"}°
                </span>
              </li>
              <li>
                Solar longitude:{" "}
                <span className="text-saber-blue">
                  {last ? last.solarLng.toFixed(2) : "—"}°
                </span>
              </li>
              <li className="text-xs text-gray-500 pt-2">
                Last updated:{" "}
                {last ? new Date(last.timestamp).toLocaleTimeString() : "—"}
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
