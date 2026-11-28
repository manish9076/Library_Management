
import mongoose from "mongoose";

const penaltySchema = new mongoose.Schema(
  {
    // Student who owes the penalty
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Related borrowing record
    borrowRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BorrowRecord",
      required: true,
    },

    // Related book
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },

    // Number of overdue days when penalty is assigned
    daysOverdue: {
      type: Number,
      required: true,
      min: 1,
    },

    // Penalty amount in INR
    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Penalty payment status
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },

    // Payment method
    paymentMethod: {
      type: String,
      enum: ["cash", "online", "other", ""],
      default: "",
    },

    // Payment confirmation date
    paidAt: {
      type: Date,
      default: null,
    },

    // Admin who assigned the penalty
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Admin who confirmed payment
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Optional payment reference
    paymentReference: {
      type: String,
      default: "",
      trim: true,
    },

    // Optional admin remarks
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate penalty records for the same borrowing record
penaltySchema.index(
  { borrowRecord: 1 },
  { unique: true }
);

// Query unpaid penalties efficiently
penaltySchema.index({
  student: 1,
  status: 1,
});

const Penalty = mongoose.model("Penalty", penaltySchema);

export default Penalty;
