import api from './api';

const batchService = {
  getAll: async () => {
    const response = await api.get('/batches');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/batches/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/batches', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/batches/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/batches/${id}`);
    return response.data;
  }
};

export default batchService;