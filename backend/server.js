
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import libraryRoutes from "./routes/libraryRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";

import { createServer } from "http";
import { initializeSocket } from "./config/socket.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import penaltyRoutes from "./routes/penaltyRoutes.js";

dotenv.config();

const app = express();

// CORS CONFIGURATION
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ]
  })
);

// MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "LibraryHub backend is running."
  });
});

// Serve uploaded book images
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

// API ROUTES
app.use("/api/auth", authRoutes);

app.use("/api/library", libraryRoutes);

app.use("/api/students", studentRoutes);

app.use("/api/books", bookRoutes);

app.use("/api/penalties", penaltyRoutes);


// NOTIFICATIONS ROUTES
app.use("/api/notifications", notificationRoutes);

// START SERVER
// START SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Create HTTP server
    const httpServer = createServer(app);

    // Initialize Socket.IO
    initializeSocket(httpServer);

    // Start HTTP + Socket.IO server
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("MongoDB connected.");
      console.log("Socket.IO initialized.");
      console.log("Auth API: /api/auth");
      console.log("Library API: /api/library");
      console.log("Students API: /api/students");
      console.log("Books API: /api/books");
      console.log("Notifications API: /api/notifications");
    });

  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();