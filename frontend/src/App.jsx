import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

// Public pages
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageBooks from "./pages/admin/ManageBooks";
import ManageStudents from "./pages/admin/ManageStudents";
import BookRequests from "./pages/admin/BookRequests";
import IssuedBooks from "./pages/admin/IssuedBooks";
import OverdueBooks from "./pages/admin/OverdueBooks";

// Student pages
import StudentDashboard from "./pages/student/StudentDashboard";
import BrowseBooks from "./pages/student/BrowseBooks";
import MyRequests from "./pages/student/MyRequests";
import MyBorrowedBooks from "./pages/student/MyBorrowedBooks";
import MyHistory from "./pages/student/MyHistory";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Public pages */}
          <Route path="/" element={<Home />} />

          <Route path="/signup" element={<Signup />} />

          {/* Student login */}
          <Route
            path="/login"
            element={<Login role="student" />}
          />

          <Route
            path="/student/login"
            element={<Login role="student" />}
          />

          {/* Admin login */}
          <Route
            path="/admin/login"
            element={<Login role="admin" />}
          />

          {/* Forgot Password */}
          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          {/* Reset Password */}
          <Route
            path="/reset-password/:token"
            element={<ResetPassword />}
          />

          {/* Admin protected routes */}
          <Route element={<ProtectedRoute role="admin" />}>
            <Route
              path="/admin"
              element={<DashboardLayout role="admin" />}
            >
              <Route
                index
                element={<Navigate to="dashboard" replace />}
              />

              <Route
                path="dashboard"
                element={<AdminDashboard />}
              />

              <Route
                path="books"
                element={<ManageBooks />}
              />

              <Route
                path="students"
                element={<ManageStudents />}
              />

              <Route
                path="requests"
                element={<BookRequests />}
              />

              <Route
                path="issued"
                element={<IssuedBooks />}
              />

              <Route
                path="overdue"
                element={<OverdueBooks />}
              />
            </Route>
          </Route>

          {/* Student protected routes */}
          <Route element={<ProtectedRoute role="student" />}>
            <Route
              path="/student"
              element={<DashboardLayout role="student" />}
            >
              <Route
                index
                element={<Navigate to="dashboard" replace />}
              />

              <Route
                path="dashboard"
                element={<StudentDashboard />}
              />

              <Route
                path="books"
                element={<BrowseBooks />}
              />

              <Route
                path="requests"
                element={<MyRequests />}
              />

              <Route
                path="borrowed"
                element={<MyBorrowedBooks />}
              />

              <Route
                path="history"
                element={<MyHistory />}
              />
            </Route>
          </Route>

          {/* Unknown route */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;