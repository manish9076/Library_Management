import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    studentId: {
      type: String,
      trim: true,
      uppercase: true,
      required: function () {
        return this.role === "student";
      },
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    // Institution type: School or College
    institutionType: {
      type: String,
      enum: ["school", "college", ""],
      default: "",
      required: function () {
        return this.role === "student";
      },
    },

    // School fields
    className: {
      type: String,
      default: "",
      trim: true,
    },

    section: {
      type: String,
      default: "",
      trim: true,
    },

    // College fields
    course: {
      type: String,
      default: "",
      trim: true,
    },

    department: {
      type: String,
      trim: true,
      default: "",
    },

    semester: {
      type: String,
      default: "",
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    // Reset Password Fields
    resetPasswordToken: {
      type: String,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "student"],
      default: "student",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

// Unique Student ID index
userSchema.index({ studentId: 1 }, { unique: true, sparse: true });

const User = mongoose.model("User", userSchema);

export default User;
