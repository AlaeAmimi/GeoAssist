import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Marker, Popup } from 'react-leaflet';
import MapView from '../../components/MapView';
import SiteCard from '../../components/SiteCard';
import { getSites } from '../../services/sites';
import { getSecteurs } from '../../services/secteurs';
import { pointToLatLng } from '../../utils/geo';

export default function Sites() {
  const { state } = useLocation();
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getSites(), getSecteurs()])
      .then(([sitesData, secteursData]) => {
        setSites(sitesData);
        setSecteurs(secteursData);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load data'))
      .finally(() => setLoading(false));
  }, []);

  // replace the edited site in the list
  const handleUpdated = (updated) => {
    setSites((list) => list.map((s) => (s._id === updated._id ? updated : s)));
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <>
      <div className="page-header">
        <h1>My sites</h1>
        <Link to="/client/sites/new" className="btn">
          New site
        </Link>
      </div>

      {state?.created && <div className="alert alert-success">Site created successfully.</div>}

      <div className="card map-card">
        <MapView secteurs={secteurs}>
          {sites.map((site) => (
            <Marker key={site._id} position={pointToLatLng(site.location)}>
              <Popup>
                <strong>{site.nom}</strong>
                <br />
                {site.secteur.libelle}
              </Popup>
            </Marker>
          ))}
        </MapView>
      </div>

      {sites.length === 0 ? (
        <p className="empty">You have no site yet.</p>
      ) : (
        <div className="grid">
          {sites.map((site) => (
            <SiteCard key={site._id} site={site} onUpdated={handleUpdated} />
          ))}
        </div>
      )}
    </>
  );
}