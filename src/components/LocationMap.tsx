import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Coordinates, CommunityReport } from '../types';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon path issues in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const createIcon = (color: string) => {
  return new L.DivIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    className: 'custom-marker',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
};

const originIcon = createIcon('#3b82f6'); // Blue
const destIcon = createIcon('#10b981');   // Green
const currentIcon = createIcon('#f59e0b'); // Amber
const highRiskIcon = createIcon('#dc2626'); // Red for high risk
const medRiskIcon = createIcon('#d97706'); // Orange for medium risk

interface LocationMapProps {
  currentLocation?: Coordinates;
  origin?: Coordinates;
  destination?: Coordinates;
  hotspots?: CommunityReport[];
  onMapClick?: (coords: Coordinates) => void;
}

function MapClickHandler({ onClick }: { onClick?: (coords: Coordinates) => void }) {
  useMapEvents({
    click(e) {
      onClick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });
  return null;
}

// Helper component to update map bounds when coordinates change
function MapBoundsUpdate({ origin, dest, current, hotspots }: { origin?: Coordinates; dest?: Coordinates; current?: Coordinates; hotspots?: CommunityReport[] }) {
  const map = useMap();

  useEffect(() => {
    const bounds = new L.LatLngBounds([]);
    if (origin) bounds.extend([origin.lat, origin.lng]);
    if (dest) bounds.extend([dest.lat, dest.lng]);
    if (current) bounds.extend([current.lat, current.lng]);
    if (hotspots && hotspots.length > 0) {
      hotspots.forEach(h => bounds.extend([h.location.lat, h.location.lng]));
    }

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [map, origin, dest, current, hotspots]);

  return null;
}

export default function LocationMap({ currentLocation, origin, destination, hotspots, onMapClick }: LocationMapProps) {
  // Default to a central location if nothing provided
  const defaultCenter: [number, number] = [28.6139, 77.2090]; // New Delhi
  
  const center = currentLocation 
    ? [currentLocation.lat, currentLocation.lng] as [number, number]
    : defaultCenter;

  const routePath = origin && destination
    ? [
        [origin.lat, origin.lng] as [number, number],
        ...(currentLocation ? [[currentLocation.lat, currentLocation.lng] as [number, number]] : []),
        [destination.lat, destination.lng] as [number, number],
      ]
    : [];

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      <MapContainer 
        center={center} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={originIcon} />
        )}
        
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={destIcon} />
        )}

        {currentLocation && (
          <Marker position={[currentLocation.lat, currentLocation.lng]} icon={currentIcon} />
        )}

        {routePath.length > 1 && (
          <Polyline 
            positions={routePath} 
            color="#3b82f6" 
            weight={4} 
            opacity={0.6}
            dashArray="8, 8"
          />
        )}

        {hotspots?.map((h, i) => (
          <Marker 
            key={h.id || i} 
            position={[h.location.lat, h.location.lng]} 
            icon={h.severity === 'HIGH' ? highRiskIcon : medRiskIcon} 
          />
        ))}

        <MapBoundsUpdate origin={origin} dest={destination} current={currentLocation} hotspots={hotspots} />
        <MapClickHandler onClick={onMapClick} />
      </MapContainer>
    </div>
  );
}
