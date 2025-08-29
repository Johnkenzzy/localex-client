import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuth";

export default function VerifyEmailForm() {
  const { handleVerifyEmail, handleResendVerification } = useAuthContext();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const savedEmail = localStorage.getItem("pendingEmail");
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await handleVerifyEmail(code);
      setSuccess("Your email has been verified 🎉 Redirecting...");
      setEmail("");
      setTimeout(() => navigate("/login", { replace: true }), 1500);
      // setTimeout(() => (window.location.href = "/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (resending) return;
    setError("");
    setSuccess("");
    if (!email) {
      setTimeout(() => navigate("/resend-verification", { replace: true }), 1500);
      // window.location.href = "/resend-verification";
      return; 
    }
    setResending(true);
    try {
      await handleResendVerification(email);
      setSuccess("Verification email sent again 📩");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend email");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg text-text p-4">
      <form
        onSubmit={onSubmit}
        className="card w-full max-w-md p-6 sm:p-8 rounded-2xl shadow-md"
      >
        <h2 className="text-2xl font-bold text-center text-text">
          Verify Your Email 📧
        </h2>
        <p className="text-muted text-center mb-6">
          Enter the code we sent to your email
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

        {/* Verification Code */}
        <div className="mb-4">
          <label className="block font-medium mb-1 text-text">
            Verification Code
          </label>
          <input
            type="text"
            placeholder="Enter your code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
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
          {loading ? "Verifying..." : "Verify Email"}
        </button>
        {email && (
          <p className="text-muted mb-6">
            A verification token has been sent to <strong>{email}</strong>.
            Please check your inbox.
          </p>
        )}

        {/* Resend */}
        <button
          type="button"
          onClick={onResend}
          disabled={resending}
          className={`btn w-full mt-3 py-3 rounded-lg font-medium transition ${
            resending
              ? "btn-disabled bg-surface text-muted"
              : "btn-outline bg-bg hover:bg-surface text-text border border-border"
          }`}
        >
          {resending ? "Resending..." : "Resend Email"}
        </button>
      </form>
    </div>
  );
}
