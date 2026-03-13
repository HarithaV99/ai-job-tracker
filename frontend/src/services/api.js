import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => API.post('/api/auth/register', data),
  login:    (data) => API.post('/api/auth/login', data),
};

export const jobAPI = {
  getAll:       ()          => API.get('/api/applications'),
  getById:      (id)        => API.get(`/api/applications/${id}`),
  create:       (data)      => API.post('/api/applications', data),
  update:       (id, data)  => API.put(`/api/applications/${id}`, data),
  updateStatus: (id, status)=> API.put(`/api/applications/${id}/status?status=${status}`),
  delete:       (id)        => API.delete(`/api/applications/${id}`),
  dashboard:    ()          => API.get('/api/applications/dashboard'),
};

export const userAPI = {
  profile:       ()     => API.get('/api/user/profile'),
  updateResume:  (text) => API.put('/api/user/resume', { resumeText: text }),
  analyzeJob:    (data) => API.post('/api/user/analyze', data),
};

export default API;
