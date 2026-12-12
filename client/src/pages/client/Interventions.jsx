import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { getInterventions } from '../../services/interventions';
import { getSecteurs } from '../../services/secteurs';
import { STATUS_LABELS } from '../../utils/status';

export default function Interventions() {
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [statut, setStatut] = useState('');
  const [secteur, setSecteur] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // the sector list for the filter, loaded once
  useEffect(() => {
    getSecteurs()
      .then(setSecteurs)
      .catch(() => {});
  }, []);

  // the list is loaded again each time a filter changes
  useEffect(() => {
    setLoading(true);
    setError('');

    const params = {};
    if (statut) params.statut = statut;
    if (secteur) params.secteur = secteur;

    getInterventions(params)
      .then(setInterventions)
      .catch((err) => setError(err.response?.data?.message || 'Could not load interventions'))
      .finally(() => setLoading(false));
  }, [statut, secteur]);

  const resetFilters = () => {
    setStatut('');
    setSecteur('');
  };

  return (
    <>
      <div className="page-header">
        <h1>My interventions</h1>
        <Link to="/client/interventions/new" className="btn">
          Report a breakdown
        </Link>
      </div>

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

        <div>
          <label>Sector</label>
          <select value={secteur} onChange={(e) => setSecteur(e.target.value)}>
            <option value="">All</option>
            {secteurs.map((s) => (
              <option key={s._id} value={s._id}>
                {s.libelle}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn btn-secondary" onClick={resetFilters}>
          Reset
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : interventions.length === 0 ? (
        <p className="empty">No intervention found.</p>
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
              {interventions.map((i) => (
                <tr key={i._id}>
                  <td>
                    <Link to={`/client/interventions/${i._id}`}>{i.titre}</Link>
                   </td>
                  <td>{i.site.nom}</td>
                  <td>{i.secteur.libelle}</td>
                  <td>
                    <StatusBadge statut={i.statut} />
                  </td>
                  <td className="muted">{new Date(i.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}