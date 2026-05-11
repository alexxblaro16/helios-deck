import { motion } from "framer-motion";

type Props = {
  kp: number; // 0..9
};

// Gauge sencillo del indice Kp (escala 0-9).
// Verde 0-3, amarillo 4, naranja 5, rojo 6-9.
function bandColor(kp: number) {
  if (kp >= 7) return "#ef4444";
  if (kp >= 5) return "#fb923c";
  if (kp >= 4) return "#fbbf24";
  if (kp >= 3) return "#34d399";
  return "#22d3ee";
}

export function KpGauge({ kp }: Props) {
  const value = Math.max(0, Math.min(9, kp));
  const pct = (value / 9) * 100;
  const color = bandColor(value);

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 120 120" className="-rotate-90 w-full h-full">
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#1f2a55"
            strokeWidth="10"
          />
          <motion.circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 48}
            initial={{ strokeDashoffset: 2 * Math.PI * 48 }}
            animate={{
              strokeDashoffset: 2 * Math.PI * 48 * (1 - pct / 100),
            }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold font-mono"
            style={{ color, textShadow: `0 0 12px ${color}99` }}
          >
            {value.toFixed(1)}
          </span>
          <span className="text-xs text-gray-400 uppercase tracking-widest">
            Kp
          </span>
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-3 max-w-[14rem] text-center">
        {value >= 5
          ? "Geomagnetic storm conditions"
          : value >= 4
            ? "Unsettled to active"
            : "Quiet"}
      </p>
    </div>
  );
}
