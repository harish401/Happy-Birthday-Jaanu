import api from './api';

const classroomService = {
  createClassroom: async (data) => {
    const response = await api.post('/classrooms', data);
    return response.data;
  },
  // scheduleVideoClass: async (classroomId, videoId,  scheduleData) => {
  //   const response = await api.patch(`/classrooms/${classroomId}/videos/${videoId}`, scheduleData);
  //   return response.data;
  // },
  getClassroomsByBatch: async (batchId) => {
    const response = await api.get(`/classrooms/batch/${batchId}`);
    return response.data;
  },
  getAllClassrooms: async () => {
    const response = await api.get(`/classrooms`);
    return response.data;
  },
  getClassroomById: async (id) => {
    const response = await api.get(`/classrooms/${id}`);
    return response.data;
  },
  // lib/classroomService.js
// lib/classroomService.js
getVideosForStudent: async (studentId) => {
  const response = await api.get(`/classrooms/videos/for-student/${studentId}`);
  return response.data;
},
getClassroomsForStudent: async (studentId) => {
  const response = await api.get(`/classrooms/for-student/${studentId}`);
  return response.data;
},
  // getVimeoVideos: async () => {
  //   const response = await api.get('/classrooms/vimeo/videos');
  //   return response.data;
  // },
  getVimeoVideos: async (page = 1, perPage = 50) => {
    const response = await api.get(`/classrooms/vimeo/videos?page=${page}&perPage=${perPage}`);
    return response.data;
  },
  getAllVimeoVideos: async () => {
    const response = await api.get('/classrooms/vimeo/videos/all');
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
  getStudents: async () => {
    const response = await api.get('/students');
    return response.data;
  },
  // updateVideoSchedule: async (classroomId, videoId, data) => {
  //   const response = await api.patch(
  //     `/classrooms/${classroomId}/videos/${videoId}`,
  //     data
  //   );
  //   return response.data;
  // },
  getVideosForStudent: async (studentId, batchId) => {
    const response = await api.get(`/classrooms/videos/for-student/${studentId}`, {
      params: { batchId },
    });
    return response.data;
  },
  assignVideoToStudent: async (videoId, studentId, { startDate, endDate }) => {
    const response = await api.post(`classrooms/videos/${videoId}/assign`, {
      studentId,
      startDate,
      endDate,
    });
    return response.data;
  },
  // Add new methods
checkVideoAccess: async (studentId, classroomId, videoId) => {
  const response = await api.get(`/classrooms/${classroomId}/videos/${videoId}/access-check/${studentId}`);
  return response.data;
},

recordVideoAccess: async (studentId, classroomId, videoId) => {
  const response = await api.post(`/classrooms/${classroomId}/videos/${videoId}/access/${studentId}`);
  return response.data;
},

// updateVideoProgress: async (studentId, classroomId, videoId, watchedPercentage, watchedDuration, isComplete) => {
//   const response = await api.patch(`/classrooms/${classroomId}/videos/${videoId}/progress/${studentId}`, {
//     watchedPercentage,
//     watchedDuration,
//     isComplete,
//   });
//   return response.data;
// },

getVideoAccessStats: async (studentId, classroomId, videoId) => {
  const response = await api.get(`/classrooms/${classroomId}/videos/${videoId}/stats/${studentId}`);
  return response.data;
},
};

export default classroomService;