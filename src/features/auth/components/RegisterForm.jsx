import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuth";

export default function RegisterForm() {
  const { handleRegister, handleGoogleLogin } = useAuthContext();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await handleRegister({ name, email, password });
      localStorage.setItem("pendingEmail", email);
      setTimeout(() => navigate("/verify-email", { replace: true }), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const onGoogleRegister = async () => {
    if (googleLoading) return;
    setError("");
    setGoogleLoading(true);
    try {
      await handleGoogleLogin();
    } catch (err) {
      setError(err.response?.data?.message || "Google sign-up failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg text-text p-4">
      <form
        onSubmit={onSubmit}
        className="card w-full max-w-md p-6 sm:p-8 rounded-2xl shadow-md"
      >
        <h2 className="text-2xl font-bold text-center text-text">
          Create an Account ✨
        </h2>
        <p className="text-muted text-center mb-6">Join us and get started</p>

        {error && (
          <div className="bg-error-bg text-error-text p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Full Name */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">Full Name</label>
          <input
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="input w-full border border-border bg-bg text-text"
          />
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input w-full border border-border bg-bg text-text"
          />
        </div>

        {/* Password */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input w-full border border-border bg-bg text-text pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-3 flex items-center text-muted hover:text-text"
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">
            Confirm Password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="input w-full border border-border bg-bg text-text"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`btn w-full py-3 rounded-lg font-semibold text-white transition ${
            loading ? "btn-disabled" : "bg-brand hover:bg-brand-dark"
          }`}
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        {/* Divider */}
        <div className="flex items-center my-6 gap-2">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="px-2 text-gray-500 text-sm">or</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>

        {/* Google Register */}
        <button
          type="button"
          onClick={onGoogleRegister}
          disabled={googleLoading}
          className={`btn w-full flex items-center justify-center gap-2 ${
            googleLoading
              ? "btn-disabled bg-surface text-muted"
              : "btn-outline bg-bg hover:bg-surface text-text border border-border"
          }`}
        >
          {googleLoading ? (
            <span className="flex items-center gap-2 text-muted">
              <svg
                className="animate-spin h-5 w-5 text-muted"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
              Connecting...
            </span>
          ) : (
            <>
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                alt="Google"
                className="w-5 h-5 mr-2"
              />
              <span className="font-medium">Sign up with Google</span>
            </>
          )}
        </button>

        {/* Links */}
        <div className="flex flex-col sm:flex-row justify-between mt-4 text-sm gap-2 sm:gap-0">
          <a href="/login" className="text-brand hover:text-brand-dark">
            Already have an account? Login
          </a>
        </div>
      </form>
    </div>
  );
}
