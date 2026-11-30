import axios from 'axios';
import toast from 'react-hot-toast';

export const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if present in localStorage
    const token = localStorage.getItem('khoj_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Check if network error or backend offline
    if (!error.response) {
      console.warn('[Khoj AI API] Backend offline or network error. Using resilient client cache / fallback.');
    } else {
      const message = error.response.data?.detail || error.response.data?.message || 'Server error occurred';
      if (error.response.status >= 500) {
        toast.error(`API Error: ${message}`);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
