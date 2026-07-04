import { useState, useEffect, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import type { LeafletMouseEvent } from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { Drawer } from 'antd';

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialLocation?: { lat: number; lng: number };
}

// Fix default marker icons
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

function MapClickHandler({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterMap({
  position,
}: {
  position: { lat: number; lng: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], 13);
    }
  }, [map, position]);

  return null;
}
export const MapPicker = ({
  onLocationSelect,
  initialLocation,
}: MapPickerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    initialLocation || null
  );
  const [address, setAddress] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);

    return () => {
      setReady(false);
      if (containerRef.current) {
        const leafletContainer =
          containerRef.current.querySelector('.leaflet-container');
        if (leafletContainer) {
          delete (leafletContainer as HTMLElement & { _leaflet_id?: number })
            ._leaflet_id;
        }
      }
    };
  }, []);

  const handleMapClick = async (lat: number, lng: number) => {
    setPosition({ lat, lng });

    // Reverse geocoding using OpenStreetMap Nominatim API (free, no key required)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      );
      const data = await response.json();
      const displayName = data.address?.road
        ? `${data.address.road}, ${data.address.city || data.address.town || 'Unknown'}`
        : data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

      setAddress(displayName);
      onLocationSelect(lat, lng, displayName);
    } catch (error) {
      console.error('Geocoding error:', error);
      const fallbackAddress = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      setAddress(fallbackAddress);
      onLocationSelect(lat, lng, fallbackAddress);
    }
  };

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className="relative z-0 h-64 overflow-hidden rounded-md border border-slate-200"
      >
        {ready && (
          <MapContainer
            center={position || [12.9716, 77.5946]}
            zoom={11}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
            />
            <MapClickHandler onLocationSelect={handleMapClick} />
            <RecenterMap position={position} />

            {position && (
              <Marker position={position} icon={defaultIcon}>
                <Popup>{address || 'Selected location'}</Popup>
              </Marker>
            )}
          </MapContainer>
        )}
      </div>
      <p className="text-xs text-slate-500">
        Click anywhere on the map to mark the location.
      </p>
    </div>
  );
};
