
import express from "express";

import {
  createRequest,
  getMyRequests,
  getAllRequests,
  approveRequest,
  rejectRequest,
  cancelRequest
} from "../controllers/requestController.js";

import {
  issueBook,
  getAllBorrowRecords,
  getMyBorrowRecords,
  returnBook,
  getOverdueBooks
} from "../controllers/borrowController.js";

import {
  adminDashboard,
  studentDashboard
} from "../controllers/dashboardController.js";

import {
  protect,
  adminOnly,
  studentOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =============================================
// STUDENT BOOK REQUESTS
// =============================================

router.post(
  "/requests",
  protect,
  studentOnly,
  createRequest
);

router.get(
  "/requests/my",
  protect,
  studentOnly,
  getMyRequests
);

router.patch(
  "/requests/:id/cancel",
  protect,
  studentOnly,
  cancelRequest
);

// =============================================
// ADMIN BOOK REQUESTS
// =============================================

router.get(
  "/requests",
  protect,
  adminOnly,
  getAllRequests
);

router.patch(
  "/requests/:id/approve",
  protect,
  adminOnly,
  approveRequest
);

router.patch(
  "/requests/:id/reject",
  protect,
  adminOnly,
  rejectRequest
);

// =============================================
// BORROW AND RETURN
// =============================================

router.post(
  "/borrow/issue/:requestId",
  protect,
  adminOnly,
  issueBook
);

router.get(
  "/borrow",
  protect,
  adminOnly,
  getAllBorrowRecords
);

router.get(
  "/borrow/my",
  protect,
  studentOnly,
  getMyBorrowRecords
);

router.patch(
  "/borrow/:id/return",
  protect,
  adminOnly,
  returnBook
);

router.get(
  "/borrow/overdue",
  protect,
  adminOnly,
  getOverdueBooks
);

// =============================================
// DASHBOARDS
// =============================================

router.get(
  "/dashboard/admin",
  protect,
  adminOnly,
  adminDashboard
);

router.get(
  "/dashboard/student",
  protect,
  studentOnly,
  studentDashboard
);

export default router;
