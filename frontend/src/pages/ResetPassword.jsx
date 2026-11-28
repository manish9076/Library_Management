
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  BookOpen,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import loginBg from "../assets/login-bg.png";
import api from "../services/api";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      if (response.data.success) {
        alert("Password reset successfully. Please login.");

        navigate("/login", {
          replace: true,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset password. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center px-4 py-10"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-white/30 backdrop-blur-[2px]" />

      <div className="relative z-10 w-full max-w-md">

        {/* Back */}
        <Link
          to="/login"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-800 transition hover:text-blue-700"
        >
          <ArrowLeft size={19} />
          Back to Login
        </Link>

        {/* Card */}
        <div className="overflow-hidden rounded-3xl border border-white/40 bg-white shadow-2xl shadow-blue-900/20">

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 to-blue-500 px-8 py-9 text-center text-white">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
              <BookOpen size={34} />
            </div>

            <h1 className="text-3xl font-bold">
              LibraryHub
            </h1>

            <p className="mt-2 text-sm text-blue-100">
              Create a new password
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-8"
          >

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Reset Password
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Create a new password for your account.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* New Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                New Password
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
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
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

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Confirm Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <LockKeyhole
                  size={19}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="w-full bg-transparent px-3 py-4 outline-none"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="shrink-0 text-slate-400 hover:text-blue-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Updating Password..."
              ) : (
                <>
                  Reset Password
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            {/* Login */}
            <div className="border-t border-slate-100 pt-6 text-center">
              <p className="text-sm text-slate-500">
                Remember your password?{" "}
                <Link
                  to="/login"
                  className="font-bold text-blue-700 hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>

          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs font-medium text-white">
          LibraryHub — Read. Learn. Grow.
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
