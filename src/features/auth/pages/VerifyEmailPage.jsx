import { useAuthContext } from "../hooks/useAuth";
import VerifyEmailForm from "../components/VerifyEmailForm";

export default function RegisterPage() {
  const { handleVerifyEmail } = useAuthContext();

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Register</h1> */}
      <VerifyEmailForm onVerify={handleVerifyEmail} />
    </div>
  );
}