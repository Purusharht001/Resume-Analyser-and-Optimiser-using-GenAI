const express = require("express");
const router = express.Router();
const { register, login, logout, getProfile } = require("../controllers/auth.controllers");
const { protect } = require("../middlewares/auth.middleware");

// Route for user registration
router.post("/register", register);

// Route for user login
router.post("/login", login);

// Route for user logout
router.post("/logout", protect, logout);

// Route for user profile
router.get("/profile", protect, getProfile);

module.exports = router;
