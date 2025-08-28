import { useAuthContext } from '../hooks/useAuth';
import LoginForm from '../components/LoginForm';

export default function LoginPage() {
  const { handleLogin } = useAuthContext();

  return (
    <div className="p-4">
      {/* <h1 className="text-2xl font-bold text-center mb-6">Login</h1> */}
      <LoginForm onLogin={handleLogin} />
    </div>
  );
}
