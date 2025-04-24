import api from './api';

const enquiryService = {
  create: async (data) => {
    const response = await api.post('/enquiries', data);
    return response.data;
  },
  getMyEnquiries: async () => {
    const response = await api.get('/enquiries/my');
    return response.data;
  },
  getAllEnquiries: async () => {
    const response = await api.get('/enquiries');
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/enquiries/${id}`, data);
    return response.data;
  },
};

export default enquiryService;