import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type { SolarWindPoint } from "../../services/noaa.server";

type Props = {
  data: SolarWindPoint[];
  height?: number;
};

export function SolarWindChart({ data, height = 320 }: Props) {
  // Reducimos puntos para que el SVG sea ligero
  const decimated = data.filter((_, i) => i % 2 === 0);
  const formatTs = (iso: string) =>
    new Date(iso).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={decimated} margin={{ top: 16, right: 12, bottom: 8, left: 0 }}>
          <defs>
            <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.65} />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="densityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a855f7" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1f2a55" strokeDasharray="3 3" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTs}
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            stroke="#374151"
            minTickGap={36}
          />
          <YAxis
            yAxisId="speed"
            orientation="left"
            tick={{ fill: "#22d3ee", fontSize: 11 }}
            stroke="#1f2a55"
            label={{
              value: "km/s",
              angle: -90,
              position: "insideLeft",
              fill: "#22d3ee",
              fontSize: 11,
            }}
          />
          <YAxis
            yAxisId="density"
            orientation="right"
            tick={{ fill: "#a855f7", fontSize: 11 }}
            stroke="#1f2a55"
            label={{
              value: "p/cm³",
              angle: 90,
              position: "insideRight",
              fill: "#a855f7",
              fontSize: 11,
            }}
          />
          <Tooltip
            contentStyle={{
              background: "rgba(7,10,24,0.95)",
              border: "1px solid rgba(34,211,238,0.35)",
              borderRadius: 8,
              color: "#e5e7eb",
              fontSize: 12,
            }}
            labelFormatter={(v) => new Date(v).toLocaleString()}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            yAxisId="speed"
            type="monotone"
            dataKey="speed"
            name="Speed (km/s)"
            stroke="#22d3ee"
            strokeWidth={2}
            fill="url(#speedGrad)"
          />
          <Area
            yAxisId="density"
            type="monotone"
            dataKey="density"
            name="Density (p/cm³)"
            stroke="#a855f7"
            strokeWidth={2}
            fill="url(#densityGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
