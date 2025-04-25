import api from './api';

const studentService = {
  updateProfile: async (userId, data) => {
    const response = await api.put(`/students/${userId}`, data);
    return response.data;
  },

  getByBatch: async (batchId) => {
    const response = await api.get(`/students/batch/${batchId}`);
    return response.data;
  },

  getBatchPayments: async (batchId) => {
    const response = await api.get(`/students/batch/${batchId}/payments`);
    return response.data;
  },
  
  getStudentByUserId: async (userId) => {
    const response = await api.get(`/students/user/${userId}`);
    return response.data;
  },
};

export default studentService;