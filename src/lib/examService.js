// import api from './api';

// const examService = {
//   // Questions
//   async createQuestion(data) {
//     const response = await api.post('/questions', data);
//     return response.data;
//   },

//   async createBulkQuestions(data) {
//     const response = await api.post('/questions/bulk', data);
//     return response.data;
//   },

//   async getAllQuestions() {
//     const response = await api.get('/questions');
//     return response.data;
//   },

//   async getQuestion(id) {
//     const response = await api.get(`/questions/${id}`);
//     return response.data;
//   },

//   async updateQuestion(id, data) {
//     const response = await api.put(`/questions/${id}`, data);
//     return response.data;
//   },

//   async deleteQuestion(id) {
//     const response = await api.delete(`/questions/${id}`);
//     return response.data;
//   },

//   // Question Papers
//   async createQuestionPaper(data) {
//     const response = await api.post('/question-papers', data);
//     return response.data;
//   },

//   async getQuestionPaper(id) {
//     const response = await api.get(`/question-papers/${id}`);
//     return response.data;
//   },

//   async getQuestionPaperForExam(id) {
//     const response = await api.get(`/question-papers/${id}/exam`);
//     return response.data;
//   },

//   async addQuestionToPaper(paperId, questionId) {
//     const response = await api.post(`/question-papers/${paperId}/questions/${questionId}`);
//     return response.data;
//   },

//   async addMultipleQuestionsToPaper(paperId, data) {
//     const response = await api.post(`/question-papers/${paperId}/questions`, data);
//     return response.data;
//   },

//   async removeQuestionFromPaper(paperId, questionId) {
//     const response = await api.delete(`/question-papers/${paperId}/questions/${questionId}`);
//     return response.data;
//   },

//   async updateQuestionPaper(id, data) {
//     const response = await api.put(`/question-papers/${id}`, data);
//     return response.data;
//   },

//   async deleteQuestionPaper(id) {
//     const response = await api.delete(`/question-papers/${id}`);
//     return response.data;
//   },

//   async getQuestionPapersByDepartment(departmentId) {
//     const response = await api.get(`/question-papers/department/${departmentId}`);
//     return response.data;
//   },

//   async getQuestionPapersByBatch(batchId) {
//     const response = await api.get(`/question-papers/batch/${batchId}`);
//     return response.data;
//   },

//   // Exam Schedules
//   async scheduleExam(data) {
//     const response = await api.post('/exam-schedules', data);
//     return response.data;
//   },

//   async getExamSchedule(id) {
//     const response = await api.get(`/exam-schedules/${id}`);
//     return response.data;
//   },

//   async updateExamSchedule(id, data) {
//     const response = await api.put(`/exam-schedules/${id}`, data);
//     return response.data;
//   },

//   async cancelExamSchedule(id) {
//     const response = await api.put(`/exam-schedules/${id}/cancel`);
//     return response.data;
//   },

//   async deleteExamSchedule(id) {
//     const response = await api.delete(`/exam-schedules/${id}`);
//     return response.data;
//   },

//   async getExamSchedulesByBatch(batchId) {
//     const response = await api.get(`/exam-schedules/batch/${batchId}`);
//     return response.data;
//   },

//   async getExamSchedulesByDepartment(departmentId) {
//     const response = await api.get(`/exam-schedules/department/${departmentId}`);
//     return response.data;
//   },

//   async updateExamScheduleStatus() {
//     const response = await api.post('/exam-schedules/update-status');
//     return response.data;
//   },

//   // Exam Attempts
//   async startExam(examScheduleId, data) {
//     const response = await api.post(`/exam-attempts/${examScheduleId}/start`, data);
//     return response.data;
//   },

//   async getCurrentQuestion(attemptId) {
//     const response = await api.get(`/exam-attempts/${attemptId}/question`);
//     return response.data;
//   },

//   async submitAnswer(attemptId, data) {
//     const response = await api.post(`/exam-attempts/${attemptId}/answer`, data);
//     return response.data;
//   },

//   async finishExam(attemptId) {
//     const response = await api.post(`/exam-attempts/${attemptId}/finish`);
//     return response.data;
//   },

//   async getExamResults(attemptId) {
//     const response = await api.get(`/exam-attempts/${attemptId}/results`);
//     return response.data;
//   },

//   // Departments
//   async getDepartments() {
//     const response = await api.get('/departments');
//     return response.data;
//   },

//   // Batches
//   async getBatches() {
//     const response = await api.get('/batches');
//     return response.data;
//   },
// };

// export default examService;
import api from './api';

