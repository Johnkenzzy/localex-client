import { useAuthContext } from "../hooks/useAuth";
import VerifyResetTokenForm from "../components/VerifyResetTokenForm";

export default function VerifyResetTokenPage() {
  const { handleVerifyResetToken } = useAuthContext();

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Register</h1> */}
      <VerifyResetTokenForm onInitiate={handleVerifyResetToken} />
    </div>
  );
}