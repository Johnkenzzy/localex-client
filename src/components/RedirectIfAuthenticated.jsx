import { Navigate } from "react-router-dom";
import { useAuthContext } from "../features/auth/hooks/useAuth";

export default function RedirectIfAuthenticated({ children }) {
  const { user, loading } = useAuthContext();

  if (loading) return <div className="text-center mt-10">Loading...</div>;

  if (user) return <Navigate to="/dashboard" replace />;

  return children;
}
