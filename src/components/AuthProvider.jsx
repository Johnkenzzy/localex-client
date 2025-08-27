import { useAuth, AuthContext } from "../features/auth/hooks/useAuth";


export const AuthProvider = ({ children }) => {
  const auth = useAuth(); // runs only once at app root
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};
