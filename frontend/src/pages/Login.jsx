
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loginBg from "../assets/login-bg.png";

import {
  BookOpen,
  LockKeyhole,
  ArrowLeft,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      setLoading(true);

      const response = await login(email, password);

      const role = response.user.role?.toLowerCase();

      if (role === "admin") {
        navigate("/admin/dashboard", {
          replace: true,
        });
      } else if (role === "student") {
        navigate("/student/dashboard", {
          replace: true,
        });
      } else {
        setError("Invalid account role.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-10"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">

        {/* Back to Home */}
        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold transition hover:text-black"
        >
          <ArrowLeft size={19} />
          Back to Home
        </Link>

        {/* Login Card */}
        <div className="overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl shadow-black/20">

          {/* Header */}
          <div className="bg-blue-700 px-8 py-10 text-center text-white">

            <div className="mx-auto mb-1 flex h-15 w-16 items-center justify-center rounded-2xl bg-white/20">
              <BookOpen size={34} />
            </div>

            <h1 className="text-3xl font-bold">
              LibraryHub
            </h1>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-8"
          >

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <Mail
                  size={19}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  className="w-full bg-transparent px-3 py-4 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <LockKeyhole
                  size={19}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-transparent px-3 py-4 outline-none"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="shrink-0 text-slate-400 hover:text-blue-700"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="-mt-3 flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-blue-700 transition hover:text-blue-900 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Signing In..."
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            {/* Student Signup */}
            <div className="border-t border-slate-100 pt-6 text-center">
              <p className="text-sm text-slate-500">
                New student?{" "}
                <Link
                  to="/signup"
                  className="font-bold text-blue-700 hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </div>

          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs font-medium text-purple-200/80">
          LibraryHub — Read. Learn. Grow.
        </p>

      </div>
    </div>
  );
};

export default Login;
