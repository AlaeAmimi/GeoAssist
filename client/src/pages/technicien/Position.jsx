import { useEffect, useState } from 'react';
import { CircleMarker, useMap } from 'react-leaflet';
import MapView from '../../components/MapView';
import MapPicker from '../../components/MapPicker';
import { useAuth } from '../../context/AuthContext';
import { updatePosition, updateDisponibilite } from '../../services/technicien';
import { CASA_CENTER, latLngToPoint, pointToLatLng } from '../../utils/geo';

// moves the map to a target (used after the browser gives a position)
function Recenter({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], 15);
  }, [target, map]);
  return null;
}

export default function Position() {
  const { user, setUser } = useAuth();
  const [pending, setPending] = useState(null); // chosen but not saved yet
  const [focus, setFocus] = useState(null);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const saved = user.location ? pointToLatLng(user.location) : null;

  const handleLocate = () => {
    setError('');
    setSuccess('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser. Click on the map instead.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPending(point);
        setFocus(point);
        setLocating(false);
      },
      () => {
        setError('Location access was refused. Click on the map to set your position manually.');
        setLocating(false);
      }
    );
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const data = await updatePosition(latLngToPoint(pending));
      setUser((u) => ({ ...u, ...data }));
      setPending(null);
      setSuccess('Position saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    setError('');
    setSuccess('');
    try {
      const data = await updateDisponibilite(!user.disponible);
      setUser((u) => ({ ...u, ...data }));
      setSuccess(data.disponible ? 'You are now available.' : 'You are now unavailable.');
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>My position</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card availability">
        <div>
          <h2>Availability</h2>
          <span className={`badge ${user.disponible ? 'badge-terminee' : 'badge-a_prendre'}`}>
            {user.disponible ? 'Available' : 'Unavailable'}
          </span>
          <p className="muted">You must be available and have a position to search for interventions.</p>
        </div>
        <button className="btn btn-secondary" onClick={handleToggle}>
          {user.disponible ? 'Set unavailable' : 'Set available'}
        </button>
      </div>

      <div className="card">
        <h2>Last saved position</h2>
        {saved ? (
          <p className="coords">
            {saved[0].toFixed(5)}, {saved[1].toFixed(5)}
            <br />
            updated {new Date(user.locationUpdatedAt).toLocaleString()}
          </p>
        ) : (
          <p className="muted">No position saved yet.</p>
        )}

        <div className="position-actions">
          <button className="btn" onClick={handleLocate} disabled={locating}>
            {locating ? 'Locating...' : 'Use my current location'}
          </button>
          <button className="btn" onClick={handleSave} disabled={!pending || saving}>
            {saving ? 'Saving...' : 'Save this position'}
          </button>
        </div>
      </div>

      <div className="card map-card">
        <MapView center={saved || CASA_CENTER} zoom={saved ? 13 : 11}>
          {saved && (
            <CircleMarker
              center={saved}
              radius={9}
              pathOptions={{ color: '#4f46e5', fillColor: '#4f46e5', fillOpacity: 0.8 }}
            />
          )}
          <MapPicker position={pending} onPick={setPending} />
          <Recenter target={focus} />
        </MapView>
      </div>
      <p className="map-hint">
        {pending
          ? `New position: ${pending.lat.toFixed(5)}, ${pending.lng.toFixed(5)} (not saved yet)`
          : 'The blue dot is your saved position. Click on the map to choose a new one.'}
      </p>
    </>
  );
}