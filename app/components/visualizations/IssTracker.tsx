import { useEffect, useMemo, useRef } from "react";
import {
  MapContainer as MapContainerRaw,
  TileLayer as TileLayerRaw,
  Marker as MarkerRaw,
  Polyline as PolylineRaw,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import type { IssPosition } from "../../services/iss.server";

// react-leaflet 5 props types are partially broken with React 19; we cast.
const MapContainer = MapContainerRaw as unknown as React.FC<any>;
const TileLayer = TileLayerRaw as unknown as React.FC<any>;
const Marker = MarkerRaw as unknown as React.FC<any>;
const Polyline = PolylineRaw as unknown as React.FC<any>;

type Props = {
  positions: IssPosition[];
  height?: number;
};

// Icono custom satelite — usamos divIcon para no necesitar assets
const issIcon = L.divIcon({
  className: "iss-icon",
  html: `<div style="font-size:1.7rem;filter:drop-shadow(0 0 6px #22d3ee);">🛰️</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export default function IssTracker({ positions, height = 520 }: Props) {
  const mapRef = useRef<L.Map | null>(null);
  const last = positions[positions.length - 1];

  // Centrar mapa en la ultima posicion cuando llega un nuevo punto
  useEffect(() => {
    if (mapRef.current && last) {
      mapRef.current.flyTo([last.lat, last.lng], mapRef.current.getZoom(), {
        animate: true,
        duration: 1,
      });
    }
  }, [last?.lat, last?.lng]);

  const trail = useMemo(
    () => positions.map((p) => [p.lat, p.lng] as [number, number]),
    [positions],
  );

  return (
    <div
      className="overflow-hidden rounded-xl border border-white/10"
      style={{ height }}
    >
      <MapContainer
        center={last ? [last.lat, last.lng] : [0, 0]}
        zoom={2}
        scrollWheelZoom
        worldCopyJump
        style={{ height: "100%", width: "100%" }}
        ref={(m: L.Map | null) => {
          mapRef.current = m;
        }}
      >
        <TileLayer
          attribution='&copy; OSM'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {trail.length > 1 && (
          <Polyline
            positions={trail}
            pathOptions={{ color: "#22d3ee", weight: 2, opacity: 0.7 }}
          />
        )}
        {last && (
          <Marker position={[last.lat, last.lng]} icon={issIcon}>
            <Popup>
              <div className="text-sm">
                <p className="font-bold text-saber-blue">ISS</p>
                <p>
                  {last.lat.toFixed(3)}, {last.lng.toFixed(3)}
                </p>
                <p>Altitude: {last.altitudeKm.toFixed(1)} km</p>
                <p>Speed: {last.velocityKmh.toFixed(0)} km/h</p>
                <p>Visibility: {last.visibility}</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