const examService = {
  // Questions
  async createQuestion(data) {
    // If an image File/Blob is present, send as multipart/form-data
    if (data && (data.image instanceof File || (typeof Blob !== 'undefined' && data.image instanceof Blob))) {
      const form = new FormData();

      // Required/basic fields
      if (data.text) form.append('text', data.text);
      if (data.questionType) form.append('questionType', data.questionType);

      // Options: backend accepts newline/comma/pipe separated. Use newline-separated string for consistency.
      if (Array.isArray(data.options)) {
        form.append('options', data.options.join('\n'));
      }

      if (data.correctAnswer) form.append('correctAnswer', data.correctAnswer);
      if (data.topic) form.append('topic', data.topic);
      if (data.explanation) form.append('explanation', data.explanation);
      if (data.difficulty) form.append('difficulty', data.difficulty);

      // Optional fields
      if (Array.isArray(data.tags) && data.tags.length) {
        form.append('tags', data.tags.join(','));
      }
      if (data.clinicalScenario) form.append('clinicalScenario', data.clinicalScenario);

      // Image file
      form.append('image', data.image);

      const response = await api.post('/questions', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    }

    // If no file but imageUrl is present, include as JSON
    const response = await api.post('/questions', data);
    return response.data;
  },

  async createBulkQuestions(data) {
    const response = await api.post('/questions/bulk', data);
    return response.data;
  },

  async getAllQuestions() {
    const response = await api.get('/questions');
    return response.data;
  },
  async markForReview(attemptId, data) {
    const response = await api.post(`/exam-attempts/${attemptId}/mark-review`, data);
    return response.data;
  },

  // Get all marked for review questions
  async getMarkedForReviewQuestions(attemptId) {
    const response = await api.get(`/exam-attempts/${attemptId}/marked-for-review`);
    return response.data;
  },

  async getQuestion(id) {
    const response = await api.get(`/questions/${id}`);
    return response.data;
  },

  async updateQuestion(id, data) {
    const response = await api.put(`/questions/${id}`, data);
    return response.data;
  },

  async deleteQuestion(id) {
    const response = await api.delete(`/questions/${id}`);
    return response.data;
  },

  // Question Papers
  async createQuestionPaper(data) {
    const response = await api.post('/question-papers', data);
    return response.data;
  },

  async getQuestionPaper(id) {
    const response = await api.get(`/question-papers/${id}`);
    return response.data;
  },

  async getQuestionPaperForExam(id) {
    const response = await api.get(`/question-papers/${id}/exam`);
    return response.data;
  },

  async addQuestionToPaper(paperId, questionId) {
    const response = await api.post(`/question-papers/${paperId}/questions/${questionId}`);
    return response.data;
  },

  async addMultipleQuestionsToPaper(paperId, data) {
    const response = await api.post(`/question-papers/${paperId}/questions`, data);
    return response.data;
  },

  async removeQuestionFromPaper(paperId, questionId) {
    const response = await api.delete(`/question-papers/${paperId}/questions/${questionId}`);
    return response.data;
  },

  async updateQuestionPaper(id, data) {
    const response = await api.put(`/question-papers/${id}`, data);
    return response.data;
  },

  async deleteQuestionPaper(id) {
    const response = await api.delete(`/question-papers/${id}`);
    return response.data;
  },

  async getQuestionPapersByDepartment(departmentId) {
    const response = await api.get(`/question-papers/department/${departmentId}`);
    return response.data;
  },

  async getQuestionPapersByBatch(batchId) {
    const response = await api.get(`/question-papers/batch/${batchId}`);
    return response.data;
  },

  // Exam Schedules
  async scheduleExam(data) {
    const response = await api.post('/exam-schedules', data);
    return response.data;
  },

  async getExamSchedule(id) {
    const response = await api.get(`/exam-schedules/${id}`);
    return response.data;
  },

  async updateExamSchedule(id, data) {
    const response = await api.put(`/exam-schedules/${id}`, data);
    return response.data;
  },

  async cancelExamSchedule(id) {
    const response = await api.put(`/exam-schedules/${id}/cancel`);
    return response.data;
  },

  async deleteExamSchedule(id) {
    const response = await api.delete(`/exam-schedules/${id}`);
    return response.data;
  },

  async getExamSchedulesByBatch(batchId) {
    const response = await api.get(`/exam-schedules/batch/${batchId}`);
    return response.data;
  },

  async getExamSchedulesByDepartment(departmentId) {
    const response = await api.get(`/exam-schedules/department/${departmentId}`);
    return response.data;
  },

  async updateExamScheduleStatus() {
    const response = await api.post('/exam-schedules/update-status');
    return response.data;
  },

  // Exam Attempts
  async startExam(examScheduleId, data) {
    const response = await api.post(`/exam-attempts/${examScheduleId}/start`, data);
    return response.data;
  },

  async getCurrentQuestion(attemptId) {
    const response = await api.get(`/exam-attempts/${attemptId}/question`);
    return response.data;
  },

  async getQuestionByIndex(attemptId, index) {
    const response = await api.get(`/exam-attempts/${attemptId}/question/${index}`);
    return response.data;
  },

  async submitAnswer(attemptId, data) {
    const response = await api.post(`/exam-attempts/${attemptId}/answer`, data);
    return response.data;
  },

  async finishExam(attemptId) {
    const response = await api.post(`/exam-attempts/${attemptId}/finish`);
    return response.data;
  },

  async getExamResults(attemptId) {
    const response = await api.get(`/exam-attempts/${attemptId}/results`);
    return response.data;
  },
async getAttemptsByStudent(studentId) {
    const response = await api.get(`/exam-attempts/student/${studentId}`);
    return response.data;
  },
  // Departments
  async getDepartments() {
    const response = await api.get('/departments');
    return response.data;
  },

  // Batches
  async getBatches() {
    const response = await api.get('/batches');
    return response.data;
  },
  // Add to examService object
async downloadQuestionPaperPDF(id) {
  // This will return the URL for the PDF download
  return api.get(`/question-papers/${id}/download`);
},
async getExamHistory(studentId) {
  const response = await api.get(`/exam-attempts/history/${studentId}`);
  return response.data;
},
async getExamSchedulesForBatch(batchId, studentId) {
  const response = await api.get(`/exam-schedules/batch/${batchId}?studentId=${studentId}`);
  return response.data;
},
// Add this function to examService.js
async getExamSchedulesForStudent(studentId) {
  const response = await api.get(`/exam-schedules/student/${studentId}`);
  return response.data;
},
async getQuestions(topic) {
  const params = topic ? { topic } : {};
  const response = await api.get('/questions', { params });
  return response.data;
},

async getUniqueTopics () {
  try {
    const response = await api.get('/questions/topics');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch topics:', error);
    return [];
  }
},
};

export default examService;