import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuth";

export default function ResetPasswordForm() {
  const { handleResetPassword } = useAuthContext();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const savedEmail = localStorage.getItem("resetEmail");
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      await handleResetPassword(email, newPassword);
      setSuccess("Password updated 🎉 Redirecting to login...");
      setTimeout(() => (navigate("/login", { replace: true })), 1500);
      // setTimeout(() => (window.location.href = "/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
      setTimeout(() => navigate("/login", { replace: true }), 1500);
      // setTimeout(() => (window.location.href = "/login"), 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg text-text p-4">
      <form
        onSubmit={onSubmit}
        className="card w-full max-w-md p-6 sm:p-8 rounded-2xl shadow-md"
      >
        <h2 className="text-2xl font-bold text-center">Reset Password 🔑</h2>
        <p className="text-muted text-center mb-6">
          Enter your new password below
        </p>

        {error && (
          <div className="bg-error-bg text-error-text p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-success-bg text-success-text p-3 rounded-lg mb-4 text-sm">
            Password reset successful! You can now{" "}
            <a href="/login" className="text-brand hover:text-brand-dark">
              login
            </a>
            .
          </div>
        )}

        {/* New Password */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">
            New Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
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

        {/* Confirm New Password */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">
            Confirm New Password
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
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}
