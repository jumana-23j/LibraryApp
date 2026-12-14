import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import UserModel from "./Models/UserModel.js";
import BookModel from "./Models/Books.js";
import bcrypt from "bcrypt";
import multer from "multer";
import { fileURLToPath } from "url";
import { dirname } from "path";
import fs from "fs";
import path from "path";
import * as ENV from "./config.js";

const app = express();
app.use(express.json()); // lets the server read JSON sent in req.body

const corsOptions = {
  origin: ENV.CLIENT_URL, //client URL local (http://localhost:3000)
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true, // Enable credentials (cookies, authorization headers, etc.)
};
app.use(cors(corsOptions));

//Database connection (MongoDB Atlas)
// NOTE: a template string needs backticks ` ` so the ${...} values are replaced.
// encodeURIComponent protects special characters (@ : /) inside the password.
//const connectString = `mongodb+srv://${ENV.DB_USER}:${encodeURIComponent(
// ENV.DB_PASSWORD
//)}@${ENV.DB_CLUSTER}/${ENV.DB_NAME}?retryWrites=true&w=majority&appName=LibraryCluster`;
//Database connection
const connectString = `mongodb+srv://${ENV.DB_USER}:${ENV.DB_PASSWORD}@${ENV.DB_CLUSTER}/${ENV.DB_NAME}?appName=LibraryCluster`;

mongoose
  .connect(connectString)
  .then(() => console.log("MongoDB connected."))
  .catch((err) => console.log("MongoDB connection error:", err.message));

// Serve static files from the 'uploads' directory
// Convert the URL of the current module to a file path
const __filename = fileURLToPath(import.meta.url);

// Get the directory name from the current file path
const __dirname = dirname(__filename);

// Requests to '/uploads' will serve files from the local 'uploads' folder
app.use("/uploads", express.static(__dirname + "/uploads"));

// Set up multer for file storage (profile pictures)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Specify the directory to save uploaded files
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); // Unique filename
  },
});
// Create multer instance
const upload = multer({ storage: storage });

//POST API - registerUser
app.post("/registerUser", async (req, res) => {
  try {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;
    const hashedpassword = await bcrypt.hash(password, 10); // 10 = salt rounds

    const user = new UserModel({
      name: name,
      email: email,
      password: hashedpassword,
    });

    await user.save();
    res.send({ user: user, msg: "Added." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "An error occurred" });
  }
});

