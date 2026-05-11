import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

// Wrapper sencillo: solo renderiza children() despues de mount en cliente.
// Util cuando los hijos NO importan modulos browser-only (window, document).
export function ClientOnly({
  children,
  fallback = null,
}: {
  children: () => ReactNode;
  fallback?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <>{mounted ? children() : fallback}</>;
}

// Fabrica: crea un componente que carga su modulo solo en cliente, despues
// de la hidratacion. Imprescindible para Leaflet / three.js / cualquier
// modulo que toque `window` en su top-level import.
//
// Uso:
//   const Map = clientLazy<{ quakes: Quake[] }>(() => import("./EarthquakeMap"));
//   <Map quakes={...} fallback={<Skeleton />} />
export function clientLazy<P extends Record<string, unknown>>(
  loader: () => Promise<{ default: ComponentType<P> }>,
) {
  const Lazy = lazy(loader);
  return function ClientLazyWrapper(
    props: P & { fallback?: ReactNode },
  ) {
    const { fallback, ...rest } = props as P & { fallback?: ReactNode };
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => setHydrated(true), []);
    if (!hydrated) return <>{fallback ?? null}</>;
    return (
      <Suspense fallback={fallback}>
        <Lazy {...(rest as unknown as P)} />
      </Suspense>
    );
  };
}
