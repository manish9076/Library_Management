
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  BookOpen,
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import loginBg from "../assets/login-bg.png";
import api from "../services/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      setLoading(true);

      const response = await api.post(
        "/auth/forgot-password",
        { email }
      );

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send reset link. Please try again."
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

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">

        {/* Back to Login */}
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
              Forgot your password?
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-8"
          >


            {/* Success */}
            {message && (
              <div
                role="status"
                className="flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
              >
                <CheckCircle2
                  size={20}
                  className="shrink-0"
                />

                <p>{message}</p>
              </div>
            )}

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
              <label
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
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
                  placeholder="Enter your registered email"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent px-3 py-4 outline-none"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Sending..."
              ) : (
                <>
                  Send Reset Link
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            {/* Back to Login */}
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

export default ForgotPassword;
