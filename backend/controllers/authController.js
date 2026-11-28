
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";

// Create JWT token
const createToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production"
      ? "none"
      : "lax",
  maxAge: 24 * 60 * 60 * 1000,
};

// =============================================
// STUDENT SIGNUP
// =============================================
export const studentSignup = async (req, res) => {
  try {
    const {
      name,
      mobile,
      institutionType,
      studentId,
      className,
      section,
      course,
      department,
      semester,
      email,
      password,
    } = req.body;

    // Basic validation
    if (
      !name?.trim() ||
      !mobile?.trim() ||
      !institutionType ||
      !studentId?.trim() ||
      !email?.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    // Mobile validation
    if (!/^[0-9]{10}$/.test(mobile.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    // Institution validation
    if (!["school", "college"].includes(institutionType)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid institution type.",
      });
    }

    // School validation
    if (institutionType === "school") {
      if (!className || !section) {
        return res.status(400).json({
          success: false,
          message: "Class and section are required for school students.",
        });
      }
    }

    // College validation
    if (institutionType === "college") {
      if (!course || !department || !semester) {
        return res.status(400).json({
          success: false,
          message: "Course, department and semester are required for college students.",
        });
      }
    }

    // Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // Normalize data
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedStudentId = studentId.trim().toUpperCase();

    // Check existing email and Student ID
    const [existingEmail, existingStudentId] =
      await Promise.all([
        User.findOne({ email: normalizedEmail }),
        User.findOne({
          studentId: normalizedStudentId,
        }),
      ]);

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered.",
      });
    }

    if (existingStudentId) {
      return res.status(409).json({
        success: false,
        message: "This Student ID is already registered.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create student
    const student = await User.create({
      name: name.trim(),
      studentId: normalizedStudentId,
      email: normalizedEmail,
      phone: mobile.trim(),

      institutionType,

      // School fields
      className:
        institutionType === "school"
          ? className
          : "",
      section:
        institutionType === "school"
          ? section
          : "",

      // College fields
      course:
        institutionType === "college"
          ? course
          : "",
      department:
        institutionType === "college"
          ? department
          : "",
      semester:
        institutionType === "college"
          ? semester
          : "",

      password: hashedPassword,
      role: "student",
      status: "active",
    });

    return res.status(201).json({
      success: true,
      message: "Student account created successfully.",
      user: {
        id: student._id,
        name: student.name,
        studentId: student.studentId,
        email: student.email,
        phone: student.phone,
        institutionType: student.institutionType,
        className: student.className,
        section: student.section,
        course: student.course,
        department: student.department,
        semester: student.semester,
        role: student.role,
      },
    });

  } catch (error) {
    console.error("Student signup error:", error);

    // MongoDB duplicate key error
    if (error.code === 11000) {
      const duplicateField =
        Object.keys(error.keyPattern || {})[0];

      return res.status(409).json({
        success: false,
        message:
          duplicateField === "studentId"
            ? "This Student ID is already registered."
            : "This email address is already registered.",
      });
    }

    // Mongoose validation error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create student account.",
    });
  }
};

// =============================================
// COMMON LOGIN
// =============================================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    if (!["admin", "student"].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const token = createToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        phone: user.phone,
        institutionType: user.institutionType,
        className: user.className,
        section: user.section,
        course: user.course,
        department: user.department,
        semester: user.semester,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

// =============================================
// GET LOGGED-IN USER
// =============================================
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to get user details.",
    });
  }
};

// =============================================
// LOGOUT
// =============================================
export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production"
        ? "none"
        : "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};


// =============================================
// FORGOT PASSWORD
// =============================================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Generic response to prevent email enumeration
    const genericMessage =
      "If an account exists with this email, a password reset link has been sent.";

    if (!user) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires in 15 minutes
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Reset URL
    const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 12px;">

        <h2 style="color: #1d4ed8;">LibraryHub</h2>

        <h3>Password Reset Request</h3>

        <p>
          We received a request to reset your LibraryHub account password.
        </p>

        <p>
          Click the button below to reset your password.
        </p>

        <a
          href="${resetURL}"
          style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;"
        >
          Reset Password
        </a>

        <p style="margin-top: 20px;">
          This link will expire in 15 minutes.
        </p>

        <p>
          If you did not request a password reset, you can ignore this email.
        </p>

        <hr />

        <p style="color: #64748b; font-size: 12px;">
          LibraryHub — Read. Learn. Grow.
        </p>

      </div>
    `;

    await sendEmail({
      to: user.email,
      subject: "LibraryHub Password Reset",
      html,
    });

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });

  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};


// =============================================
// RESET PASSWORD
// =============================================
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required.",
      });
    }

    // Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // Hash token received from URL
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find matching unexpired token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset link is invalid or has expired.",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 12);

    user.password = hashedPassword;

    // Remove reset token after successful reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};