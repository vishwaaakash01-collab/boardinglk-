import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Fix default marker icons under bundlers
const icon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick && onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function MapView({
  center = [7.2548, 80.5942],
  zoom = 8,
  markers = [],
  picked,
  onPick,
  height = "100%",
}) {
  return (
    <div style={{ height }} className="rounded-xl overflow-hidden">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom>
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {onPick && <ClickHandler onPick={onPick} />}
        {picked && <Marker position={picked} icon={icon} />}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={icon}>
            {m.label && (
              <Popup>
                <strong>{m.label}</strong>
                {m.sub && <div>{m.sub}</div>}
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
