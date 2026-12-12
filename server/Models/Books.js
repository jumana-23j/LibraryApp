import mongoose from "mongoose";

// Schema = the structure of every document stored in the "books" collection.
const BookSchema = mongoose.Schema(
  {
        title: {
      type: String,
      required: true,
      trim: true, // removes spaces at the start and the end
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "General",
      trim: true,
    },
    copies: {
      type: Number, // total number of copies the library owns
      required: true,
      min: 1,
    },
    available: {
      type: Number, // copies currently on the shelf (copies - borrowed)
      required: true,
      min: 0,
    },
    // Members who currently have the book (works like "likes.users" in PostIT)
    borrowers: [
      {
        userId: { type: String, required: true },
        borrowedAt: { type: Date, default: Date.now }, // used to compute the due date
        _id: false, // no extra _id for every borrower entry
      },
    ],
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false, // Set to false to disable updatedAt
    },
  }
);

// "books" -> MongoDB will create/use a collection called "books"
const BookModel = mongoose.model("books", BookSchema);

export default BookModel;
