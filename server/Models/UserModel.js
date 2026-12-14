import mongoose from "mongoose";

// Schema = the structure of every document stored in the "users" collection.
const UserSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // two members cannot share the same email
  },
  password: {
    type: String,
    required: true, // stored HASHED (bcrypt), never as plain text
  },
     booksBorrowed: {
    type: Number,
    default: 0,
  },
  profilePic: {
    type: String,
    default: "user.png", // file name inside the /uploads folder
  },
  userType: {            // <-- ADDED
    type: String,
    default: "user",
  },
});

// "users" -> MongoDB will create/use a collection called "users"
const UserModel = mongoose.model("users", UserSchema);

export default UserModel;
