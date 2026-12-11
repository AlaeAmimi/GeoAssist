import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getSites } from '../../services/sites';
import { createIntervention } from '../../services/interventions';

export default function ReportBreakdown() {
  const [searchParams] = useSearchParams();
  const [sites, setSites] = useState([]);
  const [siteId, setSiteId] = useState(searchParams.get('site') || '');
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getSites()
      .then(setSites)
      .catch((err) => setError(err.response?.data?.message || 'Could not load sites'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await createIntervention({ site: siteId, titre, description });
      setSuccess('Breakdown reported. A technician can now take it.');
      setTitre('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Server unreachable');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  // a site whose sector is inactive can't receive a new report
  const reportableSites = sites.filter((s) => s.secteur.actif);

  return (
    <>
      <div className="page-header">
        <h1>Report a breakdown</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {reportableSites.length === 0 ? (
        <div className="card empty">
          <p>You need a site in an active sector before you can report a breakdown.</p>
          <Link to="/client/sites/new" className="btn">
            Create a site
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="card">
            <label>Site</label>
            <select value={siteId} onChange={(e) => setSiteId(e.target.value)} required>
              <option value="">Choose a site</option>
              {reportableSites.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.nom} ({s.secteur.libelle})
                </option>
              ))}
            </select>

            <label>Title</label>
            <input value={titre} onChange={(e) => setTitre(e.target.value)} required />

            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <button className="btn" disabled={submitting}>
              {submitting ? 'Sending...' : 'Report breakdown'}
            </button>
          </div>
        </form>
      )}
    </>
  );
}