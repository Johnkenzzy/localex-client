// features/auth/pages/RegisterPage.jsx
import { useAuthContext } from "../hooks/useAuth";
import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  const { handleRegister } = useAuthContext();

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Register</h1> */}
      <RegisterForm onRegister={handleRegister} />
    </div>
  );
}
