const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  role: { type: String, required: true },
  company: { type: String, required: true },
  duration: { type: String, required: true }, // e.g. "Feb 2023 - Present"
  achievements: [{ type: String }]
}, { _id: false });

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  techStack: [{ type: String }],
  link: { type: String }
}, { _id: false });

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  school: { type: String, required: true },
  year: { type: String, required: true }
}, { _id: false });

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  personalInfo: {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    location: { type: String },
    linkedin: { type: String },
    github: { type: String },
    website: { type: String }
  },
  summary: {
    type: String,
    required: true
  },
  skills: [{ type: String }],
  experience: [experienceSchema],
  projects: [projectSchema],
  education: [educationSchema]
}, { timestamps: true });

const ResumeModel = mongoose.model('Resume', resumeSchema);

module.exports = ResumeModel;
