import { useQuery } from "@tanstack/react-query";
import type { IssPosition } from "../services/iss.server";

/**
 * Hook reutilizable para la posicion en vivo de la ISS.
 *
 * Polling cada 5s — patron clasico de useQuery con refetchInterval.
 * Cache key fija porque es un singleton ('iss', 'now').
 */
export function useISS(initialData?: IssPosition | null) {
  return useQuery({
    queryKey: ["iss", "now"],
    queryFn: async (): Promise<IssPosition> => {
      const res = await fetch("/api/iss");
      if (!res.ok) throw new Error("API failed");
      return res.json();
    },
    initialData: initialData ?? undefined,
    refetchInterval: 5000,
    staleTime: 1000,
  });
}
