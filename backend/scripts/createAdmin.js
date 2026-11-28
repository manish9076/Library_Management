
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || "Library Administrator";

    if (!email || !password || password.length < 12) {
      throw new Error(
        "Admin email and password of at least 12 characters are required"
      );
    }

    // Generate a fresh bcrypt hash
    const hashedPassword = await bcrypt.hash(password, 12);

    // Find existing account
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin && existingAdmin.role !== "admin") {
      throw new Error(
        "This email already belongs to a non-admin account"
      );
    }

    if (existingAdmin) {
      // UPDATE existing admin credentials
      existingAdmin.name = name;
      existingAdmin.password = hashedPassword;
      existingAdmin.role = "admin";
      existingAdmin.status = "active";

      await existingAdmin.save();

      console.log("Admin account updated successfully");
    } else {
      // CREATE new admin account
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
        status: "active"
      });

      console.log("Admin account created successfully");
    }

    console.log("Admin email:", email);
    console.log("Admin password hash updated successfully");

  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
