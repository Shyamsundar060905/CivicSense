import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface IssueMapProps {
  latitude: number;
  longitude: number;
  title: string;
  location: string;
}

const defaultIcon = L.icon({
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

export const IssueMap = ({
  latitude,
  longitude,
  title,
  location,
}: IssueMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const mapKey = `map-${latitude}-${longitude}`;

  useEffect(() => {
    setReady(true);

    return () => {
      setReady(false);
      if (containerRef.current) {
        const leafletContainer = containerRef.current.querySelector('.leaflet-container');
        if (leafletContainer) {
          delete (leafletContainer as HTMLElement & { _leaflet_id?: number })._leaflet_id;
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      key={mapKey}
      className="relative z-0 h-64 overflow-hidden rounded-md border border-slate-200"
    >
      {ready && (
        <MapContainer
          center={[latitude, longitude]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
          dragging={true}
          scrollWheelZoom={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          />
          <Marker position={[latitude, longitude]} icon={defaultIcon}>
            <Popup>
              <div className="text-sm font-semibold">{title}</div>
              <div className="text-xs text-gray-600">{location}</div>
            </Popup>
          </Marker>
        </MapContainer>
      )}
    </div>
  );
};
