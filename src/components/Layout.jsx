// components/Layout.jsx
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Bell,
  User,
  Sun,
  Moon,
  Home,
  Users,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "../features/auth/hooks/useAuth";
import BackgroundMain from "./MainBackground";

export default function Layout({ children }) {
  const { user, handleLogout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const getInitialTheme = () => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme) return savedTheme === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  };

  const [darkMode, setDarkMode] = useState(getInitialTheme);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Prevent flicker on first render
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Toggle function (just flips state, no DOM work here)
  const toggleTheme = () => setDarkMode((prev) => !prev);

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { to: "/", label: "Dashboard", icon: <Home className="w-5 h-5" /> },
    { to: "/users", label: "Users", icon: <Users className="w-5 h-5" /> },
    {
      to: "/settings",
      label: "Settings",
      icon: <Settings className="w-5 h-5" />,
    },
  ];

   return (
     <div
       className="min-h-screen flex flex-col"
       style={{
         backgroundColor: "var(--color-bg)",
         color: "var(--color-text)",
       }}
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
           {/* Notifications */}
           <button className="relative p-2 rounded-md hover:bg-brand/10">
             <Bell className="w-5 h-5" />
             <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
               3
             </span>
           </button>

           {/* Theme Toggle */}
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

           {/* User Menu */}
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
                   <Link
                     to="/settings"
                     className="block px-4 py-2 text-sm hover:bg-brand/10"
                   >
                     Settings
                   </Link>
                   <hr style={{ borderColor: "var(--color-border)" }} />
                   <button
                     onClick={handleLogout}
                     className="w-full text-left px-4 py-2 text-sm flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
                   >
                     <LogOut className="w-4 h-4" />
                     Logout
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
         <aside
           className={`${
             sidebarOpen ? "w-48" : "w-16"
           } transition-all duration-300 border-r flex flex-col`}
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

         {/* Content */}
         <BackgroundMain children={children}/>
       </div>

       {/* Footer */}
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
