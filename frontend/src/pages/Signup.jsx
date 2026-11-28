import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loginBg from "../assets/login-bg.png";

import {
  BookOpen,
  UserPlus,
  ArrowLeft,
  User,
  Mail,
  GraduationCap,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  IdCard,
  Phone,
} from "lucide-react";

import { Select } from "antd";

import { useAuth } from "../context/AuthContext";

const schoolClasses = Array.from({ length: 12 }, (_, i) => ({
  label: `Class ${i + 1}`,
  value: `${i + 1}`,
}));

const sections = ["A", "B", "C", "D", "E"].map((section) => ({
  label: `Section ${section}`,
  value: section,
}));

const courses = [
  "BCA",
  "B.Tech",
  "MCA",
  "MBA",
  "BBA",
  "B.Sc",
  "M.Sc",
  "BA",
  "MA",
  "B.Com",
  "M.Com",
  "Other",
].map((course) => ({
  label: course,
  value: course,
}));

const departments = [
  "Computer Science",
  "Computer Science & Engineering",
  "Information Technology",
  "Data Science",
  "Artificial Intelligence",
  "Artificial Intelligence & Machine Learning",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics & Communication",
  "Business Administration",
  "Commerce",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Other",
].map((department) => ({
  label: department,
  value: department,
}));

