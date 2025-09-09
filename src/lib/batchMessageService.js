import api from './api';

const batchMessageService = {
  // Get all batch messages for a specific batch
  async getBatchMessages(batchId) {
    const response = await api.get(`/batch-messages/batch/${batchId}`);
    return response.data;
  },

  // Send a new batch message
  async sendBatchMessage(data) {
    const response = await api.post('/batch-messages', data);
    return response.data;
  },

  // Get all batches (for admin dropdown)
  async getAllBatches() {
    const response = await api.get('/batches');
    return response.data;
  },

  // Get students in a specific batch
  async getStudentsByBatch(batchId) {
    const response = await api.get(`/students/batch/${batchId}`);
    return response.data;
  }
};

export default batchMessageService;
