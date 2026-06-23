const { GoogleGenAI } = require('@google/genai');
const { z } = require('zod');
const { zodToJsonSchema } = require('zod-to-json-schema');

const interviewReportSchema = z.object({
  matchScore: z.number().describe("The matching score (0 to 100) indicating how well the candidate's resume/profile matches the job description requirements"),
  technicalQuestions: z.array(z.object({
    question: z.string().describe("The technical question can be asked in the interview"),
    intention: z.string().describe("The intention of interviewer behind asking this question"),
    answer: z.string().describe("How to answer this question, what points to cover, what approach")
  })).describe("Technical questions that can be asked in the interview along with their intention and model answer"),
  behavioralQuestions: z.array(z.object({
    question: z.string().describe("The technical question can be asked in the interview"),
    intention: z.string().describe("The intention of interviewer behind asking this question"),
    answer: z.string().describe("How to answer this question, what points to cover, what approach")
  })).describe("Behavioral questions that can be asked in the interview along with their intention and model answer"),
  skillGaps: z.array(z.object({
    skill: z.string().describe("The skill which the candidate is lacking"),
    severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. low, medium, high")
  })).describe("List of skill gaps in the candidate's profile along with their severity level"),
  preparationPlan: z.array(z.object({
    day: z.number().describe("The day number in the preparation plan, starting from 1"),
    focus: z.string().describe("The main focus of this day in the preparation plan, e.g. React, Node.js"),
    tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow")
  })).describe("A day-wise preparation plan for the candidate to follow in order to improve")
});

const optimizedResumeSchema = z.object({
  personalInfo: z.object({
    name: z.string().describe("The full name of the candidate"),
    email: z.string().describe("The email address of the candidate"),
    phone: z.string().describe("The contact phone number of the candidate"),
    location: z.string().describe("The location of the candidate, e.g. City, Country"),
    linkedin: z.string().describe("LinkedIn profile URL"),
    github: z.string().describe("GitHub profile URL"),
    website: z.string().describe("Personal website or portfolio URL")
  }).describe("Candidate personal and contact information"),
  summary: z.string().describe("A professional profile summary tailored to the target job description"),
  skills: z.array(z.string()).describe("A list of key technical skills, tools, and languages relevant to the job"),
  experience: z.array(z.object({
    role: z.string().describe("The job title or role"),
    company: z.string().describe("The name of the company or employer"),
    duration: z.string().describe("The duration of employment, e.g. Feb 2023 - Present"),
    achievements: z.array(z.string()).describe("A list of accomplishments and duties, optimized with action verbs and metrics")
  })).describe("Professional work history optimized for the target role"),
  projects: z.array(z.object({
    name: z.string().describe("The name of the project"),
    description: z.string().describe("A brief description of what the project does"),
    techStack: z.array(z.string()).describe("A list of technologies used in the project"),
    link: z.string().describe("Project link, e.g. GitHub or live demo URL")
  })).describe("Personal or academic projects showcasing relevant skills"),
  education: z.array(z.object({
    degree: z.string().describe("The degree or certification received"),
    school: z.string().describe("The name of the educational institution"),
    year: z.string().describe("The year of graduation or completion")
  })).describe("Educational background")
});

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) {
        throw new Error("GOOGLE_GENAI_API_KEY is not set in the .env file.");
    }

    try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Generate an interview report for a candidate with the following details:
        Resume: ${resume}
        Self Description: ${selfDescription}
        Job Description: ${jobDescription}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseJsonSchema: zodToJsonSchema(interviewReportSchema)
            }
        });

        const parsed = JSON.parse(response.text);
        return parsed;
    } catch (error) {
        console.error("Error calling Gemini API:", error.message);
        throw error;
    }
}

async function generateOptimizedResume({ resumeText, selfDescription, jobDescription }) {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) {
        throw new Error("GOOGLE_GENAI_API_KEY is not set in the .env file.");
    }

    try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Generate a professionally optimized and structured resume based on the following candidate inputs and target Job Description. Clean up and refine the resume bullet points, align the skills, and craft a compelling profile summary tailored to the job requirements.
        
        Candidate Original Resume Text:
        ${resumeText}
        
        Candidate Self Description / Background Context:
        ${selfDescription}
        
        Target Job Description:
        ${jobDescription}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseJsonSchema: zodToJsonSchema(optimizedResumeSchema)
            }
        });

        const parsed = JSON.parse(response.text);
        return parsed;
    } catch (error) {
        console.error("Error calling Gemini API for resume optimization:", error.message);
        throw error;
    }
}

module.exports = {
  generateInterviewReport,
  generateOptimizedResume
};