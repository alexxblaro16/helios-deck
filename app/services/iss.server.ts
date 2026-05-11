// Open Notify ISS — posicion en vivo
// Docs: http://open-notify.org/Open-Notify-API/ISS-Location-Now/
import type { Signal } from "./normalize";

// Usamos wheretheiss.at que es mas estable y devuelve mas datos (altitud, velocidad)
const URL_LIVE = "https://api.wheretheiss.at/v1/satellites/25544";

export type IssPosition = {
  timestamp: string; // ISO
  lat: number;
  lng: number;
  altitudeKm: number;
  velocityKmh: number;
  visibility: string;
  daynum: number;
  solarLat: number;
  solarLng: number;
};

export async function fetchISS(): Promise<IssPosition> {
  const res = await fetch(URL_LIVE);
  if (!res.ok) throw new Error(`ISS feed ${res.status}`);
  const raw = (await res.json()) as {
    latitude: number;
    longitude: number;
    altitude: number;
    velocity: number;
    visibility: string;
    timestamp: number;
    daynum: number;
    solar_lat: number;
    solar_lon: number;
  };
  return {
    timestamp: new Date(raw.timestamp * 1000).toISOString(),
    lat: raw.latitude,
    lng: raw.longitude,
    altitudeKm: raw.altitude,
    velocityKmh: raw.velocity,
    visibility: raw.visibility,
    daynum: raw.daynum,
    solarLat: raw.solar_lat,
    solarLng: raw.solar_lon,
  };
}

export function issToSignal(p: IssPosition): Signal {
  return {
    id: `iss-${p.timestamp}`,
    timestamp: p.timestamp,
    source: "OPEN-NOTIFY",
    signal: "iss_position",
    value: p.altitudeKm,
    unit: "km",
    confidence: 1,
    metadata: {
      lat: p.lat,
      lng: p.lng,
      velocityKmh: p.velocityKmh,
      visibility: p.visibility,
    },
  };
}
