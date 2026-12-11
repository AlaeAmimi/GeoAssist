import { useState } from 'react';
import { Link } from 'react-router-dom';
import { updateSite } from '../services/sites';

export default function SiteCard({ site, onUpdated }) {
  const [editing, setEditing] = useState(false);
  const [nom, setNom] = useState(site.nom);
  const [adresse, setAdresse] = useState(site.adresse);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await updateSite(site._id, { nom, adresse });
      onUpdated({ ...site, nom: updated.nom, adresse: updated.adresse });
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setNom(site.nom);
    setAdresse(site.adresse);
    setError('');
    setEditing(false);
  };

  if (editing) {
    return (
      <form className="card site-card" onSubmit={handleSave}>
        {error && <div className="alert alert-error">{error}</div>}

        <label>Name</label>
        <input value={nom} onChange={(e) => setNom(e.target.value)} required />

        <label>Address</label>
        <input value={adresse} onChange={(e) => setAdresse(e.target.value)} required />

        <p className="muted">The location and the sector can't be edited here.</p>

        <div className="form-actions">
          <button className="btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="card site-card">
      <h3>{site.nom}</h3>
      <p className="muted">{site.adresse}</p>
      <span className={`sector-pill ${site.secteur.actif ? '' : 'inactive'}`}>
        {site.secteur.libelle}
        {!site.secteur.actif && ' (inactive)'}
      </span>
      <span className="coords">
        {site.location.coordinates[1].toFixed(4)}, {site.location.coordinates[0].toFixed(4)}
      </span>
      <div className="card-actions">
        <button className="link-btn" onClick={() => setEditing(true)}>
          Edit
        </button>
        {site.secteur.actif && (
          <Link to={`/client/interventions/new?site=${site._id}`} className="link-btn">
            Report a breakdown
          </Link>
        )}
      </div>
    </div>
  );
}