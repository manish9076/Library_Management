
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing login session
  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data.user || null);
      return response.data.user;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  // Student signup
  // IMPORTANT: This URL must match authRoutes.js
  const studentSignup = async (data) => {
    try {
      const response = await api.post(
        "/auth/student/signup",
        data
      );

      return response.data;
    } catch (error) {
      console.error(
        "Student signup API error:",
        error.response?.data || error.message
      );

      throw error;
    }
  };

  // Common login for admin and student
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email: email.trim().toLowerCase(),
      password
    });

    const loggedInUser = response.data.user;

    if (!loggedInUser || !loggedInUser.role) {
      throw new Error("Invalid login response");
    }

    const role = loggedInUser.role.toLowerCase();

    if (!["admin", "student"].includes(role)) {
      throw new Error("Unauthorized user role");
    }

    setUser(loggedInUser);

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        studentSignup,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
