import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Add JWT token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  signup: (userData) => api.post('/signup', userData),
};

export const hotelAPI = {
  getAll: () => api.get('/hotels'),
  getById: (id) => api.get(`/hotels/${id}`),
};

export const bookingAPI = {
  getUserBookings: () => api.get('/bookings/my'),
  checkUserBooking: (hotelId) => api.get(`/bookings/check/${hotelId}`),
  cancelBooking: (bookingId) => api.patch(`/bookings/cancel/${bookingId}`),
  createBooking: (bookingData) => api.post('/bookings', bookingData),
};

export const statsAPI = {
  getAdminStats: () => api.get('/bookings/stats'),
};