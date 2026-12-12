import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import * as ENV from "../config";

const initialState = {
  books: [],
  status: "idle",
  error: null,
};

// Add a new book to the library
export const saveBook = createAsyncThunk("books/saveBook", async (bookData) => {
  try {
    const response = await axios.post(`${ENV.SERVER_URL}/saveBook`, {
      title: bookData.title,
      author: bookData.author,
      category: bookData.category,
      copies: bookData.copies,
    });
    const book = response.data.book; //Response from the backend API with the book object.

    return book; //Return the new book to Redux
  } catch (error) {
    console.log(error);
  }
});

// Get all books
export const getBooks = createAsyncThunk("books/getBooks", async () => {
  try {
    const response = await axios.get(`${ENV.SERVER_URL}/getBooks`);
    return response.data.books;
  } catch (error) {
    console.log(error);
  }
});
// Delete a book
export const deleteBook = createAsyncThunk(
  "books/deleteBook",
  async (bookId) => {
    try {
      const response = await axios.delete(
        `${ENV.SERVER_URL}/deleteBook/${bookId}`
      );

      const book = response.data.book; // The deleted book returned by the API

      return book; // Return the deleted book to Redux
    } catch (error) {
      console.log(error);
    }
  }
);
// Borrow a book, or return it if the member already has it
export const borrowBook = createAsyncThunk(
  "books/borrowBook",
  async (bookData, thunkAPI) => {
    try {
      //Pass along the URL the bookId
      const response = await axios.put(
        `${ENV.SERVER_URL}/borrowBook/${bookData.bookId}`,
        {
          userId: bookData.userId,
        }
      );
      return response.data.book;
    } catch (error) {
      // show the server message (e.g. "No copies available.")
      const message = error.response?.data?.error || "An error occurred";
      alert(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);
const bookSlice = createSlice({
  name: "books",
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(saveBook.pending, (state) => {
        state.status = "loading";
      })
      .addCase(saveBook.fulfilled, (state, action) => {
        state.status = "succeeded";
        // add the latest book in the beginning of the list
        if (action.payload) state.books.unshift(action.payload);
      })
      .addCase(saveBook.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(getBooks.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getBooks.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Update the state with fetched books
        if (action.payload) state.books = action.payload;
      })
      .addCase(getBooks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
            .addCase(deleteBook.fulfilled, (state, action) => {
        state.status = "succeeded";

        // Remove the deleted book from Redux state
        if (action.payload) {
          state.books = state.books.filter(
            (book) => book._id !== action.payload._id
          );
        }
      })
      .addCase(deleteBook.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
     .addCase(borrowBook.pending, (state) => {
        state.status = "loading";
      })
      .addCase(borrowBook.fulfilled, (state, action) => {
        state.status = "succeeded";
        //Search the book id from the books state
        const updatedIndex = state.books.findIndex(
          (book) => book._id === action.payload._id
        );

        //If found, replace the book with the updated one from the server
        if (updatedIndex !== -1) {
          state.books[updatedIndex] = action.payload;
        }
      })
      .addCase(borrowBook.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default bookSlice.reducer;
