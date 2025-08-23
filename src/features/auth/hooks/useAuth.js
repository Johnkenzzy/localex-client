import { useState, useEffect } from "react";
import {
  login,
  registerUser,
  getCurrentUser,
  logout,
  googleLogin,
  verifyEmail,
  resendVerification,
  initAuth,
} from "../api";

const USER_KEY = "authUser";

export const useAuth = () => {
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

  const handleLogout = async () => {
    await logout();
    setUser(null);
    localStorage.removeItem(USER_KEY);
  };

  return {
    user,
    setUser, // exposed so AuthCallback can call setUser(data.user)
    loading,
    handleLogin,
    handleRegister,
    handleGoogleLogin,
    handleVerifyEmail,
    handleResendVerification,
    handleLogout,
  };
};
