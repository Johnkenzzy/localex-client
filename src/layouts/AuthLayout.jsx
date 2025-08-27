// src/components/layouts/AuthLayout.jsx
import { Link, Outlet } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "./useTheme";
import BackgroundMain from "../components/MainBackground";
import { useAuthContext } from "../features/auth/hooks/useAuth";

export default function AuthLayout() {
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useAuthContext();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)" }}
    >
      {/* Header (matches main styling) */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 shadow-sm border-b"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="font-heading text-xl font-bold text-brand tracking-tight whitespace-nowrap"
          >
            LocalEx
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md hover:bg-brand/10"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {!user && (
            <nav className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium hover:text-brand"
                style={{ color: "var(--color-text)" }}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 text-sm font-medium rounded-lg bg-brand text-white hover:bg-brand-dark"
              >
                Sign Up
              </Link>
            </nav>
          )}
        </div>
      </header>

      {/* Auth content centered, but using your BackgroundMain */}
      <div className="flex flex-1 overflow-hidden">
        <BackgroundMain>
          <div className="w-full max-w-md mx-auto my-10">
            <Outlet />
          </div>
        </BackgroundMain>
      </div>

      <footer
        className="text-center py-3 text-sm border-t"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
          color: "var(--color-text-muted)",
        }}
      >
        © {new Date().getFullYear()} Local Needs Exchange
      </footer>
    </div>
  );
}
