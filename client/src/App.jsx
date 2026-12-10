import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/auth/Login';
import ClientHome from './pages/client/ClientHome';
import TechnicienHome from './pages/technicien/TechnicienHome';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute role="client" />}>
        <Route path="/client" element={<ClientHome />} />
      </Route>

      <Route element={<ProtectedRoute role="technicien" />}>
        <Route path="/technicien" element={<TechnicienHome />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}