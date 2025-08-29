// components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../features/auth/hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuthContext();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!localStorage.getItem('accessToken')) return <Navigate to="/login" />;

  return children;
}
