import { useAuthContext } from "../hooks/useAuth";
import ForgotPasswordForm from "../components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  const { handleInitiateResetPassword } = useAuthContext();

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Register</h1> */}
      <ForgotPasswordForm onInitiate={handleInitiateResetPassword} />
    </div>
  );
}
