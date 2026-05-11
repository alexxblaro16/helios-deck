import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  title: ReactNode;
  children: ReactNode;
  icon?: ReactNode;
};

// Card narrativa para llamar la atencion del profe con un dato curioso.
export function DidYouKnow({ title, children, icon = "✨" }: Props) {
  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-cyan glass rounded-2xl p-5 relative overflow-hidden"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 -right-10 text-8xl opacity-10 select-none"
      >
        {icon}
      </div>
      <p className="text-xs uppercase tracking-widest text-saber-blue mb-1">
        {title}
      </p>
      <p className="text-gray-200 leading-relaxed">{children}</p>
    </motion.aside>
  );
}
