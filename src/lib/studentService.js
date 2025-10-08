// services/studentService.js
import api from './api';

const studentService = {
  updateProfile: async (userId, data) => {
    const res = await api.put(`/students/${userId}`, data);
    return res.data;
  },
  addPayment: async (userId, data) => {
    const res = await api.put(`/students/user/${userId}/payment`, data);
    return res.data;
  },
  recordPayment: async (userId, amount) => {
    const payload = { amount: Number(amount) };
    const res = await api.post(`/students/${userId}/payments`, payload);
    return res.data;
  },

  getByBatch: async (batchId) => {
    const res = await api.get(`/students/batch/${batchId}`);
    return res.data;
  },

  getBatchPaymentsByBatchId: async (batchId) => {
    const res = await api.get(`/students/batch/${batchId}/payments`);
    return res.data;
  },

  // Canonical hard delete endpoint - keep only this one
  deleteStudent: async (studentId) => {
    const res = await api.delete(`/students/${studentId}`);
    return res.data; // { message, deleted: { students, users } }
  },

  getBatchPayments: async (params) => {
    const res = await api.get('/students/payments', { params });
    return res.data;
  },

  getStudentByUserId: async (userId) => {
    const res = await api.get(`/students/user/${userId}`);
    return res.data;
  },

  getAll: async () => {
    const res = await api.get('/students');
    return res.data;
  },

  getRecycledStudents: async () => {
    const res = await api.get('/students/recycle');
    return res.data;
  },

  moveToRecycleBin: async (studentId, reason = 'Expired') => {
    const res = await api.post(`/students/${studentId}/recycle`, { reason });
    return res.data;
  },

  restoreFromRecycleBin: async (recycledStudentId) => {
    const res = await api.post(`/students/recycle/${recycledStudentId}/restore`);
    return res.data;
  },

  permanentDeleteFromRecycleBin: async (recycledStudentId) => {
    const res = await api.delete(`/students/recycle/${recycledStudentId}`);
    return res.data;
  },
};

export default studentService;