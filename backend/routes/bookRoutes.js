
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

import {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook
} from "../controllers/bookController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Create book image directory
const uploadDir = path.join(process.cwd(), "uploads", "books");

fs.mkdirSync(uploadDir, { recursive: true });

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  // FIXED: Generate a unique filename
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const uniqueName = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${extension}`;

    cb(null, uniqueName);
  }
});

// Image upload validation
const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  }
});

// Upload book cover
router.post(
  "/upload-cover",
  protect,
  adminOnly,
  (req, res, next) => {
    upload.single("coverImage")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }

      next();
    });
  },

  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image."
      });
    }

    const imageUrl =
      `${req.protocol}://${req.get("host")}/uploads/books/${req.file.filename}`;

    return res.status(200).json({
      success: true,
      message: "Book cover uploaded successfully.",
      imageUrl
    });
  }
);

// Existing book routes
router.get("/", protect, getBooks);

router.get("/:id", protect, getBookById);

router.post("/", protect, adminOnly, addBook);

router.put("/:id", protect, adminOnly, updateBook);

router.delete("/:id", protect, adminOnly, deleteBook);

export default router;
