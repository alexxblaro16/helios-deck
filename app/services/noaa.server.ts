// Servicio NOAA SWPC: viento solar e indice Kp
// Docs: https://services.swpc.noaa.gov/
import type { Signal } from "./normalize";

export type SolarWindPoint = {
  timestamp: string; // ISO
  speed: number; // km/s
  density: number; // p/cm^3
  bt: number | null; // nT (campo magnetico)
};

export type KpPoint = {
  timestamp: string; // ISO
  kp: number;
};

// NOAA sirve este JSON con las ultimas 24h de viento solar (plasma) cada minuto-ish
const PLASMA_URL =
  "https://services.swpc.noaa.gov/products/solar-wind/plasma-2-hour.json";
const MAG_URL =
  "https://services.swpc.noaa.gov/products/solar-wind/mag-2-hour.json";
const KP_URL =
  "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json";

// Formato NOAA: primera fila son headers, el resto valores como strings
function parseTable<T>(rows: string[][], mapper: (row: string[]) => T): T[] {
  if (rows.length <= 1) return [];
  return rows.slice(1).map(mapper);
}

export async function fetchSolarWind(): Promise<SolarWindPoint[]> {
  const [plasmaRes, magRes] = await Promise.all([
    fetch(PLASMA_URL),
    fetch(MAG_URL),
  ]);
  if (!plasmaRes.ok || !magRes.ok)
    throw new Error("NOAA solar-wind feed failed");
  const plasma = (await plasmaRes.json()) as string[][];
  const mag = (await magRes.json()) as string[][];

  // Indexamos campo magnetico por timestamp para casarlo con plasma
  const magByTs = new Map<string, number>();
  parseTable(mag, (row) => {
    const ts = row[0];
    const bt = Number(row[6]);
    if (!Number.isNaN(bt)) magByTs.set(ts, bt);
  });

  return parseTable(plasma, (row) => {
    const ts = row[0];
    const density = Number(row[1]);
    const speed = Number(row[2]);
    return {
      timestamp: ts.replace(" ", "T") + "Z",
      density: Number.isFinite(density) ? density : 0,
      speed: Number.isFinite(speed) ? speed : 0,
      bt: magByTs.get(ts) ?? null,
    };
  }).filter((p) => p.speed > 0);
}

export async function fetchKp(): Promise<KpPoint[]> {
  const res = await fetch(KP_URL);
  if (!res.ok) throw new Error("NOAA Kp feed failed");
  const rows = (await res.json()) as string[][];
  return parseTable(rows, (row) => ({
    timestamp: row[0].replace(" ", "T") + "Z",
    kp: Number(row[1]) || 0,
  }));
}

export function solarWindToSignals(points: SolarWindPoint[]): Signal[] {
  return points.flatMap((p) => [
    {
      id: `sw-speed-${p.timestamp}`,
      timestamp: p.timestamp,
      source: "NOAA-SWPC" as const,
      signal: "solar_wind_speed",
      value: p.speed,
      unit: "km/s",
      confidence: 1,
      metadata: { density: p.density, bt: p.bt },
    },
    {
      id: `sw-density-${p.timestamp}`,
      timestamp: p.timestamp,
      source: "NOAA-SWPC" as const,
      signal: "solar_wind_density",
      value: p.density,
      unit: "p/cm^3",
      confidence: 1,
      metadata: { speed: p.speed, bt: p.bt },
    },
  ]);
}
