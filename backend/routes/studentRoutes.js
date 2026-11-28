
import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =========================
// GET ALL STUDENTS
// =========================
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =========================
// ADD STUDENT BY ADMIN
// =========================
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      name,
      email,
      studentId,
      phone,
      institutionType,
      className,
      section,
      course,
      department,
      semester,
      password,
    } = req.body;

    // Required field validation
    if (
      !name ||
      !email ||
      !studentId ||
      !institutionType ||
      !password
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    // Check email
    const existingEmail = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Check Student ID
    const existingStudentId = await User.findOne({
      studentId: studentId.trim().toUpperCase(),
    });

    if (existingStudentId) {
      return res.status(400).json({
        message: "Student ID already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create student
    const student = await User.create({
      name,
      email: email.trim().toLowerCase(),
      studentId: studentId.trim().toUpperCase(),
      phone,
      institutionType,
      className,
      section,
      course,
      department,
      semester,
      password: hashedPassword,
      role: "student",
      status: "active",
    });

    // Remove password from response
    const studentData = student.toObject();
    delete studentData.password;

    res.status(201).json({
      message: "Student added successfully",
      student: studentData,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =========================
// CHANGE STUDENT STATUS
// =========================
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "Invalid student status",
      });
    }

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      { status },
      { new: true }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student status updated",
      student,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;
