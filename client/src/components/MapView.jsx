import { MapContainer, TileLayer, Polygon, Tooltip } from 'react-leaflet';
import '../utils/leafletIcons';
import { CASA_CENTER, polygonToPositions } from '../utils/geo';

export default function MapView({ secteurs = [], center = CASA_CENTER, zoom = 11, children }) {
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom>
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {secteurs.map((s) => (
        <Polygon
          key={s._id}
          positions={polygonToPositions(s.zone)}
          pathOptions={{
            color: s.actif ? '#4f46e5' : '#9ca3af',
            weight: 2,
            fillOpacity: 0.06,
          }}
        >
          <Tooltip sticky>
            {s.libelle}
            {!s.actif && ' (inactive)'}
          </Tooltip>
        </Polygon>
      ))}

      {children}
    </MapContainer>
  );
}