import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MapView from '../../components/MapView';
import MapPicker from '../../components/MapPicker';
import { createSite } from '../../services/sites';
import { getSecteurs } from '../../services/secteurs';
import { latLngToPoint } from '../../utils/geo';

export default function CreateSite() {
  const navigate = useNavigate();
  const [secteurs, setSecteurs] = useState([]);
  const [nom, setNom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [secteurId, setSecteurId] = useState('');
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getSecteurs()
      .then(setSecteurs)
      .catch((err) => setError(err.response?.data?.message || 'Could not load sectors'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!position) {
      setError('Click on the map to place the site');
      return;
    }

    setSubmitting(true);
    try {
      await createSite({
        nom,
        adresse,
        secteur: secteurId,
        location: latLngToPoint(position),
      });
      navigate('/client/sites', { state: { created: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  // only active sectors can be chosen for a new site
  const activeSecteurs = secteurs.filter((s) => s.actif);

  return (
    <>
      <div className="page-header">
        <h1>New site</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card">
          <label>Name</label>
          <input value={nom} onChange={(e) => setNom(e.target.value)} required />

          <label>Address</label>
          <input value={adresse} onChange={(e) => setAdresse(e.target.value)} required />

          <label>Sector</label>
          <select value={secteurId} onChange={(e) => setSecteurId(e.target.value)} required>
            <option value="">Choose a sector</option>
            {activeSecteurs.map((s) => (
              <option key={s._id} value={s._id}>
                {s.libelle}
              </option>
            ))}
          </select>
        </div>

        <div className="card map-card">
          <MapView secteurs={secteurs}>
            <MapPicker position={position} onPick={setPosition} />
          </MapView>
        </div>
        <p className="map-hint">
          {position
            ? `Selected point: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`
            : 'Click on the map to place the site inside its sector.'}
        </p>

        <div className="form-actions">
          <button className="btn" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create site'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/client/sites')}>
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}