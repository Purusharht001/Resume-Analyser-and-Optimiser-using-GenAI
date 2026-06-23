const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true, // Creates a unique index in MongoDB
    required: [true, "Name is required"],
  },
  email: {
    type: String,
    unique: true, // Creates a unique index in MongoDB
    required: [true, "Email is required"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
  },
});

// Capitalizing model name ("User") is the standard convention
const UserModel = mongoose.model("User", userSchema);

module.exports = UserModel;