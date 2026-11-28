
import express from "express";

import {
  studentSignup,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student registration
router.post("/student/signup", studentSignup);

// Common login for admin and student
router.post("/login", login);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password/:token", resetPassword);

// Get logged-in user
router.get("/me", protect, getMe);

// Logout
router.post("/logout", logout);

export default router;
