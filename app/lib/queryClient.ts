import { QueryClient } from "@tanstack/react-query";

// QueryClient compartido. En SSR creamos uno por request para evitar fugas.
// En cliente reutilizamos uno global.
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 min — suficiente para datos cada-pocos-minutos
        gcTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    // Cada request en el servidor necesita su propio cache
    return makeQueryClient();
  }
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
