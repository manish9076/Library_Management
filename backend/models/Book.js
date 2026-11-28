
import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    author: {
      type: String,
      required: true
    },

    isbn: {
      type: String,
      unique: true,
      sparse: true
    },

    category: {
      type: String,
      required: true
    },

    publisher: String,

    publicationYear: Number,

    totalCopies: {
      type: Number,
      required: true,
      min: 1
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0
    },

    shelfNumber: String,

    coverImage: String
  },
  { timestamps: true }
);

export default mongoose.model("Book", bookSchema);
