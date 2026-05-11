// Servicio NASA DONKI (Database Of Notifications, Knowledge, Information)
// Docs: https://ccmc.gsfc.nasa.gov/tools/DONKI/
import { isoDaysAgo, type Signal } from "./normalize";

export type SolarFlare = {
  id: string; // flrID
  beginTime: string;
  peakTime: string;
  endTime: string | null;
  classType: string; // M1.2, X5.4, C3.1, ...
  sourceLocation: string | null;
  url: string;
};

export type CME = {
  id: string; // activityID
  startTime: string;
  speed: number | null;
  note: string;
  type: string | null;
  url: string;
};

const KEY = process.env.NASA_API_KEY || "DEMO_KEY";

export async function fetchSolarFlares(daysBack = 30): Promise<SolarFlare[]> {
  const start = isoDaysAgo(daysBack);
  const url = `https://api.nasa.gov/DONKI/FLR?startDate=${start}&api_key=${KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`NASA DONKI FLR ${res.status}`);
  const raw = (await res.json()) as any[];
  return raw.map((f) => ({
    id: f.flrID,
    beginTime: f.beginTime,
    peakTime: f.peakTime,
    endTime: f.endTime ?? null,
    classType: f.classType ?? "?",
    sourceLocation: f.sourceLocation ?? null,
    url: f.link ?? "",
  }));
}

export async function fetchCMEs(daysBack = 30): Promise<CME[]> {
  const start = isoDaysAgo(daysBack);
  const url = `https://api.nasa.gov/DONKI/CME?startDate=${start}&api_key=${KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`NASA DONKI CME ${res.status}`);
  const raw = (await res.json()) as any[];
  return raw.map((c) => {
    // El campo cmeAnalyses[0].speed es donde suele estar la velocidad
    const speed = c?.cmeAnalyses?.[0]?.speed ?? null;
    const type = c?.cmeAnalyses?.[0]?.type ?? null;
    return {
      id: c.activityID,
      startTime: c.startTime,
      speed,
      note: c.note ?? "",
      type,
      url: c.link ?? "",
    };
  });
}

// Magnitud del flare: C=1, M=2, X=3, con el numero como decimal
export function flareIntensity(classType: string): number {
  const letter = classType?.[0]?.toUpperCase();
  const num = parseFloat(classType?.slice(1) ?? "0") || 0;
  const base = letter === "X" ? 3 : letter === "M" ? 2 : letter === "C" ? 1 : 0;
  return base + Math.min(num / 10, 0.99);
}

export function flaresToSignals(flares: SolarFlare[]): Signal[] {
  return flares.map((f) => ({
    id: f.id,
    timestamp: f.peakTime,
    source: "NASA-DONKI",
    signal: "solar_flare",
    value: flareIntensity(f.classType),
    unit: "intensity",
    confidence: 1,
    metadata: {
      classType: f.classType,
      sourceLocation: f.sourceLocation,
      beginTime: f.beginTime,
      endTime: f.endTime,
      url: f.url,
    },
  }));
}