const Signup = () => {
  const navigate = useNavigate();
  const { studentSignup } = useAuth();

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    institutionType: "",
    studentId: "",
    className: "",
    section: "",
    course: "",
    department: "",
    semester: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "studentId" ? value.toUpperCase() : value,
    }));
  };

  const handleInstitutionChange = (value) => {
    setForm((prev) => ({
      ...prev,
      institutionType: value,

      // Clear fields belonging to the previous institution type
      className: "",
      section: "",
      course: "",
      department: "",
      semester: "",
    }));
  };

  const handleSelectChange = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!form.mobile.trim()) {
      setError("Please enter your mobile number.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!form.institutionType) {
      setError("Please select School or College.");
      return;
    }

    if (!form.studentId.trim()) {
      setError("Please enter your Student ID.");
      return;
    }

    if (form.institutionType === "school" && !form.className) {
      setError("Please select your class.");
      return;
    }

    if (form.institutionType === "school" && !form.section) {
      setError("Please select your section.");
      return;
    }

    if (form.institutionType === "college" && !form.course) {
      setError("Please select your course.");
      return;
    }

    if (form.institutionType === "college" && !form.department) {
      setError("Please select your department.");
      return;
    }

    if (form.institutionType === "college" && !form.semester) {
      setError("Please select your semester.");
      return;
    }

    if (!form.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        institutionType: form.institutionType,
        studentId: form.studentId.trim().toUpperCase(),

        className: form.institutionType === "school" ? form.className : "",

        section: form.institutionType === "school" ? form.section : "",

        course: form.institutionType === "college" ? form.course : "",

        department: form.institutionType === "college" ? form.department : "",

        semester: form.institutionType === "college" ? form.semester : "",

        email: form.email.trim().toLowerCase(),
        password: form.password,
      };

      await studentSignup(payload);

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully. Please login.",
          email: payload.email,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  const selectClass = "w-full";

  const selectStyle = {
    width: "100%",
    height: 42,
  };

  const selectProps = {
    size: "large",
    style: selectStyle,
    className: selectClass,
    placeholder: "Select an option",
    showSearch: true,
    optionFilterProp: "label",
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-10"
    style={{ backgroundImage: `url(${loginBg})` }}
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-28 -top-28 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-lg">
        {/* Back to Home */}
        <Link
          to="/"
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* Signup Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-indigo-100/50">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 text-white">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/15">
              <BookOpen size={22} /> 
            </div>

            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Join LibraryHub
            </h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5 sm:px-6">
            {/* Error */}
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            )}

            {/* Full Name and Mobile */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label htmlFor="name" className={labelClass}>
                  Full Name <span className="text-rose-500">*</span>
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Mobile */}
              <div>
                <label htmlFor="mobile" className={labelClass}>
                  Mobile Number <span className="text-rose-500">*</span>
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    placeholder="10-digit mobile number"
                    value={form.mobile}
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);

                      setForm((prev) => ({
                        ...prev,
                        mobile: value,
                      }));
                    }}
                    autoComplete="tel"
                    maxLength={10}
                    required
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Institution Type */}
            <div>
              <label className={labelClass}>
                Institution Type <span className="text-rose-500">*</span>
              </label>

              <Select
                {...selectProps}
                placeholder="Choose School or College"
                value={form.institutionType || undefined}
                options={[
                  { label: "School", value: "school" },
                  { label: "College", value: "college" },
                ]}
                onChange={handleInstitutionChange}
              />
            </div>

            {/* School Fields */}
            {form.institutionType === "school" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Class */}
                <div>
                  <label className={labelClass}>
                    Class <span className="text-rose-500">*</span>
                  </label>

                  <Select
                    {...selectProps}
                    placeholder="Select class"
                    value={form.className || undefined}
                    options={schoolClasses}
                    onChange={(value) => handleSelectChange("className", value)}
                  />
                </div>

                {/* Section */}
                <div>
                  <label htmlFor="section" className={labelClass}>
                    Section <span className="text-rose-500">*</span>
                  </label>

                  <input
                    id="section"
                    name="section"
                    type="text"
                    placeholder="Enter section (e.g. A)"
                    value={form.section}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        section: e.target.value.toUpperCase(),
                      }))
                    }
                    required
                    maxLength={10}
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* College Fields */}
            {form.institutionType === "college" && (
              <>
                {/* Course */}
                <div>
                  <label className={labelClass}>
                    Course <span className="text-rose-500">*</span>
                  </label>

                  <Select
                    {...selectProps}
                    placeholder="Select course"
                    value={form.course || undefined}
                    options={courses}
                    onChange={(value) => {
                      setForm((prev) => ({
                        ...prev,
                        course: value,
                        department: "",
                        semester: "",
                      }));
                    }}
                  />
                </div>

                {/* Department */}
                <div>
                  <label className={labelClass}>
                    Department <span className="text-rose-500">*</span>
                  </label>

                  <Select
                    {...selectProps}
                    placeholder="Select department"
                    value={form.department || undefined}
                    options={departments}
                    onChange={(value) =>
                      handleSelectChange("department", value)
                    }
                  />
                </div>

                {/* Semester */}
                <div>
                  <label className={labelClass}>
                    Semester <span className="text-rose-500">*</span>
                  </label>

                  <Select
                    {...selectProps}
                    placeholder="Select semester"
                    value={form.semester || undefined}
                    options={Array.from({ length: 8 }, (_, i) => ({
                      label: `Semester ${i + 1}`,
                      value: `${i + 1}`,
                    }))}
                    onChange={(value) => handleSelectChange("semester", value)}
                  />
                </div>
              </>
            )}

            {/* Student ID */}
            <div>
              <label htmlFor="studentId" className={labelClass}>
                Student ID <span className="text-rose-500">*</span>
              </label>

              <div className="relative">
                <IdCard
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  placeholder="Enter Student ID (e.g. STU001)"
                  value={form.studentId}
                  onChange={handleChange}
                  autoComplete="off"
                  maxLength={30}
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address <span className="text-rose-500">*</span>
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="student@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={labelClass}>
                Password <span className="text-rose-500">*</span>
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className={`${inputClass} pr-11`}
                />

                {/* Password Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Signup Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Student Account
                </>
              )}
            </button>

            {/* Login */}
            <div className="border-t border-slate-100 pt-3 text-center">
              <p className="text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-indigo-600 transition hover:text-indigo-800"
                >
                  Login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;
