
import Book from "../models/Book.js";
import BorrowRecord from "../models/BorrowRecord.js";

// Add book
export const addBook = async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      publicationYear,
      totalCopies,
      shelfNumber,
      coverImage
    } = req.body;

    if (!title || !author || !category || !totalCopies) {
      return res.status(400).json({
        message: "Title, author, category and copies are required"
      });
    }

    const copies = Number(totalCopies);

    if (!Number.isInteger(copies) || copies < 1) {
      return res.status(400).json({
        message: "Copies must be a positive integer"
      });
    }

    const book = await Book.create({
      title,
      author,
      isbn: isbn || undefined,
      category,
      publisher,
      publicationYear,
      totalCopies: copies,
      availableCopies: copies,
      shelfNumber,
      coverImage
    });

    res.status(201).json({
      message: "Book added successfully",
      book
    });

  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      message: error.code === 11000
        ? "ISBN already exists"
        : error.message
    });
  }
};

// Get all books with search and filters
export const getBooks = async (req, res) => {
  try {
    const {
      search,
      category,
      available,
      page = 1,
      limit = 12
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { isbn: { $regex: search, $options: "i" } }
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (available === "true") {
      filter.availableCopies = { $gt: 0 };
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 12));

    const [books, total] = await Promise.all([
      Book.find(filter)
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit),

      Book.countDocuments(filter)
    ]);

    res.json({
      books,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageLimit)
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get one book
export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    res.json(book);

  } catch (error) {
    res.status(400).json({
      message: "Invalid book ID"
    });
  }
};

// Update book
export const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const allowed = [
      "title",
      "author",
      "isbn",
      "category",
      "publisher",
      "publicationYear",
      "shelfNumber",
      "coverImage"
    ];

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        book[field] = req.body[field];
      }
    });

    if (req.body.totalCopies !== undefined) {
      const copies = Number(req.body.totalCopies);
      const currentlyIssued = book.totalCopies - book.availableCopies;

      if (!Number.isInteger(copies) || copies < currentlyIssued) {
        return res.status(400).json({
          message: "Total copies cannot be less than issued copies"
        });
      }

      book.totalCopies = copies;
      book.availableCopies = copies - currentlyIssued;
    }

    await book.save();

    res.json({
      message: "Book updated successfully",
      book
    });

  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      message: error.code === 11000
        ? "ISBN already exists"
        : error.message
    });
  }
};

// Delete book
// Delete book
export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Check if the book is currently borrowed
    const activeRecord = await BorrowRecord.findOne({
      book: req.params.id,
      status: "borrowed",
    });

    if (activeRecord) {
      return res.status(400).json({
        message: "Cannot delete a book that is currently borrowed",
      });
    }

    await book.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Book deleted successfully",
    });

  } catch (error) {
    console.error("Delete book error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};