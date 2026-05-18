import axios from 'axios';

const api = axios.create({
  baseURL: 'https://hospital-intrusion-detection-system.onrender.com/',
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
