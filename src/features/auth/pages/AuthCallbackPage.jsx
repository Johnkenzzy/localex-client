import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api"; // Adjust path if needed
import API from "../../../api/axios"; // Your axios instance
import { useAuth } from "../hooks/useAuth";

const TOKEN_KEY = "accessToken";
const USER_KEY = "authUser";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  useEffect(() => {
    const handleAuth = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");
      const error = params.get("error");

      if (!token) {
        navigate("/login");
        return;
      }

      if (error) {
        // Maybe show toast, or navigate to /login with error message
        navigate(`/login?error=${error}`);
        return;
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
          navigate("/dashboard");
        } else {
          throw new Error("No user returned from API");
        }
      } catch (err) {
        console.error("AuthCallback error:", err);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        navigate("/login");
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
