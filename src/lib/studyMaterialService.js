import api from './api';

const studyMaterialsService = {
  // Admin endpoints
  uploadMaterial: async (formData) => {
    const response = await api.post('/admin/study-materials/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAllMaterials: async (params = {}) => {
    const { page = 1, limit = 10, category, topic, accessType } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(category && { category }),
      ...(topic && { topic }),
      ...(accessType && { accessType }),
    });
    
    const response = await api.get(`/admin/study-materials`);
    return response.data;
  },

  getMaterialById: async (id) => {
    const response = await api.get(`/admin/study-materials/${id}`);
    return response.data;
  },

  updateMaterial: async (id, data) => {
    const response = await api.put(`/admin/study-materials/${id}`, data);
    return response.data;
  },

  deleteMaterial: async (id) => {
    const response = await api.delete(`/admin/study-materials/${id}`);
    return response.data;
  },

  toggleMaterialStatus: async (id) => {
    const response = await api.post(`/admin/study-materials/${id}/toggle-status`);
    return response.data;
  },

  triggerStatusUpdate: async () => {
    const response = await api.post('/admin/study-materials/trigger-status-update');
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/admin/study-materials/categories');
    return response.data;
  },

  getTopicsByCategory: async (category) => {
    const response = await api.get(`/admin/study-materials/topics/${category}`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/admin/study-materials/stats');
    return response.data;
  },

  // Student endpoints
  getStudentMaterials: async (params = {}) => {
    const { page = 1, limit = 10, category, topic } = params;
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(category && { category }),
      ...(topic && { topic }),
    });
    
    const response = await api.get(`/student/study-materials?${queryParams}`);
    return response.data;
  },

  getStudentMaterialById: async (id) => {
    const response = await api.get(`/student/study-materials/${id}`);
    return response.data;
  },

  downloadMaterial: async (id) => {
    const response = await api.get(`/student/study-materials/${id}/download`, {
      responseType: 'blob',
    });
    return response;
  },

  previewMaterial: async (id) => {
    const response = await api.get(`/student/study-materials/${id}/preview`, {
      responseType: 'blob',
    });
    return response;
  },

  searchMaterials: async (params = {}) => {
    const { q, page = 1, limit = 10, category, topic } = params;
    const queryParams = new URLSearchParams({
      q,
      page: page.toString(),
      limit: limit.toString(),
      ...(category && { category }),
      ...(topic && { topic }),
    });
    
    const response = await api.get(`/student/study-materials/search/materials?${queryParams}`);
    return response.data;
  },

  getRecentMaterials: async () => {
    const response = await api.get('/student/study-materials/recent/materials');
    return response.data;
  },

  getPopularMaterials: async () => {
    const response = await api.get('/student/study-materials/popular/materials');
    return response.data;
  },

  getStudentCategories: async () => {
    const response = await api.get('/student/study-materials/categories');
    return response.data;
  },

  getStudentTopicsByCategory: async (category) => {
    const response = await api.get(`/student/study-materials/topics/${category}`);
    return response.data;
  },
};

export default studyMaterialsService;