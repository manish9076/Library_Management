
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { name: "Home", href: "/" },
    { name: "Browse Books", href: "/student/books" },
    // { name: "Features", href: "/#features" },
    { name: "About", href: "/#about" },
    { name: "Contact", href: "/#contact" },
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      setMenuOpen(false);
      navigate("/");
    }
  };

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-purple-100 bg-white/95 backdrop-blur-xl shadow-sm">

      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-700 text-white">
            <BookOpen size={23} />
          </div>

          <span className="text-xl font-extrabold text-purple-950">
            Library<span className="text-purple-600">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="text-sm font-semibold text-gray-600 transition hover:text-purple-700"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm font-semibold text-gray-700">
                Hi, {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-lg border border-purple-200 px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Signup */}
              <Link
                to="/signup"
                className="rounded-lg border border-purple-300 px-5 py-2.5 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
              >
                Signup
              </Link>

              {/* Student Login - Enable if required */}
              {/*
              <Link
                to="/student/login"
                className="rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-purple-800"
              >
                Student Login
              </Link>
              */}
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-purple-800 hover:bg-purple-50 md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-purple-100 bg-white px-5 py-5 shadow-lg md:hidden">

          <div className="flex flex-col gap-4">

            {links.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setMenuOpen(false)}
                className="font-semibold text-gray-700 hover:text-purple-700"
              >
                {link.name}
              </Link>
            ))}

            <div className="flex flex-col gap-3 border-t border-gray-100 pt-4">

              {user ? (
                <>
                  <span className="text-sm font-semibold text-gray-700">
                    Welcome, {user.name}
                  </span>

                  <button
                    onClick={handleLogout}
                    className="rounded-lg bg-purple-700 px-4 py-3 font-semibold text-white"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-purple-300 px-4 py-3 text-center font-semibold text-purple-700 transition hover:bg-purple-50"
                  >
                    Signup
                  </Link>

                  {/*
                  <Link
                    to="/student/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-purple-700 px-4 py-3 text-center font-semibold text-white transition hover:bg-purple-800"
                  >
                    Student Login
                  </Link>
                  */}
                </>
              )}

            </div>
          </div>
        </div>
      )}

    </header>
  );
}
