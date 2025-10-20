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
                  <div className="p-6 space-y-4">
                    <h1 className="text-2xl font-semibold">Dashboard</h1>
                    <p className="text-gray-600">
                      Quick access to request management pages:
                    </p>

                    <div className="flex flex-col gap-2">
                      <a
                        href="/requests"
                        className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                      >
                        📋 View All Requests
                      </a>
                      <a
                        href="/requests/new"
                        className="px-4 py-2 rounded-md bg-green-600 text-white hover:bg-green-700"
                      >
                        ➕ Create New Request
                      </a>
                      <a
                        href="/requests/explore"
                        className="px-4 py-2 rounded-md bg-purple-600 text-white hover:bg-purple-700"
                      >
                        🧭 Explore Requests
                      </a>
                      <a
                        href="/chats"
                        className="px-4 py-2 rounded-md bg-yellow-500 text-white hover:bg-yellow-600"
                      >
                        ✏️ Go to chats
                      </a>
                    </div>
                  </div>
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
