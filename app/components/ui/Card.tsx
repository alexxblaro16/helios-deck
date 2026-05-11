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
  cyan: "from-saber-blue/60 to-saber-purple/0",
  violet: "from-saber-purple/60 to-saber-red/0",
  pink: "from-saber-red/60 to-saber-blue/0",
  amber: "from-imperial/60 to-saber-red/0",
  emerald: "from-saber-green/60 to-saber-blue/0",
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
