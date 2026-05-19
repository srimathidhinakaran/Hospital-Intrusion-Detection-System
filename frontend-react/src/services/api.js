import axios from 'axios';

const API_BASE_URL = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:5000'
  : 'https://hospital-intrusion-detection-system.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout');
      return Promise.reject(new Error('Request timeout - Server may not be running'));
    }
    if (!error.response) {
      console.error('Network error:', error.message);
      return Promise.reject(new Error('Network error - Cannot connect to server'));
    }
    return Promise.reject(error);
  }
);

export default api;
