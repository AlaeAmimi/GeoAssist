import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { Circle, CircleMarker, useMap } from 'react-leaflet';
import MapView from '../../components/MapView';
import { useAuth } from '../../context/AuthContext';
import { findNearby, claimIntervention } from '../../services/interventions';
import { CASA_CENTER, pointToLatLng } from '../../utils/geo';

// zooms the map so the whole search circle is visible
function FitRadius({ lat, lng, meters }) {
  const map = useMap();
  useEffect(() => {
    // square of side 2 x radius centred on the technician
    map.fitBounds(L.latLng(lat, lng).toBounds(meters * 2));
  }, [lat, lng, meters, map]);
  return null;
}

export default function Search() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rayon, setRayon] = useState(5);
  const [searchedRayon, setSearchedRayon] = useState(null);
  const [results, setResults] = useState(null); // null = no search done yet
  const [searching, setSearching] = useState(false);
  const [claimingId, setClaimingId] = useState(null);
  const [error, setError] = useState('');

  const position = user.location ? pointToLatLng(user.location) : null;

  const runSearch = async (km) => {
    setError('');
    setSearching(true);
    try {
      const data = await findNearby(km);
      setResults(data);
      setSearchedRayon(km);
    } catch (err) {
      setResults(null);
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const km = Number(rayon);
    if (!Number.isFinite(km) || km < 0.1 || km > 50) {
      setError('The radius must be between 0.1 and 50 km');
      return;
    }
    runSearch(km);
  };

  const handleClaim = async (id) => {
    setError('');
    setClaimingId(id);
    try {
      await claimIntervention(id, searchedRayon);
      navigate(`/technicien/missions/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
      setClaimingId(null);
      runSearch(searchedRayon); // refresh: someone may have taken it
    }
  };

  if (!user.disponible || !position) {
    return (
      <>
        <div className="page-header">
          <h1>Nearby interventions</h1>
        </div>
        <div className="card empty">
          <p>
            {!user.disponible
              ? 'You are unavailable.'
              : 'You have not saved a position yet.'}{' '}
            You need to be available and to have a position before you can search.
          </p>
          <Link to="/technicien/position" className="btn">
            Go to my position
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Nearby interventions</h1>
      </div>

      <form className="card search-form" onSubmit={handleSearch}>
        <div>
          <label>Radius (km)</label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="50"
            value={rayon}
            onChange={(e) => setRayon(e.target.value)}
            required
          />
        </div>
        <button className="btn" disabled={searching}>
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card map-card">
        <MapView center={position || CASA_CENTER} zoom={13}>
          <CircleMarker
            center={position}
            radius={9}
            pathOptions={{ color: '#4f46e5', fillColor: '#4f46e5', fillOpacity: 0.8 }}
          />
          {searchedRayon && (
            <>
              <Circle
                center={position}
                radius={searchedRayon * 1000}
                pathOptions={{ color: '#4f46e5', weight: 1.5, fillOpacity: 0.05 }}
              />
              <FitRadius lat={position[0]} lng={position[1]} meters={searchedRayon * 1000} />
            </>
          )}
        </MapView>
      </div>

      {results !== null &&
        (results.length === 0 ? (
          <p className="empty">No open intervention within {searchedRayon} km.</p>
        ) : (
          <>
            <p className="muted">
              {results.length === 5
                ? 'Showing the 5 nearest interventions.'
                : `${results.length} intervention(s) found.`}
            </p>
            {results.map((r) => (
              <div className="card result-row" key={r._id}>
                <div className="result-info">
                  <h3>{r.titre}</h3>
                  <p className="muted">
                    {r.siteNom} · {r.secteur}
                  </p>
                </div>
                <div className="distance">{r.distanceKm} km</div>
                <button
                  className="btn"
                  disabled={claimingId !== null}
                  onClick={() => handleClaim(r._id)}
                >
                  {claimingId === r._id ? 'Claiming...' : 'Take it'}
                </button>
              </div>
            ))}
          </>
        ))}
    </>
  );
}