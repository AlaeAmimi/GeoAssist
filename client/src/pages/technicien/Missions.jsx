import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { getInterventions } from '../../services/interventions';
import { STATUS_LABELS } from '../../utils/status';

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [statut, setStatut] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getInterventions(statut ? { statut } : {})
      .then(setMissions)
      .catch((err) => setError(err.response?.data?.message || 'Could not load missions'))
      .finally(() => setLoading(false));
  }, [statut]);

  // a technician has at most one active mission
  const active = missions.find((m) => m.statut === 'affectee' || m.statut === 'en_cours');

  return (
    <>
      <div className="page-header">
        <h1>My missions</h1>
      </div>

      {active && (
        <div className="card active-mission">
          <div>
            <div className="info-label">Current mission</div>
            <h2>{active.titre}</h2>
            <p className="muted">
              {active.site.nom} · {active.secteur.libelle}
            </p>
          </div>
          <div className="active-mission-side">
            <StatusBadge statut={active.statut} />
            <Link to={`/technicien/missions/${active._id}`} className="btn">
              Open
            </Link>
          </div>
        </div>
      )}

      <div className="card filters">
        <div>
          <label>Status</label>
          <select value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="">All</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : missions.length === 0 ? (
        <p className="empty">No mission found.</p>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Site</th>
                <th>Sector</th>
                <th>Status</th>
                <th>Reported</th>
              </tr>
            </thead>
            <tbody>
              {missions.map((m) => (
                <tr key={m._id}>
                  <td>
                    <Link to={`/technicien/missions/${m._id}`}>{m.titre}</Link>
                  </td>
                  <td>{m.site.nom}</td>
                  <td>{m.secteur.libelle}</td>
                  <td>
                    <StatusBadge statut={m.statut} />
                  </td>
                  <td className="muted">{new Date(m.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}