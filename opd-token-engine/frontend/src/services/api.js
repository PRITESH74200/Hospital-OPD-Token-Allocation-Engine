/**
 * API Service
 * Handles all HTTP requests to backend
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  getCurrentUser: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Doctor APIs
export const doctorAPI = {
  addDoctor: (data) => api.post('/doctors', data),
  getAllDoctors: () => api.get('/doctors'),
  getDoctorById: (id) => api.get(`/doctors/${id}`),
  updateDoctor: (id, data) => api.put(`/doctors/${id}`, data),
  deleteDoctor: (id) => api.delete(`/doctors/${id}`),
};

// Slot APIs
export const slotAPI = {
  createSlot: (data) => api.post('/slots', data),
  getAllSlots: (params) => api.get('/slots', { params }),
  getSlotById: (id) => api.get(`/slots/${id}`),
  getSlotOccupancy: (id) => api.get(`/slots/${id}/occupancy`),
  updateSlot: (id, data) => api.put(`/slots/${id}`, data),
  deleteSlot: (id) => api.delete(`/slots/${id}`),
};

// Token APIs
export const tokenAPI = {
  createToken: (data) => api.post('/tokens', data),
  allocateToken: (data) => api.post('/tokens/allocate', data),
  getTokenById: (id) => api.get(`/tokens/${id}`),
  getPatientTokens: (patientId) => api.get(`/tokens/patient/${patientId}`),
  cancelToken: (id, data) => api.post(`/tokens/${id}/cancel`, data),
  markNoShow: (id) => api.post(`/tokens/${id}/no-show`),
  insertEmergency: (data) => api.post('/tokens/emergency/insert', data),
  getSlotQueue: (slotId) => api.get(`/tokens/slot/${slotId}/queue`),
  getTokenByNumber: (tokenNumber) => api.get(`/tokens/search/${tokenNumber}`),
  handleDoctorDelay: (data) => api.post('/tokens/doctor/delay', data),
  getDoctorLoad: (doctorId, params) => api.get(`/tokens/doctor/${doctorId}/load`, { params }),
};

// Patient APIs
export const patientAPI = {
  createPatient: (data) => api.post('/patients', data),
  getAllPatients: () => api.get('/patients'),
  getPatientById: (id) => api.get(`/patients/${id}`),
  updatePatient: (id, data) => api.put(`/patients/${id}`, data),
};

// Dashboard APIs
export const dashboardAPI = {
  getSummary: (params) => api.get('/dashboard/summary', { params }),
  getSlots: (params) => api.get('/dashboard/slots', { params }),
  getQueueStatus: (slotId) => api.get(`/dashboard/queue/${slotId}`),
  getDoctorLoad: (doctorId, params) => api.get(`/dashboard/doctor-load/${doctorId}`, { params }),
  getStatistics: () => api.get('/dashboard/statistics'),
};

export default api;
