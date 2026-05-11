import { useQuery } from "@tanstack/react-query";
import type { SolarWindPoint, KpPoint } from "../services/noaa.server";

/**
 * Hook reutilizable para viento solar + Kp index (NOAA SWPC).
 * Refetch cada 60s.
 */
export function useSolar(initialData?: {
  wind: SolarWindPoint[];
  kp: KpPoint[];
}) {
  return useQuery({
    queryKey: ["solar", "wind+kp"],
    queryFn: async () => {
      const res = await fetch("/api/solar");
      if (!res.ok) throw new Error("API failed");
      return res.json() as Promise<{
        wind: SolarWindPoint[];
        kp: KpPoint[];
      }>;
    },
    initialData,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}
