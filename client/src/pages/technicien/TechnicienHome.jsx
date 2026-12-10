import { useAuth } from '../../context/AuthContext';

export default function TechnicienHome() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h2>Technician space</h2>
      <p>Welcome {user.nom}</p>
    </div>
  );
}