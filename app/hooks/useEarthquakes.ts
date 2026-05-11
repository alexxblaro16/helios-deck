import { useQuery } from "@tanstack/react-query";
import type { Quake } from "../services/usgs.server";

/**
 * Hook reutilizable para terremotos USGS.
 *
 * Encapsula la llamada a /api/earthquakes con cache key jerarquica
 * ['quakes', range] y refetch automatico cada 60s.
 *
 * @ai-assisted Patron sugerido por la guia del profesor "no expongas
 * useQuery directamente en paginas, usa wrappers".
 */
export function useEarthquakes(
  range: "hour" | "day" | "week" | "big_month" = "day",
  initialData?: Quake[],
) {
  return useQuery({
    queryKey: ["quakes", range],
    queryFn: async (): Promise<Quake[]> => {
      const res = await fetch(`/api/earthquakes?range=${range}`);
      if (!res.ok) throw new Error("API failed");
      return res.json();
    },
    initialData,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}
