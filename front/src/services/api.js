import axios from 'axios';
import { store } from '../redux/store';

// Session 9: the API URL comes from VITE_API_URL (Render in production)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Session 8: runs before every request, reads the token from the Redux store
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
