import { Marker, useMapEvents } from 'react-leaflet';

// listens to clicks on the map and gives the clicked position to the page
function ClickHandler({ onPick }) {
  useMapEvents({
    click: (e) => onPick(e.latlng),
  });
  return null;
}

export default function MapPicker({ position, onPick }) {
  return (
    <>
      <ClickHandler onPick={onPick} />
      {position && <Marker position={position} />}
    </>
  );
}