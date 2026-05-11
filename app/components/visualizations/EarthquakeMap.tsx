import { useMemo } from "react";
import {
  MapContainer as MapContainerRaw,
  TileLayer as TileLayerRaw,
  CircleMarker as CircleMarkerRaw,
  Popup,
} from "react-leaflet";
import type { Quake } from "../../services/usgs.server";

// react-leaflet 5 + React 19 tiene los tipos de props rotos; casteamos los props legitimos.
const MapContainer = MapContainerRaw as unknown as React.FC<any>;
const TileLayer = TileLayerRaw as unknown as React.FC<any>;
const CircleMarker = CircleMarkerRaw as unknown as React.FC<any>;

type Props = {
  quakes: Quake[];
  height?: number;
};

// Color por magnitud
function colorFor(mag: number) {
  if (mag >= 6) return "#ef4444"; // rojo
  if (mag >= 5) return "#fb923c"; // naranja
  if (mag >= 4) return "#fbbf24"; // ambar
  if (mag >= 3) return "#22d3ee"; // cyan
  return "#a3a3a3";
}

function radiusFor(mag: number) {
  return Math.max(3, mag * 3.2);
}

export default function EarthquakeMap({ quakes, height = 520 }: Props) {
  const filtered = useMemo(
    () => quakes.filter((q) => Number.isFinite(q.mag) && q.mag != null),
    [quakes],
  );

  return (
    <div
      className="overflow-hidden rounded-xl border border-white/10"
      style={{ height }}
    >
      <MapContainer
        center={[20, 0]}
        zoom={2}
        scrollWheelZoom
        worldCopyJump
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {filtered.map((q) => (
          <CircleMarker
            key={q.id}
            center={[q.lat, q.lng]}
            radius={radiusFor(q.mag)}
            pathOptions={{
              color: colorFor(q.mag),
              fillColor: colorFor(q.mag),
              fillOpacity: 0.55,
              weight: 1.5,
            }}
          >
            <Popup>
              <div className="text-sm">
                <p className="font-bold text-cyan-300">
                  M{q.mag.toFixed(1)} · {q.place}
                </p>
                <p className="mt-1 text-gray-300">
                  {new Date(q.time).toLocaleString()}
                </p>
                <p className="text-gray-400">
                  Depth: {q.depth.toFixed(1)} km · {q.lat.toFixed(2)},{" "}
                  {q.lng.toFixed(2)}
                </p>
                <a
                  className="text-cyan-300 hover:underline"
                  href={q.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  USGS detail →
                </a>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
