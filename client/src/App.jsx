import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Layout from './components/layout/Layout.jsx';
import { FeatureFlag } from './shared/featureFlags.jsx';
import Profile from './features/audit-profile/Profile.jsx';
import Admin from './features/analytics-admin/Admin.jsx';
import TrashView from './features/trash/TrashView.jsx';
import PublicShare from './features/sharing/PublicShare.jsx';

const Protected = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const GuestOnly = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader">Loading…</div>;
  if (user) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/" element={<Protected><Layout><Dashboard /></Layout></Protected>} />
      <Route path="/profile" element={<Protected><Layout><FeatureFlag name="audit-profile"><Profile /></FeatureFlag></Layout></Protected>} />
      <Route path="/admin" element={<Protected><Layout><FeatureFlag name="analytics-admin"><Admin /></FeatureFlag></Layout></Protected>} />
      <Route path="/trash" element={<Protected><Layout><FeatureFlag name="trash"><TrashView /></FeatureFlag></Layout></Protected>} />
      <Route path="/share/:slug" element={<FeatureFlag name="sharing"><PublicShare /></FeatureFlag>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
