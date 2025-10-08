// src/services/assessmentsService.js
import api from './api';

// Named exports
export const startAssessment = async (type) => {
  const res = await api.get('/assessments/start', { params: { type } });
  return res.data; // { form, sections, questionsBySection }
};

export const submitAssessment = async ({ formId, type, studentId, batchId, responses }) => {
  const res = await api.post('/assessments/submit', { formId, type, studentId, batchId, responses });
  return res.data; // { attemptId, summary, comparison? }
};

export const getStudentReport = async (studentId) => {
  const res = await api.get(`/assessments/reports/student/${studentId}`);
  return res.data;
};

export const getBatchReport = async (batchId) => {
  const res = await api.get(`/assessments/reports/batch/${batchId}`);
  return res.data;
};

export const getBatchPreOverview = async (batchId, page = 1, pageSize = 25) => {
  const res = await api.get(`/assessments/admin/dashboard/batch/${batchId}/pre-overview`, {
    params: { page, pageSize }
  });
  return res.data;
};

export const downloadBatchPDF = async (batchId) => {
  const res = await api.get(`/assessments/reports/batch/${batchId}/pdf`, {
    responseType: 'blob',
  });
  return res.data;
};

export const downloadBatchExcel = async (batchId) => {
  const res = await api.get(`/assessments/reports/batch/${batchId}/xlsx`, {
    responseType: 'blob',
  });
  return res.data;
};

export const downloadStudentPDF = async (studentId) => {
  const res = await api.get(`/assessments/reports/student/${studentId}/pdf`, {
    responseType: 'blob',
  });
  return res.data;
};

export const downloadStudentExcel = async (studentId) => {
  const res = await api.get(`/assessments/reports/student/${studentId}/xlsx`, {
    responseType: 'blob',
  });
  return res.data;
};

export const enablePostAssessment = async (studentIds, enable = true) => {
  const res = await api.post('/assessments/admin/enable-post', {
    studentIds,
    enable,
  });
  return res.data;
};

// NEW: Get same-type comparison (first vs latest attempt)
export const getSameTypeComparison = async (studentId, type) => {
  const res = await api.get(`/assessments/reports/student/${studentId}/compare-same`, {
    params: { type }
  });
  return res.data;
  // Returns: { type, attemptsCount, labels: { a, b }, overall: { a, b, improvement, aInterpretation, bInterpretation }, sections: [...] }
};

// NEW: Download same-type comparison PDF with charts
export const downloadSameTypeComparisonPDF = async (studentId, type) => {
  const res = await api.get(`/assessments/reports/student/${studentId}/compare-same/pdf`, {
    params: { type },
    responseType: 'blob',
  });
  return res.data;
};

// Default export (optional)
const assessmentsService = {
  start: startAssessment,
  submit: submitAssessment,
  getStudentReport,
  getBatchReport,
  getBatchPreOverview,
  downloadBatchPDF,
  downloadBatchExcel,
  downloadStudentPDF,
  downloadStudentExcel,
  enablePostAssessment,
  getSameTypeComparison,
  downloadSameTypeComparisonPDF,
};

export default assessmentsService;