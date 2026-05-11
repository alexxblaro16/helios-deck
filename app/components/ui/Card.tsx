import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  title?: ReactNode;
  subtitle?: ReactNode;
  accent?: "cyan" | "violet" | "pink" | "amber" | "emerald";
  children: ReactNode;
  className?: string;
  delay?: number;
};

const ACCENT_RING: Record<NonNullable<Props["accent"]>, string> = {
  cyan: "from-cyan-400/60 to-violet-500/0",
  violet: "from-violet-500/60 to-pink-500/0",
  pink: "from-pink-500/60 to-cyan-400/0",
  amber: "from-amber-400/60 to-pink-500/0",
  emerald: "from-emerald-400/60 to-cyan-400/0",
};

export function Card({
  title,
  subtitle,
  children,
  className = "",
  accent = "cyan",
  delay = 0,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
      className={`glass rounded-2xl p-5 relative overflow-hidden ${className}`}
    >
      {/* Borde superior con gradiente neon */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${ACCENT_RING[accent]}`}
      />
      {(title || subtitle) && (
        <header className="mb-3">
          {title && (
            <h3 className="text-lg font-semibold tracking-wide text-white">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </header>
      )}
      <div>{children}</div>
    </motion.div>
  );
}
