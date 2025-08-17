import { useState, useEffect } from 'react';
import { login, registerUser, getCurrentUser, logout } from '../api';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleLogin = async (email, password) => {
    const data = await login(email, password);
    setUser(data.user);
    return data;
  };

  const handleRegister = async (formData) => {
    const data = await registerUser(formData);
    setUser(data.user);
    return data;
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  return { user, loading, handleLogin, handleRegister, handleLogout };
};
