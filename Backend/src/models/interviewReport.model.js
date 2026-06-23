const mongoose = require('mongoose');

/**
 * - job description : String
 * - resume text : String
 * - Self description : String
 * 
 * - matchScore : Number
 * 
 * - Technical questions :
 *      [{
 *          question : "",
 *          intention : "",
 *          answer : "",
 *      }]
 * - Behavioral questions : [
 * {
 *          question : "",
 *          intention : "",
 *          answer : "",
 * }
 * ]
 * - Skill gaps : [{
 *          skill : "",
 *          severity : {
 *              type: String,
 *              enum : ["low", "medium", "high"]
 *          }
 * }]
 * - preparation plan :[{
 *          day : Number,
 *          focus : String,
 *          tasks: [String]
 * }]
 * 
 */

const technicalQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  intention: { type: String },
  answer: { type: String },
}, { _id: false });

const behavioralQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  intention: { type: String },
  answer: { type: String },
}, { _id: false });

const skillGapSchema = new mongoose.Schema({
  skill: { type: String, required: true },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true,
  },
}, { _id: false });

const preparationPlanSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  focus: { type: String, required: true },
  tasks: [{ type: String }],
}, { _id: false });

const interviewReportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  jobDescription: {
    type: String,
    required: true,
  },
  resumeText: {
    type: String,
    required: true,
  },
  selfDescription: {
    type: String,
  },
  matchScore: {
    type: Number,
    required: true,
  },
  technicalQuestions: [technicalQuestionSchema],
  behavioralQuestions: [behavioralQuestionSchema],
  skillGaps: [skillGapSchema],
  preparationPlan: [preparationPlanSchema],
}, { timestamps: true });

const InterviewReportModel = mongoose.model('InterviewReport', interviewReportSchema);

module.exports = InterviewReportModel;
