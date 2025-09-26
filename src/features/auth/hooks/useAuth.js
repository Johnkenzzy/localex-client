import { useState, useEffect, createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext(null);

import {
  login,
  registerUser,
  getCurrentUser,
  logout,
  googleLogin,
  verifyEmail,
  resendVerification,
  initAuth,
  initiateResetPassword,
  verifyResetToken,
  resetPassword,
} from "../api";

const USER_KEY = "authUser";

export const useAuth = () => {
  // Restore user on mount
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      if (!saved || saved === "undefined") return null;
      return JSON.parse(saved);
    } catch (err) {
      console.error("Failed to parse user from localStorage:", err);
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    initAuth(); // restore token from localStorage

    const fetchUser = async () => {
      try {

        const data = await getCurrentUser();
        setUser(data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      } catch {
        setUser(null);
        localStorage.removeItem(USER_KEY);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // --- Auth methods ---
  const handleLogin = async (email, password) => {
    const data = await login(email, password);
    setUser(data.user);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
  };

  const handleRegister = async (formData) => {
    const data = await registerUser(formData);
    setUser(data.user);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data;
  };

  const handleGoogleLogin = async () => {
    await googleLogin();
  };

  const handleLogout = async () => {
    try {
      await logout(); // backend call
    } catch {
      // still continue to cleanup + redirect
    } finally {
      setUser(null);
      localStorage.removeItem(USER_KEY);
      navigate("/login", { replace: true });
    }
  };

  // --- Email verification methods ---
  const handleVerifyEmail = async (token) => {
    const data = await verifyEmail(token);
    if (data.user) {
      setUser(data.user);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return data;
  };

  const handleResendVerification = async (email) => {
    const data = await resendVerification(email);
    return data;
  };

  // --- Password reset flow ---
  const handleInitiateResetPassword = async (email) => {
    return await initiateResetPassword(email);
  };

  const handleVerifyResetToken = async (email, token) => {
    return await verifyResetToken(email, token);
  };

  const handleResetPassword = async (email, newPassword) => {
    return await resetPassword(email, newPassword);
  };

  return {
    user,
    setUser, // exposed so AuthCallback can call setUser(data.user)
    loading,
    handleLogin,
    handleRegister,
    handleGoogleLogin,
    handleLogout,
    handleVerifyEmail,
    handleResendVerification,
    handleInitiateResetPassword,
    handleVerifyResetToken,
    handleResetPassword,
  };
};

export const useAuthContext = () => {
  return useContext(AuthContext);
};