import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./components/AuthProvider";
import DashboardLayout from "./layouts/DashBoardLayout";
import AuthLayout from "./layouts/AuthLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicLayout from "./layouts/PublicLayout";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import AuthCallback from "./features/auth/pages/AuthCallbackPage";
import VerifyEmailPage from "./features/auth/pages/VerifyEmailPage";
import ResendVerificationPage from "./features/auth/pages/ResendVerificationEmailPage";
import ForgotPasswordPage from "./features/auth/pages/ForgotPasswordPage";
import VerifyResetTokenPage from "./features/auth/pages/VerifyResetTokenPage";
import ResetPasswordPage from "./features/auth/pages/ResetPasswordPage";
// import RequestListPage from "./features/requests/pages/RequestListPage"; // example

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route
              path="/resend-verification"
              element={<ResendVerificationPage />}
            />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-reset" element={<VerifyResetTokenPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          {/* App (protected) */}
          <Route element={<DashboardLayout />}>
            <Route
              path="/requests"
              element={
                <ProtectedRoute>
                  {/* <RequestListPage /> */}
                  <div className="p-4">Requests</div>
                </ProtectedRoute>
              }
            />
            {/* Example dashboard root */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div className="p-4">Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Route>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            {/* Example index root */}
            <Route
              index
              element={
                <div className="p-4">
                  Welcome To Local Needs Exchange Platform Home
                </div>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
