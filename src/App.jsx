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
import RequestListPage from "./features/request/pages/RequestListPage";
import RequestCreatePage from "./features/request/pages/RequestCreatePage";
import RequestEditPage from "./features/request/pages/RequestEditPage";
import RequestDetailsPage from "./features/request/pages/RequestDetailsPage";
import RequestExplorePage from "./features/request/pages/RequestsExplorePage";
import ChatPage from "./features/chat/pages/ChatPage";
import UserProfilePage from "./features/user/pages/UserProfilePage";
import ViewUserProfilePage from "./features/user/pages/ViewUserProfile";
import UserDashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";
import RedirectIfAuthenticated from "./components/RedirectIfAuthenticated";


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
            {/* Example dashboard root */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <UserDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/new"
              element={
                <ProtectedRoute>
                  <RequestCreatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/:id/edit"
              element={
                <ProtectedRoute>
                  <RequestEditPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests"
              element={
                <ProtectedRoute>
                  <RequestListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/:id"
              element={
                <ProtectedRoute>
                  <RequestDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests/explore"
              element={
                <ProtectedRoute>
                  <RequestExplorePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chats/"
              element={
                <ProtectedRoute>
                  <ChatPage />
                </ProtectedRoute>
              }
            />
            .
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <UserProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users/:id"
              element={
                <ProtectedRoute>
                  <ViewUserProfilePage />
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
                <RedirectIfAuthenticated>
                  <LandingPage />
                </RedirectIfAuthenticated >}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
