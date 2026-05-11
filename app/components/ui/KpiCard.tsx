import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  label: ReactNode;
  value: ReactNode;
  unit?: string;
  delta?: { value: string; trend: "up" | "down" | "flat" };
  glow?: "cyan" | "violet" | "pink" | "amber" | "emerald";
  delay?: number;
  live?: boolean;
};

const GLOW: Record<NonNullable<Props["glow"]>, string> = {
  cyan: "text-glow-cyan",
  violet: "text-glow-violet",
  pink: "text-glow-pink",
  amber: "text-imperial",
  emerald: "text-saber-green",
};

export function KpiCard({
  label,
  value,
  unit,
  delta,
  glow = "cyan",
  delay = 0,
  live = false,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className="glass rounded-xl p-4 relative overflow-hidden"
    >
      <div className="flex items-center justify-between text-xs text-gray-400 uppercase tracking-widest mb-2">
        <span>{label}</span>
        {live && (
          <span className="inline-flex items-center gap-1.5">
            <span className="live-dot" />
            <span className="text-saber-green">LIVE</span>
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-bold font-mono ${GLOW[glow]}`}>
          {value}
        </span>
        {unit && <span className="text-sm text-gray-400">{unit}</span>}
      </div>
      {delta && (
        <p
          className={`mt-2 text-xs ${
            delta.trend === "up"
              ? "text-saber-green"
              : delta.trend === "down"
                ? "text-saber-red"
                : "text-gray-400"
          }`}
        >
          {delta.value}
        </p>
      )}
    </motion.div>
  );
}
