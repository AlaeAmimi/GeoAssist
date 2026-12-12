import { useEffect, useState } from 'react';
import { getStats } from '../../services/statistiques';

export default function Dashboard() {
  const [stats, setStats] = useState([]);
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    const params = {};
    if (debut) params.debut = debut;
    if (fin) params.fin = fin;

    getStats(params)
      .then(setStats)
      .catch((err) => setError(err.response?.data?.message || 'Could not load statistics'))
      .finally(() => setLoading(false));
  }, [debut, fin]);

  const total = stats.reduce((sum, s) => sum + s.total, 0);
  const terminees = stats.reduce((sum, s) => sum + s.terminees, 0);

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="card filters">
        <div>
          <label>From</label>
          <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} />
        </div>
        <div>
          <label>To</label>
          <input type="date" value={fin} onChange={(e) => setFin(e.target.value)} />
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setDebut('');
            setFin('');
          }}
        >
          Reset
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : stats.length === 0 ? (
        <p className="empty">No intervention on this period.</p>
      ) : (
        <>
          <div className="grid">
            <div className="card stat">
              <div className="info-label">Interventions</div>
              <div className="stat-value">{total}</div>
            </div>
            <div className="card stat">
              <div className="info-label">Finished</div>
              <div className="stat-value">{terminees}</div>
            </div>
          </div>

          <div className="card">
            <table>
              <thead>
                <tr>
                  <th>Sector</th>
                  <th>Total</th>
                  <th>Finished</th>
                  <th>Average resolution time</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((s) => (
                  <tr key={s.secteurId}>
                    <td>
                      {s.libelle}{' '}
                      {!s.actif && <span className="badge badge-a_prendre">inactive</span>}
                    </td>
                    <td>{s.total}</td>
                    <td>{s.terminees}</td>
                    <td>
                      {s.delaiMoyenMinutes === null ? '—' : `${s.delaiMoyenMinutes} min`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}