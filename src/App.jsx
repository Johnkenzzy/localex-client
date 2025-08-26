import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import AuthCallback from "./features/auth/pages/AuthCallbackPage";
import VerifyEmailPage from "./features/auth/pages/VerifyEmailPage";
import ResendVerificationPage from "./features/auth/pages/ResendVerificationEmailPage";
// import RequestListPage from "./features/requests/pages/RequestListPage"; // example

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="verify-email" element={<VerifyEmailPage />} />
          <Route path="resend-verification" element={<ResendVerificationPage />} />
          <Route
            path="/requests"
            element={
              <ProtectedRoute>{/* <RequestListPage /> */}</ProtectedRoute>
            }
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
