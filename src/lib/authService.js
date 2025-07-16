import api from './api';

const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    localStorage.setItem('token', response.data.access_token);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  createStudent: async (studentData) => {
    const response = await api.post('/auth/admin/create-student', studentData);
    return response.data;
  },

  createStaff: async (staffData) => {
    const response = await api.post('/auth/admin/create-staff', staffData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.post('/auth/change-password', passwordData);
    return response.data;
  },

  getCurrentUser: () => {
    const userString = localStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  },
  
  // New methods for password reset flow
  requestPasswordReset: async (email) => {
    const response = await api.post('/auth/forgot-password/request', { email });
    return response.data;
  },
  
  verifyOtp: async (email, otp) => {
    const response = await api.post('/auth/forgot-password/verify-otp', { email, otp });
    return response.data;
  },
  
  resetPassword: async (email, token, newPassword) => {
    const response = await api.post('/auth/forgot-password/reset', { 
      email, 
      token, 
      newPassword 
    });
    return response.data;
  }
};

export default authService;