//POST API-login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body; //using destructuring
    //search the user
    const user = await UserModel.findOne({ email: email });

    //if not found
    if (!user) {
      return res.status(500).json({ error: "User not found." });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Authentication failed" });
    }

    //if everything is ok, send the user and message
    res.status(200).json({ user, message: "Success." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//POST API-logout
app.post("/logout", async (req, res) => {
  res.status(200).json({ message: "Logged out successfully" });
});
//GET API - getUsers
app.get("/getUsers", async (req, res) => {
  try {
    // Fetch all users from the "UserModel" collection, sorted by name in descending order
    const users = await UserModel.find({}).sort({ name: 1 });
    const userPost = await UserModel.countDocuments({});
    res.send({ users: users, count: userPost });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

//POST API - saveBook (add a new book to the library)
app.post("/saveBook", async (req, res) => {
  try {
    const { title, author, category, copies } = req.body;
    const totalCopies = Number(copies) || 1;

    const book = new BookModel({
      title: title,
      author: author,
      category: category || "General",
      copies: totalCopies,
      available: totalCopies, // when a book is added, all copies are available
    });

    await book.save();
    res.send({ book: book, msg: "Added." }); //send to the client the JSON object
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "An error occurred" });
  }
});

//GET API - getBooks
app.get("/getBooks", async (req, res) => {
  try {
    // Fetch all books from the "BookModel" collection, newest first
    const books = await BookModel.find({}).sort({ createdAt: -1 });

    const countBook = await BookModel.countDocuments({});

    res.send({ books: books, count: countBook });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});
//PUT API - borrowBook (toggles between Borrow and Return)
app.put("/borrowBook/:bookId/", async (req, res) => {
  const bookId = req.params.bookId; //Extract the ID of the book from the URL
  const userId = req.body.userId;
  const MAX_BOOKS = 3; // a member can hold at most 3 books at the same time

  try {
    //search the bookId if it exists
    const bookToUpdate = await BookModel.findOne({ _id: bookId });

    if (!bookToUpdate) {
      return res.status(404).json({ error: "Book not found." });
    }

    //Check if this member already has the book
    const alreadyBorrowed = bookToUpdate.borrowers.some(
      (b) => b.userId === userId,
    );

    if (alreadyBorrowed) {
      // The member already borrowed it, so RETURN it
      const updatedBook = await BookModel.findOneAndUpdate(
        { _id: bookId },
        {
          $inc: { available: 1 }, // one more copy on the shelf
          $pull: { borrowers: { userId: userId } }, // remove member from borrowers
        },
        { new: true }, // Return the modified document
      );

      // CALCULATION: count the books this member holds now and save it in "users"
      const holdingNow = await BookModel.countDocuments({
        "borrowers.userId": userId,
      });
      await UserModel.findOneAndUpdate(
        { _id: userId },
        { booksBorrowed: holdingNow },
      );

      res.json({ book: updatedBook, msg: "Book returned." });
    } else {
      // The member doesn't have it, so BORROW it (only if a copy is available)
      // CALCULATION: count the books this member holds right now
      const currentlyBorrowed = await BookModel.countDocuments({
        "borrowers.userId": userId,
      });

      // VALIDATION: stop the borrow when the limit is reached
      if (currentlyBorrowed >= MAX_BOOKS) {
        return res.status(400).json({
          error: `You can borrow at most ${MAX_BOOKS} books at the same time. Please return a book first.`,
        });
      }

      if (bookToUpdate.available <= 0) {
        return res.status(400).json({ error: "No copies available." });
      }

      const updatedBook = await BookModel.findOneAndUpdate(
        { _id: bookId },
        {
          $inc: { available: -1 }, // one less copy on the shelf
          $push: { borrowers: { userId: userId, borrowedAt: new Date() } },
        },
        { new: true },
      );

      // CALCULATION: count the books this member holds now and save it in "users"
      const holdingNow = await BookModel.countDocuments({
        "borrowers.userId": userId,
      });
      const updatedUser = await UserModel.findOneAndUpdate(
        { _id: userId },
        { booksBorrowed: holdingNow },
        { new: true },
      );

      res.json({ book: updatedBook, user: updatedUser, msg: "Book borrowed." });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});
//DELETE API - deleteBook
app.delete("/deleteBook/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const deletedBook = await BookModel.findByIdAndDelete(id);

    if (!deletedBook) {
      return res.status(404).json({ msg: "Book not found." });
    }

    res.send({ book: deletedBook, msg: "Deleted successfully." });
  } catch (error) {
    res.status(500).json({ error: "An error occurred." });
  }
});
//PUT API - updateUserProfile (name, password and profile picture)
app.put(
  "/updateUserProfile/:email/",
  upload.single("profilePic"), // Middleware to handle single file upload
  async (req, res) => {
    const email = req.params.email;
    const name = req.body.name;
    const password = req.body.password;
    const userType = req.body.userType; 

    try {
      // Find the user by email in the database
      const userToUpdate = await UserModel.findOne({ email: email });

      // If the user is not found, return a 404 error
      if (!userToUpdate) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if a file was uploaded and get the filename
      if (req.file) {
        // delete the old image first (but never delete the default user.png)
        if (userToUpdate.profilePic && userToUpdate.profilePic !== "user.png") {
          const oldFilePath = path.join(
            __dirname,
            "uploads",
            userToUpdate.profilePic,
          );
          fs.unlink(oldFilePath, (err) => {
            if (err) {
              console.error("Error deleting file:", err);
            } else {
              console.log("Old file deleted successfully");
            }
          });
        }
        userToUpdate.profilePic = req.file.filename; // Set new profile picture
      } else {
        console.log("No file uploaded");
      }

      // Update user's name
      userToUpdate.name = name;
      //if there is a value of userType in the request assign the new value
      if (userType) userToUpdate.userType = userType;


      // Hash the new password and update only if it has changed
      if (password !== userToUpdate.password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        userToUpdate.password = hashedPassword;
      }

      // Save the updated user information to the database
      await userToUpdate.save();

      // Send the updated user data and a success message as a response
      res.send({ user: userToUpdate, msg: "Updated." });
    } catch (err) {
      // Handle any errors during the update process
      res.status(500).json({ error: err.message });
    }
  },
);
//DELETE API - deleteUser
app.delete("/deleteUser/:id/", async (req, res) => {
  const id = req.params.id;
  try {
    const user = await UserModel.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ msg: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "An error occurred while deleting the user" });
  }
});

//GET API - for retrieving a single user
app.get("/getUser/:id", async (req, res) => {
  const id = req.params.id;
  try {
    // Find the user by _id
    const user = await UserModel.findById(id);
    res.send({ user: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "An error occurred" });
  }
});

const port = ENV.PORT || 3001;
app.listen(3001, "0.0.0.0", () => {
  console.log(`You are connected at port: ${port}`);
});

