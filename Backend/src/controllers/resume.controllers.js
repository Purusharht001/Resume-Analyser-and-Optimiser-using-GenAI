const puppeteer = require('puppeteer');
const { PDFParse } = require('pdf-parse');
const { generateOptimizedResume } = require('../services/ai.service');
const ResumeModel = require('../models/resume.model');
const InterviewReportModel = require('../models/interviewReport.model');


// Helper function to render a beautiful HTML resume template
function generateResumeHtml(data) {
  const { personalInfo, summary, skills, experience, projects, education } = data;
  
  const contactInfo = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.website
  ].filter(Boolean).join('  |  ');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>${personalInfo.name} - Resume</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
      
      body {
        font-family: 'Outfit', sans-serif;
        color: #1e293b;
        line-height: 1.5;
        margin: 0;
        padding: 0;
        font-size: 10.5pt;
      }
      
      .container {
        max-width: 800px;
        margin: 0 auto;
      }
      
      header {
        text-align: center;
        margin-bottom: 25px;
      }
      
      h1 {
        font-size: 26pt;
        font-weight: 700;
        margin: 0 0 6px 0;
        color: #0f172a;
        letter-spacing: -0.5px;
      }
      
      .contact-info {
        font-size: 9.5pt;
        color: #64748b;
        margin: 0;
        font-weight: 500;
      }
      
      section {
        margin-bottom: 22px;
      }
      
      h2 {
        font-size: 12.5pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #4f46e5;
        border-bottom: 1.5px solid #e2e8f0;
        padding-bottom: 4px;
        margin: 0 0 10px 0;
        letter-spacing: 0.5px;
      }
      
      .summary-text {
        color: #334155;
        text-align: justify;
        margin: 0;
      }
      
      .skills-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      
      .skills-list li {
        background: #f1f5f9;
        color: #334155;
        font-size: 9pt;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 6px;
        border: 1px solid #e2e8f0;
      }
      
      .item {
        margin-bottom: 16px;
      }
      
      .item-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 4px;
      }
      
      .item-title {
        font-size: 11pt;
        font-weight: 700;
        color: #0f172a;
      }
      
      .item-subtitle {
        font-size: 10.5pt;
        font-weight: 600;
        color: #475569;
        margin-top: 2px;
      }
      
      .item-date {
        font-size: 9.5pt;
        color: #64748b;
        font-weight: 500;
      }
      
      ul.achievements {
        margin: 5px 0 0 0;
        padding-left: 20px;
      }
      
      ul.achievements li {
        margin-bottom: 4px;
        color: #334155;
      }
      
      .project-tech {
        font-size: 9pt;
        font-weight: 600;
        color: #6366f1;
        margin-top: 4px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <header>
        <h1>${personalInfo.name}</h1>
        <p class="contact-info">${contactInfo}</p>
      </header>
      
      <section>
        <h2>Professional Summary</h2>
        <p class="summary-text">${summary}</p>
      </section>
      
      <section>
        <h2>Skills</h2>
        <ul class="skills-list">
          ${skills.map(s => `<li>${s}</li>`).join('')}
        </ul>
      </section>
      
      <section>
        <h2>Experience</h2>
        ${experience.map(exp => `
          <div class="item">
            <div class="item-header">
              <span class="item-title">${exp.role} <span style="font-weight: 400; color: #64748b;">at</span> ${exp.company}</span>
              <span class="item-date">${exp.duration}</span>
            </div>
            <ul class="achievements">
              ${exp.achievements.map(a => `<li>${a}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </section>
      
      <section>
        <h2>Projects</h2>
        ${projects.map(proj => `
          <div class="item">
            <div class="item-header">
              <span class="item-title">${proj.name}</span>
              ${proj.link ? `<span class="item-date" style="color: #4f46e5; text-decoration: none;">${proj.link}</span>` : ''}
            </div>
            <p style="margin: 0; color: #334155;">${proj.description}</p>
            ${proj.techStack && proj.techStack.length > 0 ? `
              <div class="project-tech">Technologies: ${proj.techStack.join(', ')}</div>
            ` : ''}
          </div>
        `).join('')}
      </section>
      
      <section>
        <h2>Education</h2>
        ${education.map(edu => `
          <div class="item">
            <div class="item-header">
              <span class="item-title">${edu.degree}</span>
              <span class="item-date">${edu.year}</span>
            </div>
            <div class="item-subtitle">${edu.school}</div>
          </div>
        `).join('')}
      </section>
    </div>
  </body>
  </html>
  `;
}

// Generate new AI optimized resume and download compiled PDF
exports.generateResumePdf = async (req, res) => {
  try {
    const { selfDescription, jobDescription } = req.body;

    if (!jobDescription) {
      return res.status(400).json({ error: "Job description is required to optimize the resume" });
    }

    // Parse the PDF buffer if uploaded, otherwise proceed with empty text
    let resumeText = "";
    if (req.file) {
      try {
        const parser = new PDFParse({ data: new Uint8Array(req.file.buffer) });
        const parsedPdf = await parser.getText();
        resumeText = parsedPdf.text || "";
      } catch (pdfError) {
        console.error("PDF Parsing Error:", pdfError.message);
        return res.status(400).json({ error: "Failed to parse PDF resume." });
      }
    }

    // Call Gemini to structure and optimize the profile
    const resumeData = await generateOptimizedResume({
      resumeText,
      selfDescription: selfDescription || "",
      jobDescription
    });

    // Save optimized resume to database
    const savedResume = new ResumeModel({
      user: req.user._id,
      personalInfo: resumeData.personalInfo,
      summary: resumeData.summary,
      skills: resumeData.skills,
      experience: resumeData.experience,
      projects: resumeData.projects,
      education: resumeData.education
    });
    await savedResume.save();

    // Compile into HTML
    const htmlContent = generateResumeHtml(resumeData);

    // Launch Puppeteer to create PDF
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        right: '15mm',
        bottom: '15mm',
        left: '15mm'
      }
    });

    await browser.close();

    // Stream PDF back to user
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resumeData.personalInfo.name.replace(/\s+/g, '_')}_Optimized_Resume.pdf"`);
    return res.send(pdfBuffer);

  } catch (error) {
    console.error("Error generating resume PDF:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
};

// Retrieve all saved optimized resumes for current user
exports.getSavedResumes = async (req, res) => {
  try {
    const resumes = await ResumeModel.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ resumes });
  } catch (error) {
    console.error("Error fetching saved resumes:", error);
    return res.status(500).json({ error: "Failed to retrieve saved resumes" });
  }
};

