import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // if using cookies for auth
});

// Login
export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
};

// Register
export const registerUser = async (formData) => {
  const { data } = await api.post('/auth/register', formData);
  return data;
};

// Google SSO
export const googleLogin = async (token) => {
  const { data } = await api.post('/auth/google', { token });
  return data;
};

// Get current user
export const getCurrentUser = async () => {
  const { data } = await api.get('/users/me');
  return data;
};

// Logout
export const logout = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};