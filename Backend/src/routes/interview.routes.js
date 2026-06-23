const express = require("express");
const router = express.Router();
const { generateReport, getReports, getReportById } = require("../controllers/interview.controllers");
const { generateResumePdfFromReport } = require("../controllers/resume.controllers");
const { protect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/file.middleware");

// Route for generating interview report
router.post("/generate", protect, upload.single("resume"), generateReport);

// Route for retrieving all reports
router.get("/", protect, getReports);

// Route for retrieving a specific report by ID
router.get("/:id", protect, getReportById);

// Route for generating and downloading resume PDF from an existing report
router.post("/resume/pdf/:id", protect, generateResumePdfFromReport);

module.exports = router;