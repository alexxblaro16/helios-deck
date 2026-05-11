import { createContext, createElement, useContext, type ReactNode } from "react";
import { en, type Dict } from "./en";
import { es } from "./es";

export type Locale = "en" | "es";
export const SUPPORTED_LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";

const DICTS: Record<Locale, Dict> = { en, es };

// Normalizamos cualquier string a un locale soportado o devolvemos default
export function resolveLocale(value: string | undefined): Locale {
  if (value === "en" || value === "es") return value;
  return DEFAULT_LOCALE;
}

export function getDict(locale: Locale): Dict {
  return DICTS[locale] ?? en;
}

// Context para servir el dict + el locale activo a toda la app
type Ctx = { t: Dict; locale: Locale };
const I18nContext = createContext<Ctx>({ t: en, locale: DEFAULT_LOCALE });

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const value: Ctx = { t: getDict(locale), locale };
  return createElement(I18nContext.Provider, { value }, children);
}

export function useI18n() {
  return useContext(I18nContext);
}
