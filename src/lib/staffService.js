import api from './api';

const staffService = {
  updateProfile: async (data) => {
    const response = await api.put('/staff/profile', data);
    return response.data;
  }
};

export default staffService;