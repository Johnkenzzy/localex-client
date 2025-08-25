import { useAuth } from "../hooks/useAuth";
import ResendVerificationForm from "../components/ResendVerification";

export default function ResendVerificationPage() {
  const { handleResendVerification } = useAuth();

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Register</h1> */}
      <ResendVerificationForm onResend={handleResendVerification} />
    </div>
  );
}