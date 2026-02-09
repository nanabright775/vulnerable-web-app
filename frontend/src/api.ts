import axios from 'axios';

// VULN: Hardcoded API URL
const API_URL = `http://${window.location.hostname}:4000/api`;

const api = axios.create({
  baseURL: API_URL,
});

// VULN: Token sent with every request from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // VULN: Token in localStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// VULN: Logs all responses including sensitive data
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data);
    return Promise.reject(error);
  }
);

export default api;
