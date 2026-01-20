import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const questionsAPI = {
  getAll: () => api.get('/questions'),
  getOne: (id) => api.get(`/questions/${id}`),
  create: (data) => api.post('/questions', data),
  delete: (id) => api.delete(`/questions/${id}`),
  deleteAll: () => api.delete('/questions'),
  addAnswer: (id, data) => api.post(`/questions/${id}/answers`, data),
};

export const chatroomsAPI = {
  getAll: () => api.get('/chatrooms'),
  create: (data) => api.post('/chatrooms', data),
  getOne: (id) => api.get(`/chatrooms/${id}`),
  sendMessage: (id, message) => api.post(`/chatrooms/${id}`, { message }),
  updateAllowedUsers: (id, allowedUsers) => api.put(`/chatrooms/${id}`, { allowedUsers }),
  delete: (id) => api.delete(`/chatrooms/${id}`),
};

export const usersAPI = {
  getAll: () => api.get('/users'),
  getList: () => api.get('/users/list'),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  warn: (id, reason) => api.post(`/users/${id}/warn`, { reason }),
  ban: (id, reason) => api.post(`/users/${id}/ban`, { reason }),
  unban: (id) => api.post(`/users/${id}/unban`),
  ipBan: (id, reason, ip) => api.post(`/users/${id}/ipban`, { reason, ip }),
};

export const bfasAPI = {
  verify: (password) => api.post('/bfas/verify', { password }),
};

