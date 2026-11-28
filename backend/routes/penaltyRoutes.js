
import express from "express";

import {
  assignPenalty,
  getAllPenalties,
  getMyPenalties,
  markPenaltyPaid,
  getPenaltySummary,
} from "../controllers/penaltyController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// =============================================
// ROLE CHECK MIDDLEWARE
// =============================================
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
};

const requireStudent = (req, res, next) => {
  if (!req.user || req.user.role !== "student") {
    return res.status(403).json({
      success: false,
      message: "Student access required.",
    });
  }

  next();
};

// =============================================
// ADMIN ROUTES
// =============================================

// Assign penalty
router.post(
  "/",
  protect,
  requireAdmin,
  assignPenalty
);

// Get all penalties
router.get(
  "/",
  protect,
  requireAdmin,
  getAllPenalties
);

// Penalty dashboard summary
router.get(
  "/summary",
  protect,
  requireAdmin,
  getPenaltySummary
);

// Mark penalty as paid
router.patch(
  "/:penaltyId/pay",
  protect,
  requireAdmin,
  markPenaltyPaid
);

// =============================================
// STUDENT ROUTES
// =============================================

// Get logged-in student's penalties
router.get(
  "/my",
  protect,
  requireStudent,
  getMyPenalties
);

export default router;
