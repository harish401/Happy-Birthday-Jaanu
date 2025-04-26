import api from './api';

const classroomService = {
  createClassroom: async (data) => {
    const response = await api.post('/classrooms', data);
    return response.data;
  },
  scheduleVideoClass: async (classroomId, videoId,  scheduleData) => {
    const response = await api.patch(`/classrooms/${classroomId}/videos/${videoId}`, scheduleData);
    return response.data;
  },
  getClassroomsByBatch: async (batchId) => {
    const response = await api.get(`/classrooms/batch/${batchId}`);
    return response.data;
  },
  getClassroomById: async (id) => {
    const response = await api.get(`/classrooms/${id}`);
    return response.data;
  },
  getVimeoVideos: async () => {
    const response = await api.get('/classrooms/vimeo/videos');
    return response.data;
  },
  addVideoToClassroom: async (classroomId, videoData) => {
    const response = await api.post(`/classrooms/${classroomId}/videos`, videoData);
    return response.data;
  },
  removeVideoFromClassroom: async (classroomId, videoId) => {
    const response = await api.delete(`/classrooms/${classroomId}/videos/${videoId}`);
    return response.data;
  },
  getDepartments: async () => {
    const response = await api.get('/departments');
    return response.data;
  },
  getBatches: async () => {
    const response = await api.get('/batches');
    return response.data;
  },
};

export default classroomService;