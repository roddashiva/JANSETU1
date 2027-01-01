import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";

// Fix default marker icons (Vite/Leaflet asset path issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

const POI_STYLE = {
  attraction: { emoji: "🏛️", color: "#b5482a", label: "Attractions" },
  hiddenGem: { emoji: "💎", color: "#1e6f5c", label: "Hidden Gems" },
  hotel: { emoji: "🏨", color: "#8a5cf6", label: "Hotels / Stay" },
  food: { emoji: "🍴", color: "#e2a53a", label: "Food" },
  railway: { emoji: "🚆", color: "#2f6fb0", label: "Railway Station" },
  bus: { emoji: "🚌", color: "#555555", label: "Bus Station" }
};

function poiIcon(type) {
  const style = POI_STYLE[type] || { emoji: "📍", color: "#333" };
  return L.divIcon({
    className: "poi-marker",
    html: `<div style="background:${style.color};border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,0.4);font-size:14px;">${style.emoji}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
}

function MapController({ resetSignal, points }) {
  const map = useMap();
  const initialBounds = useRef(null);

  useEffect(() => {
    if (points.length) {
      const bounds = L.latLngBounds(points);
      initialBounds.current = bounds;
      map.fitBounds(bounds, { padding: [40, 40] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.length]);

  useEffect(() => {
    if (resetSignal > 0 && initialBounds.current) {
      map.fitBounds(initialBounds.current, { padding: [40, 40] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  return null;
}

export default function MapView({ start, destination, pointsOfInterest = [], routeGeometry = null }) {
  const [showRoute, setShowRoute] = useState(true);
  const [activeTypes, setActiveTypes] = useState(Object.keys(POI_STYLE));
  const [resetSignal, setResetSignal] = useState(0);

  if (!start || !destination) {
    return <div className="map-placeholder">Map will appear once a trip is generated.</div>;
  }

  const startPos = [start.lat, start.lng];
  const destPos = [destination.lat, destination.lng];
  const visiblePois = pointsOfInterest.filter((p) => activeTypes.includes(p.type));
  const hasLiveRoute = !!routeGeometry?.coordinates?.length;
  const routeLine = hasLiveRoute ? routeGeometry.coordinates : [startPos, destPos];
  const allPoints = [startPos, destPos, ...pointsOfInterest.map((p) => [p.lat, p.lng])];

  function toggleType(type) {
    setActiveTypes((types) => (types.includes(type) ? types.filter((t) => t !== type) : [...types, type]));
  }

  const presentTypes = [...new Set(pointsOfInterest.map((p) => p.type))];

  return (
    <div className="map-wrapper">
      <div className="map-controls">
        <button className="btn btn-ghost" onClick={() => setShowRoute((s) => !s)}>
          {showRoute ? "Hide Route" : "View Route"}
        </button>
        <button className="btn btn-ghost" onClick={() => setResetSignal((n) => n + 1)}>
          Reset Map
        </button>
      </div>

      {presentTypes.length > 0 && (
        <div className="map-legend">
          {presentTypes.map((t) => (
            <button
              key={t}
              type="button"
              className={`legend-chip ${activeTypes.includes(t) ? "active" : ""}`}
              onClick={() => toggleType(t)}
              style={{ borderColor: POI_STYLE[t].color }}
            >
              <span>{POI_STYLE[t].emoji}</span> {POI_STYLE[t].label}
            </button>
          ))}
        </div>
      )}

      <MapContainer center={startPos} zoom={7} scrollWheelZoom={true} style={{ height: "440px", width: "100%", borderRadius: "12px" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={startPos}>
          <Popup>📍 Start: {start.name}</Popup>
        </Marker>
        <Marker position={destPos}>
          <Popup>📍 Destination: {destination.name}</Popup>
        </Marker>

        {visiblePois.map((p, i) => (
          <Marker key={`${p.type}-${i}`} position={[p.lat, p.lng]} icon={poiIcon(p.type)}>
            <Popup>
              {POI_STYLE[p.type]?.emoji} {p.label}
            </Popup>
          </Marker>
        ))}

        {showRoute && (
          <Polyline
            positions={routeLine}
            pathOptions={hasLiveRoute ? { color: "#1e6f5c", weight: 4 } : { color: "#c1440e", dashArray: "6 8" }}
          />
        )}
        <MapController resetSignal={resetSignal} points={allPoints} />
      </MapContainer>

      <p className="map-note">
        {showRoute
          ? hasLiveRoute
            ? "Live road route from OpenStreetMap's routing service (OSRM)."
            : "Straight-line route shown for orientation -- the live routing service didn't return a road route for this pair of locations."
          : "Route hidden."}
        {" "}Points of interest are approximate placements around the destination centre, not precise geocoded addresses.
      </p>
    </div>
  );
}
