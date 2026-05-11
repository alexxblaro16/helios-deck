import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import type { Quake } from "../../services/usgs.server";

type Props = {
  quakes: Quake[];
  height?: number;
};

// Color por magnitud (mismo criterio que el mapa)
function colorFor(mag: number) {
  if (mag >= 6) return "#ef4444";
  if (mag >= 5) return "#fb923c";
  if (mag >= 4) return "#fbbf24";
  if (mag >= 3) return "#b388ff";
  if (mag >= 2) return "#7c4dff";
  return "#646474";
}

/**
 * Histograma de magnitudes en cubos de 0.5.
 * Permite ver rapidamente la distribucion (muchos pequenos, pocos grandes).
 *
 * @ai-assisted Estructura propuesta por Claude.
 */
export function MagnitudeHistogram({ quakes, height = 220 }: Props) {
  const data = useMemo(() => {
    // Cubos: 0, 0.5, 1, 1.5, ..., 8
    const buckets = new Map<number, number>();
    for (let m = 0; m <= 8; m += 0.5) buckets.set(m, 0);
    for (const q of quakes) {
      if (!Number.isFinite(q.mag)) continue;
      const b = Math.max(0, Math.min(8, Math.floor(q.mag * 2) / 2));
      buckets.set(b, (buckets.get(b) ?? 0) + 1);
    }
    return Array.from(buckets.entries()).map(([mag, count]) => ({
      mag,
      label: `M${mag.toFixed(1)}`,
      count,
      color: colorFor(mag),
    }));
  }, [quakes]);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#1f2a55" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fill: "#9ca3af", fontSize: 10 }}
            stroke="#374151"
          />
          <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} stroke="#374151" />
          <Tooltip
            contentStyle={{
              background: "rgba(3,5,15,0.95)",
              border: "1px solid rgba(179,136,255,0.4)",
              borderRadius: 8,
              color: "#e3e6ee",
              fontSize: 12,
            }}
            cursor={{ fill: "rgba(179,136,255,0.06)" }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
