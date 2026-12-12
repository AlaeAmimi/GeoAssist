import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/auth/Login';
import Sites from './pages/client/Sites';
import CreateSite from './pages/client/CreateSite';
import ReportBreakdown from './pages/client/ReportBreakdown';
import Interventions from './pages/client/Interventions';
import Dashboard from './pages/client/Dashboard';
import InterventionDetail from './pages/shared/InterventionDetail';
import Position from './pages/technicien/Position';
import Search from './pages/technicien/Search';
import Missions from './pages/technicien/Missions';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute role="client" />}>
        <Route path="/client" element={<Navigate to="/client/sites" replace />} />
        <Route path="/client/sites" element={<Sites />} />
        <Route path="/client/sites/new" element={<CreateSite />} />
        <Route path="/client/interventions" element={<Interventions />} />
        <Route path="/client/interventions/new" element={<ReportBreakdown />} />
        <Route path="/client/interventions/:id" element={<InterventionDetail />} />
        <Route path="/client/dashboard" element={<Dashboard />} />
      </Route>

      <Route element={<ProtectedRoute role="technicien" />}>
        <Route path="/technicien" element={<Navigate to="/technicien/position" replace />} />
        <Route path="/technicien/position" element={<Position />} />
        <Route path="/technicien/search" element={<Search />} />
        <Route path="/technicien/missions" element={<Missions />} />
        <Route path="/technicien/missions/:id" element={<InterventionDetail />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}