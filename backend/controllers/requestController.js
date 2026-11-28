
import mongoose from "mongoose";

import Book from "../models/Book.js";
import BookRequest from "../models/BookRequest.js";
import BorrowRecord from "../models/BorrowRecord.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { getIO } from "../config/socket.js";

// =====================================
// STUDENT CREATES BOOK REQUEST
// =====================================

export const createRequest = async (req, res) => {
  try {
    const { bookId } = req.body;

    if (!mongoose.isValidObjectId(bookId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid book ID.",
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({
        success: false,
        message: "This book is currently unavailable.",
      });
    }

    // Maximum 3 active borrowed books
    const activeCount = await BorrowRecord.countDocuments({
      student: req.user._id,
      status: "borrowed",
    });

    if (activeCount >= 3) {
      return res.status(400).json({
        success: false,
        message: "Maximum 3 active books allowed.",
      });
    }

    // Prevent requesting when overdue
    const overdue = await BorrowRecord.findOne({
      student: req.user._id,
      status: "borrowed",
      dueDate: { $lt: new Date() },
    });

    if (overdue) {
      return res.status(400).json({
        success: false,
        message: "Return your overdue book before requesting another.",
      });
    }

    // Check currently borrowed book
    const activeBorrow = await BorrowRecord.findOne({
      student: req.user._id,
      book: bookId,
      status: "borrowed",
    });

    if (activeBorrow) {
      return res.status(409).json({
        success: false,
        message: "You are already borrowing this book.",
      });
    }

    // Check existing pending or approved request
    const existing = await BookRequest.findOne({
      student: req.user._id,
      book: bookId,
      status: {
        $in: ["pending", "approved"],
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You already have an active request for this book.",
      });
    }

    // Create book request
    const request = await BookRequest.create({
      student: req.user._id,
      book: bookId,
      status: "pending",
    });

    // Populate request details
    const populatedRequest = await BookRequest.findById(request._id)
      .populate("student", "name email studentId")
      .populate("book", "title author isbn");

    // Find administrators
    const admins = await User.find({
      role: "admin",
      status: "active",
    }).select("_id");

    // Create notifications
    if (admins.length > 0) {
      const notifications = admins.map((admin) => ({
        recipient: admin._id,
        title: "New Book Request",
        message: `${populatedRequest.student.name} requested "${populatedRequest.book.title}".`,
        type: "book_request",
        requestId: populatedRequest._id,
        isRead: false,
      }));

      // Save notifications to MongoDB
      const savedNotifications =
        await Notification.insertMany(notifications);

      // Send notifications to connected admins
      const io = getIO();

      savedNotifications.forEach((notification) => {
        io.to(`admin:${notification.recipient}`)
          .emit("new_notification", notification);
      });
    }

    return res.status(201).json({
      success: true,
      message: "Book request submitted successfully. Status: Pending.",
      request: populatedRequest,
    });

  } catch (error) {
    console.error("Create request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit book request.",
      error: error.message,
    });
  }
};

// =====================================
// STUDENT VIEWS OWN REQUESTS
// =====================================
export const getMyRequests = async (req, res) => {
  try {
    const requests = await BookRequest.find({
      student: req.user._id
    })
      .populate("book", "title author isbn coverImage")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json(requests);

  } catch (error) {
    console.error("Get my requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your requests.",
      error: error.message
    });
  }
};

// =====================================
// ADMIN VIEWS ALL REQUESTS
// =====================================
export const getAllRequests = async (req, res) => {
  try {
    const requests = await BookRequest.find()
      .populate("student", "name email studentId")
      .populate("book", "title author isbn")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 })
      .lean();

    // Return an array, preserving the existing frontend response format.
    const safeRequests = requests.map((request) => ({
      ...request,
      adminNote: request.adminNote || "",
      student: request.student || null,
      book: request.book || null,
      reviewedBy: request.reviewedBy || null
    }));

    return res.status(200).json(safeRequests);

  } catch (error) {
    console.error("Get all requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load book requests.",
      error: error.message
    });
  }
};

// =====================================
// ADMIN APPROVES REQUEST
// =====================================
export const approveRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID."
      });
    }

    const request = await BookRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found."
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be approved."
      });
    }

    const book = await Book.findById(request.book);

    if (!book || book.availableCopies < 1) {
      return res.status(400).json({
        success: false,
        message: "Book is currently unavailable."
      });
    }

    request.status = "approved";
    request.reviewedBy = req.user._id;
    request.adminNote = req.body?.adminNote || "Request approved.";

    await request.save();

    const updatedRequest = await BookRequest.findById(request._id)
      .populate("student", "name email studentId")
      .populate("book", "title author isbn")
      .populate("reviewedBy", "name");

    return res.status(200).json({
      success: true,
      message: "Request approved successfully.",
      request: updatedRequest
    });

  } catch (error) {
    console.error("Approve request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve request.",
      error: error.message
    });
  }
};

// =====================================
// ADMIN REJECTS REQUEST
// =====================================
export const rejectRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID."
      });
    }

    const request = await BookRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found."
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be rejected."
      });
    }

    request.status = "rejected";
    request.reviewedBy = req.user._id;
    request.adminNote = req.body?.adminNote || "Request rejected.";

    await request.save();

    const updatedRequest = await BookRequest.findById(request._id)
      .populate("student", "name email studentId")
      .populate("book", "title author isbn")
      .populate("reviewedBy", "name");

    return res.status(200).json({
      success: true,
      message: "Request rejected successfully.",
      request: updatedRequest
    });

  } catch (error) {
    console.error("Reject request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject request.",
      error: error.message
    });
  }
};

// =====================================
// STUDENT CANCELS REQUEST
// =====================================
export const cancelRequest = async (req, res) => {
  try {
    const request = await BookRequest.findOne({
      _id: req.params.id,
      student: req.user._id
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found."
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be cancelled."
      });
    }

    request.status = "cancelled";

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Request cancelled successfully.",
      request
    });

  } catch (error) {
    console.error("Cancel request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel request.",
      error: error.message
    });
  }
};
