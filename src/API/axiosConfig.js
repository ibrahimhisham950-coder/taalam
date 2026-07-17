import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://send-evolution-matchbox.ngrok-free.dev';

const defaultHeaders = {
  'Content-Type': 'application/json',
  'ngrok-skip-browser-warning': '69420',
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: defaultHeaders,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  const headers = config.headers || {};

  headers['ngrok-skip-browser-warning'] = '69420';

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  config.headers = headers;
  return config;
});

export const authLogin = (payload) => {
  const body = new URLSearchParams();
  body.append('username', payload?.username || payload?.email || '');
  body.append('password', payload?.password || '');
  body.append('grant_type', 'password');

  return api.post('/api/v1/auth/login', body, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'ngrok-skip-browser-warning': '69420',
    },
  });
};

export const registerStudent = (payload) => api.post('/api/v1/student/register', payload, { headers: defaultHeaders });
export const registerTeacher = (payload) => api.post('/api/v1/auth/register', payload, { headers: defaultHeaders });
export const getCurrentUserProfile = () => api.get('/api/v1/auth/me');
export const createStudentAdmin = (payload) => api.post('/api/v1/students/', payload, { headers: defaultHeaders });
export const healthCheck = () => api.get('/health');

export default api;