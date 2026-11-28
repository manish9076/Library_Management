import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

let io;

const getCookieToken = (cookieHeader = "") => {
  const cookies = cookieHeader.split(";");

  const tokenCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("token="),
  );

  if (!tokenCookie) return null;

  return decodeURIComponent(tokenCookie.trim().substring("token=".length));
};

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  // Authenticate Socket.IO connections
  io.use(async (socket, next) => {
    try {
      const token = getCookieToken(socket.handshake.headers.cookie);

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      if (user.status !== "active") {
        return next(new Error("Account inactive"));
      }

      if (!["admin", "student"].includes(user.role)) {
        return next(new Error("Unauthorized role"));
      }

      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Invalid authentication"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    const userRole = socket.user.role;

    // Admin room
    if (userRole === "admin") {
      socket.join(`admin:${userId}`);

      console.log(`Admin connected to Socket.IO: ${socket.user.name}`);
    }

    // Student room
    if (userRole === "student") {
      socket.join(`student:${userId}`);

      console.log(`Student connected to Socket.IO: ${socket.user.name}`);
    }

    socket.on("disconnect", () => {
      console.log(`${userRole} disconnected: ${socket.user.name}`);
    });
  });

  return io;
};

// Access initialized Socket.IO instance
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
