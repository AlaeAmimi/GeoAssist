import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Marker } from 'react-leaflet';
import MapView from '../../components/MapView';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getIntervention, addNote, changeStatus } from '../../services/interventions';
import { pointToLatLng } from '../../utils/geo';
import { STATUS_LABELS } from '../../utils/status';

export default function InterventionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [intervention, setIntervention] = useState(null);
  const [texte, setTexte] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => getIntervention(id).then(setIntervention), [id]);

  useEffect(() => {
    load()
      .catch((err) => setError(err.response?.data?.message || 'Could not load the intervention'))
      .finally(() => setLoading(false));
  }, [load]);

  const handleNote = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await addNote(id, texte);
      setTexte('');
      await load(); // reload to show the note with its author's name
      setSuccess('Note added.');
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setBusy(false);
    }
  };

  const handleStatus = async (cible) => {
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await changeStatus(id, cible);
      await load();
      setSuccess(`Status changed to "${STATUS_LABELS[cible]}".`);
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setBusy(false);
    }
  };

  const backTo = user.role === 'client' ? '/client/interventions' : '/technicien/missions';

  if (loading) return <p>Loading...</p>;
  if (!intervention) {
    return (
      <>
        <div className="alert alert-error">{error || 'Intervention not found'}</div>
        <Link to={backTo}>Back</Link>
      </>
    );
  }

  const isTechnician = user.role === 'technicien';
  const closed = intervention.statut === 'terminee';

  return (
    <>
      <Link to={backTo} className="back-link">
        ← Back
      </Link>

      <div className="page-header">
        <h1>{intervention.titre}</h1>
        <StatusBadge statut={intervention.statut} />
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <p>{intervention.description}</p>
        <div className="info-grid">
          <div>
            <div className="info-label">Site</div>
            <div className="info-value">{intervention.site.nom}</div>
            <div className="muted">{intervention.site.adresse}</div>
          </div>
          <div>
            <div className="info-label">Sector</div>
            <div className="info-value">{intervention.secteur.libelle}</div>
          </div>
          <div>
            <div className="info-label">Client</div>
            <div className="info-value">{intervention.client.nom}</div>
          </div>
          <div>
            <div className="info-label">Technician</div>
            <div className="info-value">
              {intervention.technicien ? intervention.technicien.nom : 'Not assigned yet'}
            </div>
          </div>
          <div>
            <div className="info-label">Reported</div>
            <div className="info-value">{new Date(intervention.createdAt).toLocaleString()}</div>
          </div>
          {intervention.closedAt && (
            <div>
              <div className="info-label">Closed</div>
              <div className="info-value">{new Date(intervention.closedAt).toLocaleString()}</div>
            </div>
          )}
        </div>

        {isTechnician && intervention.statut === 'affectee' && (
          <button className="btn action-btn" disabled={busy} onClick={() => handleStatus('en_cours')}>
            Start mission
          </button>
        )}
        {isTechnician && intervention.statut === 'en_cours' && (
          <button className="btn action-btn" disabled={busy} onClick={() => handleStatus('terminee')}>
            Finish mission
          </button>
        )}
      </div>

      <div className="card map-card">
        <MapView center={pointToLatLng(intervention.location)} zoom={14}>
          <Marker position={pointToLatLng(intervention.location)} />
        </MapView>
      </div>

      <div className="grid">
        <div className="card">
          <h2>History</h2>
          <ul className="timeline">
            {intervention.historique.map((h) => (
              <li key={h._id}>
                <StatusBadge statut={h.statut} />
                <div className="muted">
                  {h.acteur.nom} · {new Date(h.date).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2>Notes</h2>
          {intervention.notes.length === 0 && <p className="muted">No note yet.</p>}
          {intervention.notes.map((n) => (
            <div className="note" key={n._id}>
              <div className="note-meta">
                {n.auteur.nom} · {new Date(n.date).toLocaleString()}
              </div>
              {n.texte}
            </div>
          ))}

          {closed ? (
            <p className="muted">This intervention is closed, notes can no longer be added.</p>
          ) : (
            <form onSubmit={handleNote}>
              <label>Add a note</label>
              <textarea
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                maxLength={1000}
                required
              />
              <button className="btn" disabled={busy}>
                {busy ? 'Sending...' : 'Add note'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}