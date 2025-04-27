import api from './api';

const dashboardService = {
  /**
   * Fetch admin dashboard data
   * @returns {Promise<Object>} Dashboard stats, departments, batches, and chart data
   */
  getAdminDashboard: async () => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },

  /**
   * Fetch student dashboard data
   * @returns {Promise<Object>} Student stats, payment status, recent videos, and enquiries
   */
  getStudentDashboard: async () => {
    const response = await api.get('/dashboard/student');
    return response.data;
  },
 getPendingCallRequests: async () =>{
    const response = await api.get('/video-call/pending');
    return response.data;
  },
};

export default dashboardService;