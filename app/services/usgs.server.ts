// Servicio USGS Earthquake (FDSN)
// Docs: https://earthquake.usgs.gov/fdsnws/event/1/
import type { Signal } from "./normalize";

export type Quake = {
  id: string;
  mag: number;
  place: string;
  time: number; // unix ms
  depth: number;
  lat: number;
  lng: number;
  url: string;
};

type RawQuake = {
  id: string;
  properties: {
    mag: number;
    place: string;
    time: number;
    url: string;
  };
  geometry: {
    coordinates: [number, number, number]; // [lng, lat, depth]
  };
};

// Endpoints publicos sin clave
const FEEDS = {
  hour: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson",
  day: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
  week: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson",
  big_month:
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson",
} as const;

export async function fetchQuakes(
  range: keyof typeof FEEDS = "day",
): Promise<Quake[]> {
  const res = await fetch(FEEDS[range]);
  if (!res.ok) throw new Error(`USGS responded ${res.status}`);
  const data = (await res.json()) as { features: RawQuake[] };
  return data.features.map((f) => ({
    id: f.id,
    mag: f.properties.mag,
    place: f.properties.place,
    time: f.properties.time,
    depth: f.geometry.coordinates[2],
    lat: f.geometry.coordinates[1],
    lng: f.geometry.coordinates[0],
    url: f.properties.url,
  }));
}

export function quakesToSignals(quakes: Quake[]): Signal[] {
  return quakes.map((q) => ({
    id: q.id,
    timestamp: new Date(q.time).toISOString(),
    source: "USGS",
    signal: "earthquake",
    value: q.mag,
    unit: "Mw",
    confidence: 1,
    metadata: {
      place: q.place,
      lat: q.lat,
      lng: q.lng,
      depth: q.depth,
      url: q.url,
    },
  }));
}
