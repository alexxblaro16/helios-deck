// Esquema unificado para todas las senales que pintamos.
// Cada wrapper convierte la respuesta cruda de su API a este shape.

export type Signal = {
  id: string;
  timestamp: string; // ISO 8601
  source: "USGS" | "NOAA-SWPC" | "NASA-DONKI" | "OPEN-NOTIFY";
  signal: string; // p.ej. "earthquake", "solar_wind_speed", "iss_position"
  value: number | null;
  unit: string;
  confidence: number; // 0..1 — usamos 1 cuando viene de una fuente oficial
  metadata: Record<string, unknown>;
};

// Pequenos helpers para fechas
export function nowIso() {
  return new Date().toISOString();
}

export function isoDaysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}
