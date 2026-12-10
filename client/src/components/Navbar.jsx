import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  client: [{ to: '/client/sites', label: 'My sites' }],
  technicien: [],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <span className="brand">GeoAssist</span>
      <div className="nav-links">
        {user.role === 'client' ? (
          <NavLink to="/client/sites">
            My sites
          </NavLink>
        ) : null}
        <span className="muted">
          {user.nom} ({user.role})
        </span>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}