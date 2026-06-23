const express = require("express");
const router = express.Router();
const { generateResumePdf, getSavedResumes, downloadResumePdfById } = require("../controllers/resume.controllers");
const { protect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/file.middleware");

// Route for generating AI optimized resume PDF (requires PDF resume upload)
router.post("/generate", protect, upload.single("resume"), generateResumePdf);

// Route for fetching metadata of saved resumes
router.get("/", protect, getSavedResumes);

// Route for downloading compiled PDF for a saved resume by ID
router.get("/:id/pdf", protect, downloadResumePdfById);

module.exports = router;
