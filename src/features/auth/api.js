import API from "../../api/axios";

const TOKEN_KEY = "accessToken";
const USER_KEY = "authUser";

// Helper: set token in headers + localStorage
const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
};

// Helper: clear token
export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  delete API.defaults.headers.common["Authorization"];
};

// --- Auth API functions ---

// Login
export const login = async (email, password) => {
  const { data } = await API.post("/auth/login", { email, password });
  const resData = data.data || data; // normalize

  if (resData.token) setToken(resData.token);

  return resData;
};

// Register
export const registerUser = async (formData) => {
  const { data } = await API.post("/auth/register", formData);
  const resData = data.data || data;

  if (resData.token) setToken(resData.token);

  return resData;
};

// Verify email
export const verifyEmail = async (token) => {
  // token: string
  const { data } = await API.post("/auth/verify-email", { token });
  return data.data || data;
};

// Resend verification email
export const resendVerification = async (email) => {
  const { data } = await API.post("/auth/resend-verification", { email });
  return data.data || data;
};

// Google SSO
export const googleLogin = async () => {
  window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/google`;
};

// Get current user
export const getCurrentUser = async () => {
  const { data } = await API.get("/users/me");
  console.log(data);
  return data.data || data;
};

// Initiate forgot password
export const initiateResetPassword = async (email) => {
  const { data } = await API.post("/auth/forgot-password", { email });
  return data.data || data;
};

// Verify reset token
export const verifyResetToken = async (email, token) => {
  const { data } = await API.post("/auth/verify-reset-token", { email, token });
  return data.data || data;
};

// Reset password
export const resetPassword = async (email, newPassword) => {
  const { data } = await API.post("/auth/reset-password", {
    email,
    newPassword,
  });
  return data.data || data;
};

// Refresh access token
export const refreshToken = async () => {
  const { data } = await API.post("/auth/refresh");
  const resData = data.data || data;
  if (resData.token) setToken(resData.token);
  return resData;
};


// Logout
export const logout = async () => {
  try {
    const { data } = await API.get("/auth/logout");
    clearToken();
    return data;
  } catch {
    clearToken(); // local cleanup even if backend fails
  }
};

// Restore token on app load
export const initAuth = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
};
