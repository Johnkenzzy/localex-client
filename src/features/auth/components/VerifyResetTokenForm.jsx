import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuth";

export default function VerifyResetTokenForm() {
  const { handleVerifyResetToken } = useAuthContext();
  const [token, setToken] = useState("");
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
    setLoading(true);

    try {
      await handleVerifyResetToken(email, token);
      setSuccess("Token verified ✅ Redirecting...");
      setTimeout(() => navigate("/reset-password", { replace: true }), 1500);
      // setTimeout(() => (window.location.href = "/reset-password"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid token");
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
        <h2 className="text-2xl font-bold text-center">Verify Reset Code 🔐</h2>
        <p className="text-muted text-center mb-6">
          Enter the reset code sent to <strong>{email}</strong>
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
          <label className="block font-medium mb-1">Reset Code</label>
          <input
            type="text"
            placeholder="Enter your reset code"
            value={token}
            onChange={(e) => setToken(e.target.value)}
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
          {loading ? "Verifying..." : "Verify Code"}
        </button>
      </form>
    </div>
  );
}
