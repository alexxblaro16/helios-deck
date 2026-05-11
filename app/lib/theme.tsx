import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  PLANETS,
  DEFAULT_THEME,
  type PlanetData,
  type PlanetTheme,
} from "../data/planets";

// Lista completa de temas seleccionables: 8 planetas + el por defecto.
type ThemeKey = "default" | PlanetData["id"];

const THEME_LIST: { key: ThemeKey; label: string; theme: PlanetTheme }[] = [
  {
    key: "default",
    label: "Nebula (Mace Windu)",
    theme: DEFAULT_THEME,
  },
  ...PLANETS.map((p) => ({
    key: p.id as ThemeKey,
    label: p.name.en,
    theme: p.theme,
  })),
];

type Ctx = {
  themeKey: ThemeKey;
  theme: PlanetTheme;
  setThemeKey: (k: ThemeKey) => void;
  themes: typeof THEME_LIST;
};

const ThemeCtx = createContext<Ctx | null>(null);

const STORAGE_KEY = "helios-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeKey, setThemeKeyInternal] = useState<ThemeKey>("default");

  // Cargar de localStorage despues de hidratar (evita mismatch SSR)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && THEME_LIST.some((t) => t.key === saved)) {
      setThemeKeyInternal(saved as ThemeKey);
    }
  }, []);

  const theme = useMemo(
    () => THEME_LIST.find((t) => t.key === themeKey)?.theme ?? DEFAULT_THEME,
    [themeKey],
  );

  // Aplicar las variables CSS globales al root cuando cambia el tema
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--color-saber-blue", theme.primary);
    root.style.setProperty("--color-saber-blue-glow", theme.glow);
    root.style.setProperty("--color-saber-purple", theme.secondary);
    root.style.setProperty(
      "--color-saber-purple-glow",
      theme.glow.replace(/[\d.]+\)$/, "0.5)"),
    );
    root.style.setProperty("--color-imperial", theme.accent);
    root.style.setProperty("--color-space-950", theme.background);
  }, [theme]);

  const setThemeKey = useCallback((k: ThemeKey) => {
    setThemeKeyInternal(k);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, k);
    }
  }, []);

  return (
    <ThemeCtx.Provider
      value={{ themeKey, theme, setThemeKey, themes: THEME_LIST }}
    >
      {children}
    </ThemeCtx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) {
    // Fallback inocuo (renderizado fuera del provider, ej. error pages)
    return {
      themeKey: "default" as ThemeKey,
      theme: DEFAULT_THEME,
      setThemeKey: () => {},
      themes: THEME_LIST,
    };
  }
  return ctx;
}
