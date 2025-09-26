import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuth";

export default function ForgotPasswordForm() {
  const { handleInitiateResetPassword } = useAuthContext();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await handleInitiateResetPassword(email);
      localStorage.setItem("resetEmail", email);
      setSuccess("Password reset email sent 📩 Check your inbox");
      setTimeout(() => navigate("/verify-reset", { replace: true }), 1500);
      // setTimeout(() => (window.location.href = "/verify-reset"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset email");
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
        <h2 className="text-2xl font-bold text-center">Forgot Password 🔑</h2>
        <p className="text-muted text-center mb-6">
          Enter your email to receive a reset code
        </p>

        {error && (
          <div className="bg-error-bg text-error-text p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-success-bg text-success-text p-3 rounded-lg mb-4 text-sm">
            {success}
          </div>
        )}

        <div className="mb-4">
          <label className="block font-medium mb-1">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input w-full border border-border bg-bg text-text"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`btn w-full py-3 rounded-lg font-semibold text-white transition ${
            loading ? "btn-disabled" : "bg-brand hover:bg-brand-dark"
          }`}
        >
          {loading ? "Sending..." : "Send Reset Token"}
        </button>
      </form>
    </div>
  );
}
