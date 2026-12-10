import { useEffect, useState } from 'react';
import { getSites } from '../../services/sites';

export default function Sites() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getSites()
      .then(setSites)
      .catch((err) => setError(err.response?.data?.message || 'Could not load sites'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <>
      <h1>My sites</h1>
      {sites.length === 0 ? (
        <p className="empty">You have no site yet.</p>
      ) : (
        <div className="grid">
          {sites.map((site) => (
            <div className="card" key={site._id}>
              <h3>{site.nom}</h3>
              <p className="muted">{site.adresse}</p>
              <p>
                {site.secteur.libelle}{' '}
                {!site.secteur.actif && <span className="badge badge-a_prendre">inactive</span>}
              </p>
              <p className="muted">
                {site.location.coordinates[1].toFixed(4)}, {site.location.coordinates[0].toFixed(4)}
              </p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}