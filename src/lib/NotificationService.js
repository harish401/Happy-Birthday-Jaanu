import api from './api';

const notificationService = {
  /**
   * Get all admin notifications with pagination
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {string} status - Filter by status
   * @returns {Promise<Object>} Notifications data
   */
  getAdminNotifications: async (page = 1, limit = 10, status = '') => {
    const params = { page, limit };
    if (status) params.status = status;
    const response = await api.get('/admin/notifications', { params });
    return response.data;
  },

  /**
   * Create a new notification
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Created notification
   */
  createNotification: async (notificationData) => {
    const response = await api.post('/admin/notifications', notificationData);
    return response.data;
  },

  /**
   * Send direct message to students
   * @param {Object} messageData - Message data with target students
   * @returns {Promise<Object>} Result of the operation
   */
  sendDirectMessage: async (messageData) => {
    const response = await api.post('/admin/notifications/send-direct-message', messageData);
    return response.data;
  },

  /**
   * Send a scheduled notification immediately
   * @param {string} id - Notification ID
   * @returns {Promise<Object>} Result of the operation
   */
  sendNotification: async (id) => {
    const response = await api.post(`/admin/notifications/${id}/send`);
    return response.data;
  },

  /**
   * Resend a notification that may have failed
   * @param {string} id - Notification ID
   * @returns {Promise<Object>} Result of the operation
   */
  resendNotification: async (id) => {
    const response = await api.post(`/admin/notifications/${id}/resend`);
    return response.data;
  },

  /**
   * Get notification resources (templates, images)
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {string} type - Resource type (TEMPLATE, IMAGE, SETTING)
   * @returns {Promise<Object>} Resources data
   */
  getNotificationResources: async (page = 1, limit = 10, type = '') => {
    const params = { page, limit };
    if (type) params.type = type;
    const response = await api.get('/admin/notifications/resources', { params });
    return response.data;
  },

  /**
   * Create a notification resource
   * @param {Object} resourceData - Resource data
   * @returns {Promise<Object>} Created resource
   */
  createResource: async (resourceData) => {
    const response = await api.post('/admin/notifications/resources', resourceData);
    return response.data;
  },

  /**
   * Update a notification resource
   * @param {string} id - Resource ID
   * @param {Object} resourceData - Updated resource data
   * @returns {Promise<Object>} Updated resource
   */
  updateResource: async (id, resourceData) => {
    const response = await api.put(`/admin/notifications/resources/${id}`, resourceData);
    return response.data;
  },

  /**
   * Delete a notification resource
   * @param {string} id - Resource ID
   * @returns {Promise<Object>} Result of the operation
   */
  deleteResource: async (id) => {
    const response = await api.delete(`/admin/notifications/resources/${id}`);
    return response.data;
  },

  /**
   * Get a template by name
   * @param {string} name - Template name
   * @returns {Promise<Object>} Template data
   */
  getTemplateByName: async (name) => {
    const response = await api.get(`/admin/notifications/templates/${name}`);
    return response.data;
  }
};

export default notificationService;
