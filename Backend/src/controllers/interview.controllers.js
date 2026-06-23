const { PDFParse } = require('pdf-parse');
const { generateInterviewReport } = require('../services/ai.service');
const InterviewReportModel = require('../models/interviewReport.model');

exports.generateReport = async (req, res) => {
    try {
        const { selfDescription, jobDescription } = req.body;

        if (!jobDescription) {
            return res.status(400).json({ error: "Job description is required" });
        }

        if (!req.file) {
            return res.status(400).json({ error: "Resume file (PDF) is required" });
        }

        // Parse PDF file to extract text content
        let resumeText = "";
        try {
            const parser = new PDFParse({ data: new Uint8Array(req.file.buffer) });
            const parsedPdf = await parser.getText();
            resumeText = parsedPdf.text || "";
        } catch (pdfError) {
            console.error("PDF Parsing Error:", pdfError.message);
            return res.status(400).json({ error: "Failed to parse PDF file. Ensure it is a valid PDF." });
        }

        // Call Gemini to generate the structured interview report
        const reportData = await generateInterviewReport({
            resume: resumeText,
            selfDescription: selfDescription || "",
            jobDescription
        });

        // Save report to database
        const newReport = new InterviewReportModel({
            user: req.user._id,
            jobDescription,
            resumeText,
            selfDescription: selfDescription || "",
            matchScore: reportData.matchScore,
            technicalQuestions: reportData.technicalQuestions || [],
            behavioralQuestions: reportData.behavioralQuestions || [],
            skillGaps: reportData.skillGaps || [],
            preparationPlan: reportData.preparationPlan || []
        });

        await newReport.save();

        return res.status(201).json({
            message: "Interview report generated successfully",
            report: newReport
        });
    } catch (error) {
        console.error("Error generating report:", error);
        return res.status(500).json({ error: error.message || "Internal server error" });
    }
};

exports.getReports = async (req, res) => {
    try {
        const reports = await InterviewReportModel.find({ user: req.user._id }).sort({ createdAt: -1 });
        return res.status(200).json({ reports });
    } catch (error) {
        console.error("Error retrieving reports:", error);
        return res.status(500).json({ error: "Failed to retrieve reports" });
    }
};

exports.getReportById = async (req, res) => {
    try {
        const report = await InterviewReportModel.findOne({ _id: req.params.id, user: req.user._id });
        if (!report) {
            return res.status(404).json({ error: "Report not found" });
        }
        return res.status(200).json({ report });
    } catch (error) {
        console.error("Error retrieving report by ID:", error);
        return res.status(500).json({ error: "Failed to retrieve report" });
    }
};
