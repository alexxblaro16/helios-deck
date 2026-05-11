import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../lib/theme";

/**
 * Selector de tema planetario. Una bola grande con el tema activo y un
 * menu desplegable con todos los temas — cada uno con su mini-planeta y
 * nombre.
 */
export function ThemeSelector() {
  const { themeKey, setThemeKey, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const active = themes.find((t) => t.key === themeKey) ?? themes[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-saber-blue/60 transition-colors group"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Theme selector"
      >
        <span
          className="block w-5 h-5 rounded-full shrink-0"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${active.theme.secondary} 0%, ${active.theme.primary} 55%, ${active.theme.background} 100%)`,
            boxShadow: `0 0 12px ${active.theme.glow}`,
          }}
        />
        <span
          className="text-xs font-mono uppercase tracking-widest hidden xl:inline"
          style={{ color: active.theme.primary }}
        >
          {active.label}
        </span>
        <span className="text-gray-400 text-xs">▾</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop para cerrar al hacer click fuera */}
            <div
              aria-hidden
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="absolute right-0 top-full mt-2 w-56 glass rounded-xl p-2 z-50"
            >
              <p className="text-[10px] uppercase tracking-widest text-gray-500 px-2 py-1">
                Theme
              </p>
              <ul>
                {themes.map((t) => {
                  const selected = t.key === themeKey;
                  return (
                    <li key={t.key}>
                      <button
                        type="button"
                        onClick={() => {
                          setThemeKey(t.key);
                          setOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors text-left"
                        role="menuitemradio"
                        aria-checked={selected}
                      >
                        {/* Mini planeta */}
                        <motion.span
                          whileHover={{ scale: 1.15, rotate: 10 }}
                          className="block w-7 h-7 rounded-full shrink-0"
                          style={{
                            background: `radial-gradient(circle at 30% 30%, ${t.theme.secondary} 0%, ${t.theme.primary} 55%, ${t.theme.background} 100%)`,
                            boxShadow: selected
                              ? `0 0 0 2px ${t.theme.primary}, 0 0 14px ${t.theme.glow}`
                              : `0 0 6px ${t.theme.glow}`,
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-sm font-medium truncate"
                            style={{
                              color: selected ? t.theme.primary : "#e3e6ee",
                            }}
                          >
                            {t.label}
                          </p>
                        </div>
                        {selected && (
                          <span
                            className="text-xs"
                            style={{ color: t.theme.primary }}
                          >
                            ●
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
