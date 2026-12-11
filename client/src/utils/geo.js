// GeoJSON is [longitude, latitude], Leaflet wants [latitude, longitude]
export const toLatLng = ([lng, lat]) => [lat, lng];

// a GeoJSON Point -> Leaflet position
export const pointToLatLng = (point) => toLatLng(point.coordinates);

// a clicked Leaflet position -> GeoJSON Point
export const latLngToPoint = ({ lat, lng }) => ({ type: 'Point', coordinates: [lng, lat] });

// a GeoJSON Polygon -> list of Leaflet positions
export const polygonToPositions = (polygon) => polygon.coordinates[0].map(toLatLng);

export const CASA_CENTER = [33.58, -7.62];