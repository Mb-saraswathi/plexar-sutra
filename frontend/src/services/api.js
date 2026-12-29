import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('plexar_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  signup: (payload) => api.post('/auth/signup', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data)
};

export const profilesAPI = {
  getAll: () => api.get('/profiles').then((r) => r.data),
  update: (id, payload) => api.patch(`/profiles/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/profiles/${id}`).then((r) => r.data)
};

export const worksAPI = {
  getAll: () => api.get('/works').then((r) => r.data),
  getById: (id) => api.get(`/works/${id}`).then((r) => r.data),
  getUploadUrl: (payload) => api.post('/works/upload-url', payload).then((r) => r.data),
  create: (payload) => api.post('/works', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/works/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/works/${id}`).then((r) => r.data)
};

export const tasksAPI = {
  getAll: () => api.get('/tasks').then((r) => r.data),
  create: (payload) => api.post('/tasks', payload).then((r) => r.data),
  updateStatus: (id, status) => api.patch(`/tasks/${id}`, { status }).then((r) => r.data)
};

export const announcementsAPI = {
  getLatest: () => api.get('/announcements').then((r) => r.data),
  create: (text) => api.post('/announcements', { text }).then((r) => r.data)
};

export default api;
