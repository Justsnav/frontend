import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const locationAPI = {
  // Get all risk zones seeded in the database
  getAllLocations: () => api.get('/all-locations'),
};

export default api;
