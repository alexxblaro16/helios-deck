import { motion } from "framer-motion";
import type { Quake } from "../../services/usgs.server";

type Props = {
  quakes: Quake[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  maxItems?: number;
};

function colorFor(mag: number) {
  if (mag >= 6) return "#ef4444";
  if (mag >= 5) return "#fb923c";
  if (mag >= 4) return "#fbbf24";
  if (mag >= 3) return "#b388ff";
  if (mag >= 2) return "#7c4dff";
  return "#9ca3af";
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

/**
 * Lista interactiva de terremotos. Cada item es clicable y dispara onSelect.
 * Sincronizada visualmente con el mapa: el item seleccionado tiene borde y glow.
 */
export function EarthquakeList({
  quakes,
  selectedId,
  onSelect,
  maxItems = 20,
}: Props) {
  // Mas recientes primero
  const sorted = [...quakes].sort((a, b) => b.time - a.time).slice(0, maxItems);

  if (sorted.length === 0) {
    return (
      <p className="text-sm text-gray-400 py-4 text-center">
        No events matching your filters.
      </p>
    );
  }

  return (
    <ul className="space-y-1.5 max-h-[440px] overflow-y-auto pr-1">
      {sorted.map((q, i) => {
        const selected = q.id === selectedId;
        const color = colorFor(q.mag);
        return (
          <motion.li
            key={q.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: Math.min(i * 0.015, 0.3) }}
          >
            <button
              type="button"
              onClick={() => onSelect(selected ? null : q.id)}
              className="w-full text-left rounded-lg px-3 py-2 flex items-center gap-3 transition-all"
              style={{
                background: selected ? `${color}22` : "rgba(255,255,255,0.02)",
                border: `1px solid ${selected ? color + "88" : "rgba(255,255,255,0.05)"}`,
                boxShadow: selected ? `0 0 18px ${color}55` : "none",
              }}
            >
              <span
                className="font-mono text-lg font-bold shrink-0 w-12 text-center"
                style={{
                  color,
                  textShadow: `0 0 8px ${color}66`,
                }}
              >
                M{q.mag.toFixed(1)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-200 truncate">{q.place}</p>
                <p className="text-xs text-gray-500 font-mono">
                  {timeAgo(q.time)} · {q.depth.toFixed(0)} km
                </p>
              </div>
              <span className="text-gray-500 text-xs">
                {selected ? "▾" : "▸"}
              </span>
            </button>
          </motion.li>
        );
      })}
    </ul>
  );
}
