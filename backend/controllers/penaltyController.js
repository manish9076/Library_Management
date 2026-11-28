import Penalty from "../models/Penalty.js";
import BorrowRecord from "../models/BorrowRecord.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { getIO } from "../config/socket.js";

// =============================================
// ADMIN: ASSIGN PENALTY
// =============================================
export const assignPenalty = async (req, res) => {
  try {
    const {
      borrowRecordId,
      amount,
      remarks,
    } = req.body;

    if (!borrowRecordId || amount === undefined || amount === null) {
      return res.status(400).json({
        success: false,
        message: "Borrow record and penalty amount are required.",
      });
    }

    const penaltyAmount = Number(amount);

    if (!Number.isFinite(penaltyAmount) || penaltyAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Penalty amount must be greater than zero.",
      });
    }

    // Find borrowing record
    const borrowRecord = await BorrowRecord.findById(
      borrowRecordId
    )
      .populate("student")
      .populate("book");

    if (!borrowRecord) {
      return res.status(404).json({
        success: false,
        message: "Borrow record not found.",
      });
    }

    // Check if book is already returned
    if (
      borrowRecord.status === "returned" ||
      borrowRecord.returnDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Penalty cannot be assigned to a returned book.",
      });
    }

    // Check due date
    if (!borrowRecord.dueDate) {
      return res.status(400).json({
        success: false,
        message: "Due date is missing from the borrowing record.",
      });
    }

    const currentDate = new Date();
    const dueDate = new Date(borrowRecord.dueDate);

    // Calculate overdue days using calendar dates
    const currentDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate()
    );

    const dueDay = new Date(
      dueDate.getFullYear(),
      dueDate.getMonth(),
      dueDate.getDate()
    );

    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    const daysOverdue = Math.floor(
      (currentDay - dueDay) / millisecondsPerDay
    );

    if (daysOverdue <= 0) {
      return res.status(400).json({
        success: false,
        message: "This book is not overdue yet.",
      });
    }

    // Check if penalty already exists
    const existingPenalty = await Penalty.findOne({
      borrowRecord: borrowRecordId,
    });

    if (existingPenalty) {
      return res.status(409).json({
        success: false,
        message: "A penalty already exists for this borrowing record.",
      });
    }

    // =============================================
    // CREATE PENALTY
    // =============================================
    const penalty = await Penalty.create({
      student: borrowRecord.student._id,
      borrowRecord: borrowRecord._id,
      book: borrowRecord.book._id,
      daysOverdue,
      amount: penaltyAmount,
      status: "pending",
      createdBy: req.user._id,
      remarks: remarks?.trim() || "",
    });

    // =============================================
    // POPULATE DATA FOR RESPONSE
    // =============================================
    const populatedPenalty = await Penalty.findById(
      penalty._id
    )
      .populate("student", "name email studentId phone")
      .populate("book", "title author")
      .populate("borrowRecord")
      .populate("createdBy", "name email");

    // =============================================
    // STUDENT: CREATE PENALTY NOTIFICATION
    // =============================================
    try {
      const notification = await Notification.create({
        recipient: borrowRecord.student._id,
        title: "Overdue Book Penalty",
        message: `A penalty of ₹${penaltyAmount} has been assigned for the overdue book "${borrowRecord.book.title}". Please clear your penalty to continue using the library.`,
        type: "penalty",
        isRead: false,
      });

      // Send real-time notification to the student
      getIO()
        .to(`student:${borrowRecord.student._id}`)
        .emit("new_notification", notification);

    } catch (notificationError) {
      console.error(
        "Penalty notification error:",
        notificationError
      );
    }

    // =============================================
    // SUCCESS RESPONSE
    // =============================================
    return res.status(201).json({
      success: true,
      message: "Penalty assigned successfully.",
      penalty: populatedPenalty,
    });

  } catch (error) {
    console.error("Assign penalty error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A penalty already exists for this borrowing record.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to assign penalty.",
    });
  }
};