// Download a previously generated PDF by database ID
exports.downloadResumePdfById = async (req, res) => {
  try {
    const resumeData = await ResumeModel.findOne({ _id: req.params.id, user: req.user._id });
    if (!resumeData) {
      return res.status(404).json({ error: "Resume not found" });
    }

    // Compile into HTML
    const htmlContent = generateResumeHtml(resumeData);

    // Launch Puppeteer to create PDF
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        right: '15mm',
        bottom: '15mm',
        left: '15mm'
      }
    });

    await browser.close();

    // Stream PDF back
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resumeData.personalInfo.name.replace(/\s+/g, '_')}_Optimized_Resume.pdf"`);
    return res.send(pdfBuffer);

  } catch (error) {
    console.error("Error downloading saved resume PDF:", error);
    return res.status(500).json({ error: "Failed to compile resume to PDF" });
  }
};

// Generate new AI optimized resume PDF using an existing Interview Report ID
exports.generateResumePdfFromReport = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the interview report belonging to the user
    const report = await InterviewReportModel.findOne({ _id: id, user: req.user._id });
    if (!report) {
      return res.status(404).json({ error: "Interview report not found or unauthorized" });
    }

    const { resumeText, selfDescription, jobDescription } = report;

    // Call Gemini to structure and optimize the profile
    const resumeData = await generateOptimizedResume({
      resumeText,
      selfDescription: selfDescription || "",
      jobDescription
    });

    // Save optimized resume to database
    const savedResume = new ResumeModel({
      user: req.user._id,
      personalInfo: resumeData.personalInfo,
      summary: resumeData.summary,
      skills: resumeData.skills,
      experience: resumeData.experience,
      projects: resumeData.projects,
      education: resumeData.education
    });
    await savedResume.save();

    // Compile into HTML
    const htmlContent = generateResumeHtml(resumeData);

    // Launch Puppeteer to create PDF
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        right: '15mm',
        bottom: '15mm',
        left: '15mm'
      }
    });

    await browser.close();

    // Stream PDF back to user
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resumeData.personalInfo.name.replace(/\s+/g, '_')}_Optimized_Resume.pdf"`);
    return res.send(pdfBuffer);

  } catch (error) {
    console.error("Error generating resume PDF from report:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
};

