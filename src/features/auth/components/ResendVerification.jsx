import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuth";

export default function ResendVerificationForm() {
  const { handleResendVerification } = useAuthContext();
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
      await handleResendVerification(email); // <- takes email in body
      setSuccess("Verification email sent! Please check your inbox.");
      setTimeout(() => navigate("/verify-email", { replace: true }), 1500);
      // setTimeout(() => (window.location.href = "/verify-email"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend verification");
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
        <h2 className="text-2xl font-bold text-center text-text">
          Verify Your Email 📩
        </h2>
        <p className="text-muted text-center mb-6">
          Enter your email address to resend the verification link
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

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`btn w-full py-3 rounded-lg font-semibold text-white transition ${
            loading ? "btn-disabled" : "bg-brand hover:bg-brand-dark"
          }`}
        >
          {loading ? "Sending..." : "Resend Verification"}
        </button>

        {/* Links */}
        <div className="flex flex-col sm:flex-row justify-between mt-4 text-sm gap-2 sm:gap-0">
          <a href="/login" className="text-brand hover:text-brand-dark">
            Back to Login
          </a>
          <a href="/register" className="text-brand hover:text-brand-dark">
            Need an account? Sign Up
          </a>
        </div>
      </form>
    </div>
  );
}