// =============================================
// ADMIN: GET ALL PENALTIES
// =============================================
export const getAllPenalties = async (req, res) => {
  try {
    const penalties = await Penalty.find()
      .populate("student", "name email studentId phone")
      .populate("book", "title author")
      .populate("borrowRecord")
      .populate("createdBy", "name email")
      .populate("paidBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: penalties.length,
      penalties,
    });

  } catch (error) {
    console.error("Get all penalties error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch penalties.",
    });
  }
};

// =============================================
// STUDENT: GET MY PENALTIES
// =============================================
export const getMyPenalties = async (req, res) => {
  try {
    const penalties = await Penalty.find({
      student: req.user._id,
    })
      .populate("book", "title author")
      .populate("borrowRecord")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: penalties.length,
      penalties,
    });

  } catch (error) {
    console.error("Get student penalties error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your penalties.",
    });
  }
};

// =============================================
// ADMIN: MARK PENALTY AS PAID
// =============================================
export const markPenaltyPaid = async (req, res) => {
  try {
    const { penaltyId } = req.params;

    const {
      paymentMethod = "cash",
      paymentReference = "",
      remarks = "",
    } = req.body;

    const allowedPaymentMethods = [
      "cash",
      "online",
      "other",
    ];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // Find penalty
    const penalty = await Penalty.findById(penaltyId);

    if (!penalty) {
      return res.status(404).json({
        success: false,
        message: "Penalty not found.",
      });
    }

    if (penalty.status === "paid") {
      return res.status(400).json({
        success: false,
        message: "This penalty has already been paid.",
      });
    }

    // Update penalty
    const updatedPenalty = await Penalty.findOneAndUpdate(
      {
        _id: penaltyId,
        status: "pending",
      },
      {
        $set: {
          status: "paid",
          paymentMethod,
          paymentReference: paymentReference.trim(),
          paidAt: new Date(),
          paidBy: req.user._id,
          remarks: remarks.trim() || penalty.remarks,
        },
      },
      {
        new: true,
      }
    )
      .populate("student", "name email studentId phone")
      .populate("book", "title author")
      .populate("borrowRecord")
      .populate("paidBy", "name email");

    if (!updatedPenalty) {
      return res.status(409).json({
        success: false,
        message: "Penalty was already updated. Please refresh.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Penalty payment confirmed successfully.",
      penalty: updatedPenalty,
    });

  } catch (error) {
    console.error("Mark penalty paid error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to confirm penalty payment.",
    });
  }
};

// =============================================
// ADMIN: PENALTY DASHBOARD SUMMARY
// =============================================
export const getPenaltySummary = async (req, res) => {
  try {
    // Pending summary
    const pendingSummary = await Penalty.aggregate([
      {
        $match: {
          status: "pending",
        },
      },
      {
        $group: {
          _id: null,
          totalPendingAmount: {
            $sum: "$amount",
          },
          pendingCount: {
            $sum: 1,
          },
        },
      },
    ]);

    // Paid summary
    const paidSummary = await Penalty.aggregate([
      {
        $match: {
          status: "paid",
        },
      },
      {
        $group: {
          _id: null,
          totalPaidAmount: {
            $sum: "$amount",
          },
          paidCount: {
            $sum: 1,
          },
        },
      },
    ]);

    // Students with unpaid penalties
    const blockedStudents = await Penalty.distinct(
      "student",
      {
        status: "pending",
      }
    );

    // Total penalties
    const totalCount = await Penalty.countDocuments();

    return res.status(200).json({
      success: true,
      summary: {
        totalPenalties: totalCount,
        pendingCount:
          pendingSummary[0]?.pendingCount || 0,
        pendingAmount:
          pendingSummary[0]?.totalPendingAmount || 0,
        paidCount:
          paidSummary[0]?.paidCount || 0,
        paidAmount:
          paidSummary[0]?.totalPaidAmount || 0,
        blockedStudents: blockedStudents.length,
      },
    });

  } catch (error) {
    console.error("Penalty summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch penalty summary.",
    });
  }
};