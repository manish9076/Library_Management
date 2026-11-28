
import mongoose from "mongoose";
import Book from "../models/Book.js";
import BookRequest from "../models/BookRequest.js";
import BorrowRecord from "../models/BorrowRecord.js";
import User from "../models/User.js";

const BORROW_DAYS = 14;
const MAX_ACTIVE_BOOKS = 3;

// =====================================
// ADMIN ISSUES AN APPROVED BOOK
// =====================================
export const issueBook = async (req, res) => {
  let requestClaimed = false;
  let copyDecreased = false;
  let requestId = null;
  let bookId = null;

  try {
    const { requestId: id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID."
      });
    }

    // Claim the approved request so it cannot be issued twice.
    const request = await BookRequest.findOneAndUpdate(
      {
        _id: id,
        status: "approved"
      },
      {
        $set: { status: "issued" }
      },
      { new: true }
    );

    if (!request) {
      return res.status(400).json({
        success: false,
        message: "Request not found or it has not been approved."
      });
    }

    requestClaimed = true;
    requestId = request._id;
    bookId = request.book;

    // Check student account.
    const student = await User.findById(request.student);

    if (!student || student.status !== "active") {
      throw new Error("Student account is inactive.");
    }

    // Check maximum active books.
    const activeCount = await BorrowRecord.countDocuments({
      student: request.student,
      status: "borrowed"
    });

    if (activeCount >= MAX_ACTIVE_BOOKS) {
      throw new Error("Student has reached the 3-book limit.");
    }

    // Check overdue books.
    const overdue = await BorrowRecord.findOne({
      student: request.student,
      status: "borrowed",
      dueDate: { $lt: new Date() }
    });

    if (overdue) {
      throw new Error("Student has an overdue book.");
    }

    // Decrease available copies atomically.
    const book = await Book.findOneAndUpdate(
      {
        _id: request.book,
        availableCopies: { $gt: 0 }
      },
      {
        $inc: { availableCopies: -1 }
      },
      { new: true }
    );

    if (!book) {
      throw new Error("No available copies remaining.");
    }

    copyDecreased = true;

    // Calculate issue and due dates.
    const issueDate = new Date();
    const dueDate = new Date(issueDate);

    dueDate.setDate(dueDate.getDate() + BORROW_DAYS);

    // Create borrowing record.
    const record = await BorrowRecord.create({
      student: request.student,
      book: request.book,
      request: request._id,
      issueDate,
      dueDate,
      issuedBy: req.user._id,
      status: "borrowed"
    });

    const populatedRecord = await BorrowRecord.findById(record._id)
      .populate("student", "name email studentId")
      .populate("book", "title author category coverImage")
      .populate("issuedBy", "name");

    return res.status(201).json({
      success: true,
      message: "Book issued successfully.",
      borrowRecord: populatedRecord
    });

  } catch (error) {
    console.error("Issue book error:", error);

    // Restore inventory if it was decreased.
    if (copyDecreased && bookId) {
      await Book.updateOne(
        { _id: bookId },
        { $inc: { availableCopies: 1 } }
      ).catch(console.error);
    }

    // Restore request status if issue failed.
    if (requestClaimed && requestId) {
      await BookRequest.updateOne(
        { _id: requestId, status: "issued" },
        { $set: { status: "approved" } }
      ).catch(console.error);
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to issue book."
    });
  }
};

// =====================================
// ADMIN VIEWS ALL BORROW RECORDS
// =====================================
export const getAllBorrowRecords = async (req, res) => {
  try {
    const records = await BorrowRecord.find()
      .populate("student", "name email studentId")
      .populate("book", "title author category")
      .populate("issuedBy", "name")
      .populate("returnedTo", "name")
      .sort({ issueDate: -1 });

    return res.status(200).json(records);

  } catch (error) {
    console.error("Get all borrow records error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// =====================================
// STUDENT VIEWS OWN BORROWED BOOKS
// =====================================
export const getMyBorrowRecords = async (req, res) => {
  try {
    const records = await BorrowRecord.find({
      student: req.user._id
    })
      .populate("book", "title author category coverImage")
      .sort({ issueDate: -1 });

    return res.status(200).json(records);

  } catch (error) {
    console.error("Get my borrow records error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// =====================================
// ADMIN CONFIRMS PHYSICAL BOOK RETURN
// =====================================
export const returnBook = async (req, res) => {
  let recordUpdated = false;
  let bookId = null;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid borrowing record ID."
      });
    }

    // Change status first to prevent duplicate returns.
    const record = await BorrowRecord.findOneAndUpdate(
      {
        _id: id,
        status: "borrowed"
      },
      {
        $set: {
          status: "returned",
          returnDate: new Date(),
          returnedTo: req.user._id
        }
      },
      { new: true }
    );

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Active borrowing record not found or already returned."
      });
    }

    recordUpdated = true;
    bookId = record.book;

    // Increase inventory, but never above total copies.
    const book = await Book.findOneAndUpdate(
      {
        _id: record.book,
        $expr: {
          $lt: ["$availableCopies", "$totalCopies"]
        }
      },
      {
        $inc: { availableCopies: 1 }
      },
      { new: true }
    );

    if (!book) {
      throw new Error("Book inventory could not be updated.");
    }

    return res.status(200).json({
      success: true,
      message: "Book returned successfully.",
      record
    });

  } catch (error) {
    console.error("Return book error:", error);

    // Restore the borrowing record if inventory update failed.
    if (recordUpdated && bookId) {
      await BorrowRecord.updateOne(
        {
          _id: req.params.id,
          status: "returned"
        },
        {
          $set: {
            status: "borrowed",
            returnDate: null,
            returnedTo: null
          }
        }
      ).catch(console.error);
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to return book."
    });
  }
};

// =====================================
// ADMIN VIEWS OVERDUE BOOKS
// =====================================
export const getOverdueBooks = async (req, res) => {
  try {
    const records = await BorrowRecord.find({
      status: "borrowed",
      dueDate: { $lt: new Date() }
    })
      .populate("student", "name email studentId")
      .populate("book", "title author")
      .sort({ dueDate: 1 });

    return res.status(200).json(records);

  } catch (error) {
    console.error("Get overdue books error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
