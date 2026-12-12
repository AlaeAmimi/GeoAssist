import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  client: [
    { to: '/client/sites', label: 'My sites' },
    { to: '/client/interventions', label: 'Interventions' },
    { to: '/client/dashboard', label: 'Dashboard' },
  ],
  technicien: [
    { to: '/technicien/position', label: 'My position' },
    { to: '/technicien/search', label: 'Nearby search' },
    { to: '/technicien/missions', label: 'My missions' },
  ],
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
      <div className="navbar-inner">
        <span className="brand">GeoAssist</span>

        <div className="nav-center">
          {LINKS[user.role].map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="nav-user">
          <span>{user.nom}</span>
          <button className="nav-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}