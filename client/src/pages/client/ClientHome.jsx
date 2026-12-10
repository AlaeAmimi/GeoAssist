import { useAuth } from '../../context/AuthContext';

export default function ClientHome() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h2>Client space</h2>
      <p>Welcome {user.nom}</p>
    </div>
  );
}