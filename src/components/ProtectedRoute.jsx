import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  // 401 - Guest: no user -> go to login
  if (!user) return <Navigate to="/login" replace />;

  // 403 - Customer trying to access admin page
  // Support BOTH formats: is_admin (Laravel) and role (old code)
  const isAdmin = user.is_admin === true || user.is_admin === 1 || user.role === 'admin';

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}