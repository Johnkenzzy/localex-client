import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api";
import API from "../../../api/axios";
import { useAuthContext } from "../hooks/useAuth";
import { clearToken } from '../api';

const TOKEN_KEY = "accessToken";
const USER_KEY = "authUser";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuthContext();

  useEffect(() => {
    const handleAuth = async () => {
      clearToken();
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");
      const error = params.get("error");

      if (!token) {
        clearToken();
        navigate("/login", { replace: true });
      }

      if (error) {
        // Maybe show toast, or navigate to /login with error message
        clearToken();
        navigate(`/login?error=${error}`, { replace: true });
      }

      // Save token
      localStorage.setItem(TOKEN_KEY, token);
      API.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      try {
        // Fetch current user from backend
        const data = await getCurrentUser();

        if (data?.user) {
          setUser(data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
          navigate("/dashboard", { replace: true });
        } else {
          throw new Error("No user returned from server");
        }
      } catch (err) {
        console.error("AuthCallback error:", err);
        clearToken();
        navigate("/login", { replace: true });
      }
    };

    handleAuth();
  }, [navigate, setUser]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <p className="text-lg text-gray-700">Finishing sign in...</p>
    </div>
  );
}
