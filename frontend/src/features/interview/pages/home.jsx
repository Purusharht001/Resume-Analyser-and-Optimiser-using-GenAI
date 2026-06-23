import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../hooks/useInterview';

export const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Custom Hook for Interview & Report Management
  const {
    reports,
    selectedReport,
    setSelectedReport,
    loading,
    pdfLoading,
    historyLoading,
    error,
    setError,
    runAnalysis,
    loadReportDetails,
    downloadOptimizedResume
  } = useInterview();
  
  // Local Form & UI State
  const [resumeFile, setResumeFile] = useState(null);
  const [selfDescription, setSelfDescription] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);


  
  // Expanded Accordion State for Question Cards
  const [expandedQuestions, setExpandedQuestions] = useState({});

  const fileInputRef = useRef(null);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Drag and Drop File Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        setResumeFile(file);
      } else {
        setError('Only PDF resumes are supported.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf') {
        setResumeFile(file);
      } else {
        setError('Only PDF resumes are supported.');
      }
    }
  };

  // Submit Handler for AI Analysis
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!resumeFile) {
      setError('Please upload a resume.');
      return;
    }
    if (!jobDescription.trim()) {
      setError('Please provide a job description.');
      return;
    }

    const res = await runAnalysis(resumeFile, selfDescription, jobDescription);
    if (res.success) {
      // Reset form fields
      setResumeFile(null);
      setSelfDescription('');
      setJobDescription('');
    }
  };



  // Select a historical report
  const handleSelectReport = (reportId) => {
    loadReportDetails(reportId);
  };

  const toggleQuestion = (index) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // Calculate Dashoffset for Match Score Ring (circumference = 2 * pi * r = 2 * 3.14159 * 38 = 238.76)
  const calculateDashoffset = (score) => {
    const circumference = 238.76;
    const cleanScore = Math.min(Math.max(score || 0, 0), 100);
    return circumference - (cleanScore / 100) * circumference;
  };

  return (
    <div className="dashboard-container">
      {/* 1. Left Sidebar: User Details & History */}
      <div className="sidebar-panel">
        <div className="profile-badge" style={{ gap: '8px' }}>
          <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '1.75rem' }}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <h3 style={{ fontSize: '1.2rem' }}>{user?.name}</h3>
          <p style={{ fontSize: '0.85rem' }}>{user?.email}</p>
        </div>

        <hr style={{ border: '0', borderTop: '1px solid var(--panel-border)', margin: '10px 0' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            History
          </h4>
          
          {historyLoading ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Loading history...</p>
          ) : reports.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
              No analyses run yet.
            </p>
          ) : (
            <div className="history-list">
              {reports.map((report) => (
                <button
                  key={report._id}
                  className={`history-item ${selectedReport?._id === report._id ? 'active' : ''}`}
                  onClick={() => handleSelectReport(report._id)}
                >
                  <h4>{report.jobDescription.split('\n')[0].substring(0, 40) || 'Job Analysis'}</h4>
                  <span>Match Score: {report.matchScore}%</span>
                  <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
          <button
            onClick={() => {
              setSelectedReport(null);
              setError('');
            }}
            className="btn-secondary"
            style={{ marginBottom: '10px', fontSize: '0.9rem', padding: '10px' }}
          >
            New Analysis
          </button>
          <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: '0.9rem', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* 2. Main Work Panel: Form, Loading State, or Report Viewer */}
      <div className="main-panel">
        {error && <div className="toast toast-error">{error}</div>}

        {loading ? (
          /* A. Loading Scanner State */
          <div className="scanner-box">
            <div className="scanning-animation"></div>
            <h3>AI Analyzing Resume</h3>
            <p>Gemini is matching your profile and crafting custom interview questions. Please wait...</p>
          </div>


        ) : selectedReport ? (
          /* B. Report Visualizer State */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            {/* Header / Radial score */}
            <div className="score-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div className="score-radial">
                  <svg>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                    <circle className="circle-bg" cx="50" cy="50" r="38" />
                    <circle
                      className="circle-progress"
                      cx="50"
                      cy="50"
                      r="38"
                      strokeDasharray="238.76"
                      strokeDashoffset={calculateDashoffset(selectedReport.matchScore)}
                    />
                  </svg>
                  <div className="score-value">{selectedReport.matchScore}%</div>
                </div>
                <div className="score-info">
                  <h3>Match Report</h3>
                  <p>This percentage shows the alignment score between your uploaded resume profile and the job requirements description.</p>
                </div>
              </div>
              
              {/* PDF Download Button */}
              <div style={{ minWidth: '220px' }}>
                <button
                  onClick={() => downloadOptimizedResume(selectedReport._id, `${user?.name || 'Candidate'}_Optimized_Resume.pdf`)}
                  disabled={pdfLoading}
                  className="btn-primary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 20px',
                    fontSize: '0.95rem',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                  }}
                >
                  {pdfLoading ? (
                    <>
                      <div className="spinner"></div>
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ display: 'inline' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>Tailor & Download PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Inputs summary */}
            <div className="info-panel" style={{ background: 'rgba(15, 23, 42, 0.2)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Target Job Description:</strong>
                <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{selectedReport.jobDescription}</p>
              </div>
              {selectedReport.selfDescription && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Self Description / Cover Summary:</strong>
                  <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{selectedReport.selfDescription}</p>
                </div>
              )}
            </div>

            {/* Technical Questions */}
            {selectedReport.technicalQuestions && selectedReport.technicalQuestions.length > 0 && (
              <div>
                <h3 className="section-title">Technical Questions</h3>
                <div className="questions-list">
                  {selectedReport.technicalQuestions.map((q, idx) => {
                    const uniqueKey = `tech-${idx}`;
                    const isExpanded = expandedQuestions[uniqueKey];
                    return (
                      <div key={uniqueKey} className={`question-card ${isExpanded ? 'expanded' : ''}`}>
                        <div className={`question-header ${isExpanded ? 'expanded' : ''}`} onClick={() => toggleQuestion(uniqueKey)}>
                          <span className="question-title">{q.question}</span>
                          <span className="toggle-icon">▼</span>
                        </div>
                        {isExpanded && (
                          <div className="question-body">
                            {q.intention && (
                              <div className="intention-box">
                                <svg fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                <span><strong>Intention:</strong> {q.intention}</span>
                              </div>
                            )}
                            {q.answer && (
                              <div className="answer-box">
                                <h5>Suggested Approach</h5>
                                <p>{q.answer}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Behavioral Questions */}
            {selectedReport.behavioralQuestions && selectedReport.behavioralQuestions.length > 0 && (
              <div>
                <h3 className="section-title">Behavioral Questions</h3>
                <div className="questions-list">
                  {selectedReport.behavioralQuestions.map((q, idx) => {
                    const uniqueKey = `behavioral-${idx}`;
                    const isExpanded = expandedQuestions[uniqueKey];
                    return (
                      <div key={uniqueKey} className={`question-card ${isExpanded ? 'expanded' : ''}`}>
                        <div className={`question-header ${isExpanded ? 'expanded' : ''}`} onClick={() => toggleQuestion(uniqueKey)}>
                          <span className="question-title">{q.question}</span>
                          <span className="toggle-icon">▼</span>
                        </div>
                        {isExpanded && (
                          <div className="question-body">
                            {q.intention && (
                              <div className="intention-box">
                                <svg fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                <span><strong>Intention:</strong> {q.intention}</span>
                              </div>
                            )}
                            {q.answer && (
                              <div className="answer-box">
                                <h5>Suggested Approach</h5>
                                <p>{q.answer}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Skill Gaps */}
            {selectedReport.skillGaps && selectedReport.skillGaps.length > 0 && (
              <div>
                <h3 className="section-title">Skill Gaps & Weaknesses</h3>
                <div className="skills-grid">
                  {selectedReport.skillGaps.map((gap, idx) => (
                    <div key={idx} className="skill-card">
                      <span>{gap.skill}</span>
                      <span className={`severity-badge ${gap.severity.toLowerCase()}`}>
                        {gap.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preparation Plan */}
            {selectedReport.preparationPlan && selectedReport.preparationPlan.length > 0 && (
              <div>
                <h3 className="section-title">Day-Wise Roadmap Plan</h3>
                <div className="timeline">
                  {selectedReport.preparationPlan.map((plan, idx) => (
                    <div key={idx} className="timeline-item">
                      <div className="timeline-header">
                        <span className="timeline-day">Day {plan.day}</span>
                        <span className="timeline-focus">{plan.focus}</span>
                      </div>
                      {plan.tasks && plan.tasks.length > 0 && (
                        <div className="timeline-body">
                          <ul>
                            {plan.tasks.map((task, tIdx) => (
                              <li key={tIdx}>{task}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* C. Analysis Form State */
          <div>
            <div className="card-header" style={{ textAlign: 'left', marginBottom: '24px' }}>
              <h2>AI Resume Analyser</h2>
              <p className="subtitle">Submit details to extract insights, skill gaps, and interview prep roadmaps.</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" style={{ gap: '24px' }}>
              {/* PDF Resume Upload Drag and Drop */}
              <div className="form-group">
                <label>Resume File (PDF)</label>
                <div
                  className={`upload-area ${dragActive ? 'drag-active' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  {resumeFile ? (
                    <span className="file-name-label">{resumeFile.name}</span>
                  ) : (
                    <>
                      <p><strong>Drag & drop your resume</strong> or click to browse</p>
                      <p style={{ fontSize: '0.8rem', opacity: '0.7' }}>Supports PDF format up to 5MB</p>
                    </>
                  )}
                </div>
              </div>

              {/* Cover/Self Description */}
              <div className="form-group">
                <label htmlFor="self-description">Self Description / Cover Summary</label>
                <textarea
                  id="self-description"
                  rows="4"
                  placeholder="Tell us about yourself, your core values, and what interests you about this role..."
                  value={selfDescription}
                  onChange={(e) => setSelfDescription(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--panel-border)',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    color: 'var(--text-primary)',
                    transition: 'var(--transition-fast)',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              {/* Target Job Description */}
              <div className="form-group">
                <label htmlFor="job-description">Target Job Description (Required)</label>
                <textarea
                  id="job-description"
                  rows="6"
                  required
                  placeholder="Paste the details of the job requirements, languages, key duties, and responsibilities..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--panel-border)',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    color: 'var(--text-primary)',
                    transition: 'var(--transition-fast)',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                Start Analysis
              </button>
            </form>
          </div>

        )}
      </div>
    </div>
  );
};

export default Home;
