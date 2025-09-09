import api from './api';

const studentService = {
  updateProfile: async (userId, data) => {
    const response = await api.put(`/students/${userId}`, data);
    return response.data;
  },
  addPayment: async (userId, data) => {
    const response = await api.put(`/students/user/${userId}/payment`, data);
    return response.data;
  },
  recordPayment: async (userId, amount) => {
    const payload = { amount: Number(amount) };
    const response = await api.post(`/students/${userId}/payments`,payload);
    return response.data;
  },

  getByBatch: async (batchId) => {
    const response = await api.get(`/students/batch/${batchId}`);
    return response.data;
  },

  getBatchPaymentsByBatchId: async (batchId) => {
    const response = await api.get(`/students/batch/${batchId}/payments`);
    return response.data;
  },
  // Delete a student by ID
  deleteStudent: async (studentId) => {
    const response = await api.delete(`/students/${studentId}`);
    return response.data;
  },
  getBatchPayments: async (params)=> {

      const response = await api.get('/students/payments', { params });
      return response.data;
 
  },
  getStudentByUserId: async (userId) => {
    const response = await api.get(`/students/user/${userId}`);
    return response.data;
  },

  getAll: async (userId) => {
    const response = await api.get(`/students`);
    return response.data;
  },
  getRecycledStudents: async () => {
    const response = await api.get('/students/recycle');
    return response.data;
  },
  moveToRecycleBin: async (studentId, reason = 'Expired') => {
    const response = await api.post(`/students/${studentId}/recycle`, { reason });
    return response.data;
  },
  restoreFromRecycleBin: async (recycledStudentId) => {
    const response = await api.post(`/students/recycle/${recycledStudentId}/restore`);
    return response.data;
  },
  permanentDeleteFromRecycleBin: async (recycledStudentId) => {
    const response = await api.delete(`/students/recycle/${recycledStudentId}`);
    return response.data;
  },
DeleteStudent: async (recycledStudentId) => {
    const response = await api.delete(`/students/${recycledStudentId}`);
    return response.data;
  },
};

export default studentService;