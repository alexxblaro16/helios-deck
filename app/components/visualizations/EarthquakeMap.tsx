import { useEffect, useMemo, useRef } from "react";
import {
  MapContainer as MapContainerRaw,
  TileLayer as TileLayerRaw,
  CircleMarker as CircleMarkerRaw,
  Popup,
} from "react-leaflet";
import type L from "leaflet";
import type { Quake } from "../../services/usgs.server";

// react-leaflet 5 + React 19: tipos rotos, casteamos a FC<any> (runtime OK).
const MapContainer = MapContainerRaw as unknown as React.FC<any>;
const TileLayer = TileLayerRaw as unknown as React.FC<any>;
const CircleMarker = CircleMarkerRaw as unknown as React.FC<any>;

type Props = {
  quakes: Quake[];
  height?: number;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
};

function colorFor(mag: number) {
  if (mag >= 6) return "#ef4444";
  if (mag >= 5) return "#fb923c";
  if (mag >= 4) return "#fbbf24";
  if (mag >= 3) return "#b388ff";
  if (mag >= 2) return "#7c4dff";
  return "#a3a3a3";
}

function radiusFor(mag: number, selected: boolean) {
  const base = Math.max(3, mag * 3.2);
  return selected ? base * 1.6 : base;
}

export default function EarthquakeMap({
  quakes,
  height = 520,
  selectedId = null,
  onSelect,
}: Props) {
  const mapRef = useRef<L.Map | null>(null);

  const filtered = useMemo(
    () => quakes.filter((q) => Number.isFinite(q.mag) && q.mag != null),
    [quakes],
  );

  // Centra el mapa en el terremoto seleccionado
  useEffect(() => {
    if (!mapRef.current || !selectedId) return;
    const q = filtered.find((x) => x.id === selectedId);
    if (q) {
      mapRef.current.flyTo([q.lat, q.lng], Math.max(mapRef.current.getZoom(), 4), {
        animate: true,
        duration: 0.9,
      });
    }
  }, [selectedId, filtered]);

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
        ref={(m: L.Map | null) => {
          mapRef.current = m;
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {filtered.map((q) => {
          const isSelected = q.id === selectedId;
          const color = colorFor(q.mag);
          return (
            <CircleMarker
              key={q.id}
              center={[q.lat, q.lng]}
              radius={radiusFor(q.mag, isSelected)}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: isSelected ? 0.85 : 0.55,
                weight: isSelected ? 2.5 : 1.5,
              }}
              eventHandlers={{
                click: () => onSelect?.(q.id),
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold text-saber-blue">
                    M{q.mag.toFixed(1)} · {q.place}
                  </p>
                  <p className="mt-1 text-gray-300">
                    {new Date(q.time).toLocaleString()}
                  </p>
                  <p className="text-gray-400">
                    Depth: {q.depth.toFixed(1)} km ·{" "}
                    {q.lat.toFixed(2)}, {q.lng.toFixed(2)}
                  </p>
                  <a
                    className="text-saber-blue hover:underline"
                    href={q.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    USGS detail →
                  </a>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
