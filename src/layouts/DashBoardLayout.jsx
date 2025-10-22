// src/components/layouts/DashboardLayout.jsx
import { useState, useRef, useEffect } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  Menu,
  X,
  Bell,
  User,
  Sun,
  Moon,
  Home,
  // Users,
  Settings,
  LogOut,
  PlusCircle,
  Compass,
  ClipboardList,
  MessageSquare,
} from "lucide-react";
import { useAuthContext } from "../features/auth/hooks/useAuth";
import { useTheme } from "../layouts/useTheme";
import BackgroundMain from "../components/MainBackground";

export default function DashboardLayout() {
  const { user, handleLogout } = useAuthContext();
  const { darkMode, toggleTheme } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }

    if (userMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  const navItems = [
    {
      to: "/dashboard",
      label: "Dashboard",
      icon: <Home className="w-5 h-5" />,
    },
    {
      to: "/requests/explore",
      label: "Explore",
      icon: <Compass className="w-5 h-5" />,
    },
    {
      to: "/requests",
      label: "My Requests",
      icon: <ClipboardList className="w-5 h-5" />,
    },
    {
      to: "/requests/new",
      label: "New Request",
      icon: <PlusCircle className="w-5 h-5" />,
    },
    {
      to: "/chats",
      label: "Chats",
      icon: <MessageSquare className="w-5 h-5" />,
    },
    { to: "/profile", label: "My Profile", icon: <User className="w-5 h-5" /> },
    // {
    //   to: "/settings",
    //   label: "Settings",
    //   icon: <Settings className="w-5 h-5" />,
    // },
  ];


  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)" }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 shadow-sm border-b"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        {/* Left: Toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-md hover:bg-brand/10"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <Link
            to="/"
            className="font-heading text-xl font-bold text-brand tracking-tight whitespace-nowrap"
          >
            LocalEx
          </Link>
        </div>

        {/* Search (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <input
            type="text"
            placeholder="Search..."
            className="input"
            style={{
              backgroundColor: "var(--color-bg-secondary)",
              borderColor: "var(--color-border)",
              color: "var(--color-text)",
            }}
          />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-md hover:bg-brand/10">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              3
            </span>
          </button>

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

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-9 h-9 rounded-full flex items-center justify-center border hover:ring-2 hover:ring-brand"
                style={{
                  backgroundColor: "var(--color-bg-secondary)",
                  borderColor: "var(--color-border)",
                }}
              >
                <User className="w-5 h-5" />
              </button>
              {userMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-lg shadow-xl overflow-hidden z-50"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm hover:bg-brand/10"
                  >
                    Profile
                  </Link>
                  {/* <Link
                    to="/settings"
                    className="block px-4 py-2 text-sm hover:bg-brand/10"
                  >
                    Settings
                  </Link> */}
                  <hr style={{ borderColor: "var(--color-border)" }} />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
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
            </div>
          )}
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <>
          {/* Mobile overlay (click to close sidebar) */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/40 z-20 md:hidden"
              onClick={() => setSidebarOpen(false)}
            ></div>
          )}

          <aside
            className={`${
              sidebarOpen
                ? "translate-x-0"
                : "-translate-x-full md:translate-x-0"
            } ${sidebarOpen ? "w-48" : "w-16 md:w-16"} 
    fixed md:static inset-y-0 left-0 z-30 
    transition-all duration-300 border-r flex flex-col`}
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                    location.pathname === item.to
                      ? "bg-brand text-white"
                      : "hover:bg-brand/10"
                  }`}
                >
                  {item.icon}
                  {sidebarOpen && <span>{item.label}</span>}
                </Link>
              ))}
            </nav>
          </aside>
        </>

        {/* Content */}
        <div
          className={`flex-1 overflow-hidden ${
            location.pathname.startsWith("/chats") ? "p-0" : "p-4"
          }`}
        >
          <BackgroundMain>
            <Outlet />
          </BackgroundMain>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="border-t py-6 text-center text-sm"
        style={{
          borderColor: "var(--color-border)",
          color: "var(--color-text-muted)",
        }}
      >
        © {new Date().getFullYear()} <b>LocalEx</b> — Built with ❤️ for stronger
        communities.
      </footer>
    </div>
  );
}
