import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cinebook_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      localStorage.removeItem('cinebook_token');
      localStorage.removeItem('cinebook_user');
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.dispatchEvent(new CustomEvent('cinebook:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (data?.validationErrors && typeof data.validationErrors === 'object') {
    const first = Object.values(data.validationErrors)[0];
    if (first) return first;
  }
  return data?.message || error?.message || fallback;
}

export default api;
