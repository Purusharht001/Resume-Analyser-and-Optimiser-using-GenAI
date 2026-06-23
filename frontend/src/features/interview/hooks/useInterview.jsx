import { useState, useEffect } from 'react';
import { generateReport, getReports, getReportById, downloadResumePdfByReportId, generateResumeDirect } from '../api/interview.api';



export const useInterview = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');


  // Fetch all reports in history
  const fetchReports = async () => {
    try {
      setHistoryLoading(true);
      const data = await getReports();
      setReports(data.reports || []);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Submit a new analysis report
  const runAnalysis = async (resumeFile, selfDescription, jobDescription) => {
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      formData.append('selfDescription', selfDescription);
      formData.append('jobDescription', jobDescription);

      const data = await generateReport(formData);
      await fetchReports();
      setSelectedReport(data.report);
      return { success: true, report: data.report };
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Failed to analyze resume. Please try again.';
      setError(errMsg);
      return { success: false, error: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Fetch details of a single report
  const loadReportDetails = async (id) => {
    setError('');
    try {
      const local = reports.find(r => r._id === id);
      if (local) {
        setSelectedReport(local);
      } else {
        setLoading(true);
        const data = await getReportById(id);
        setSelectedReport(data.report);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load report details.');
    } finally {
      setLoading(false);
    }
  };

  // Download optimized resume PDF by report ID
  const downloadOptimizedResume = async (reportId, filename = 'Optimized_Resume.pdf') => {
    setPdfLoading(true);
    setError('');
    try {
      const blob = await downloadResumePdfByReportId(reportId);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      console.error("PDF download failed:", err);
      setError("Failed to download optimized resume PDF. Please try again.");
      return { success: false };
    } finally {
      setPdfLoading(false);
    }
  };

  // Direct resume tailoring and PDF download
  const buildAndDownloadResume = async (resumeFile, selfDescription, jobDescription, filename = 'Tailored_Resume.pdf') => {
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }
      formData.append('selfDescription', selfDescription);
      formData.append('jobDescription', jobDescription);

      const blob = await generateResumeDirect(formData);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      console.error("Direct resume generation failed:", err);
      const errMsg = err.response?.data?.error || 'Failed to generate tailored resume PDF. Please try again.';
      setError(errMsg);
      return { success: false, error: errMsg };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return {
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
    downloadOptimizedResume,
    buildAndDownloadResume,
    refreshReports: fetchReports,
  };
};



export default useInterview;
