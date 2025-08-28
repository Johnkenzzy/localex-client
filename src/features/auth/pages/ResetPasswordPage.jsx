import { useAuthContext } from "../hooks/useAuth";
import ResetPasswordForm from "../components/ResetPasswordForm";

export default function ResetPasswordPage() {
  const { handleResetPassword } = useAuthContext();

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Register</h1> */}
      <ResetPasswordForm onInitiate={handleResetPassword} />
    </div>
  );
}
