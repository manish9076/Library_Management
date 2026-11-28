
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardList,
  BookCheck,
  RotateCcw,
  AlertTriangle,
  LogOut,
  Library,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Sidebar = ({ role, isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const adminLinks = [
    { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/books", label: "Manage Books", icon: BookOpen },
    { to: "/admin/students", label: "Students", icon: Users },
    { to: "/admin/requests", label: "Book Requests", icon: ClipboardList },
    { to: "/admin/issued", label: "Issued Books", icon: BookCheck },
    { to: "/admin/overdue", label: "Overdue Books", icon: AlertTriangle },
  ];

  const studentLinks = [
    { to: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/student/books", label: "Browse Books", icon: BookOpen },
    { to: "/student/requests", label: "My Requests", icon: ClipboardList },
    { to: "/student/borrowed", label: "Borrowed Books", icon: BookCheck },
    { to: "/student/history", label: "My History", icon: RotateCcw },
  ];

  const links = role === "admin" ? adminLinks : studentLinks;

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate(role === "admin" ? "/admin/login" : "/student/login");
      onClose?.();
    }
  };

  const closeSidebar = () => {
    onClose?.();
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        onClick={closeSidebar}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-[3px] transition-all duration-300 lg:hidden ${
          isOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(20rem,86vw)] shrink-0 flex-col rounded-r-2xl bg-slate-950 text-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:w-64 lg:translate-x-0 lg:rounded-none lg:shadow-none`}
      >
        {/* Logo Header */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5 shadow-lg shadow-indigo-950/30">
              <Library size={23} strokeWidth={2.2} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Library<span className="text-indigo-400">Hub</span>
            </span>
          </div>

          {/* Close Button - Mobile */}
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
            className="grid h-10 w-10 place-items-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white active:scale-95 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="px-6 pb-3 pt-8">
          <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500">
            {role === "admin" ? "ADMIN PANEL" : "STUDENT PORTAL"}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 pb-5">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `group flex min-h-[52px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon
                size={20}
                strokeWidth={2}
                className="shrink-0 transition-transform duration-200 group-hover:scale-105"
              />

              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="mt-auto shrink-0 border-t border-white/10 p-4 sm:p-5">
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[50px] w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-300 transition-all duration-200 hover:bg-rose-500/10 hover:text-rose-200 active:scale-[0.98]"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
