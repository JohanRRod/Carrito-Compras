import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// <ProtectedRoute>            → requiere login
// <ProtectedRoute rol="admin"> → requiere login y rol admin
export default function ProtectedRoute({ children, rol }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-4">Cargando...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (rol && user.rol !== rol) return <Navigate to="/" replace />;

  return children;
}