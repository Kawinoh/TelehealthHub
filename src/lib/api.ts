import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/updateprofile', data),
  updatePassword: (data: { currentPassword: string; newPassword: string }) => 
    api.put('/auth/updatepassword', data),
};

// Consultation API
export const consultationAPI = {
  getAll: () => api.get('/consultations'),
  getById: (id: string) => api.get(`/consultations/${id}`),
  create: (data: any) => api.post('/consultations', data),
  update: (id: string, data: any) => api.put(`/consultations/${id}`, data),
  cancel: (id: string) => api.delete(`/consultations/${id}`),
  getAvailableDoctors: () => api.get('/consultations/doctors/available'),
};

// Prescription API
export const prescriptionAPI = {
  getAll: () => api.get('/prescriptions'),
  getById: (id: string) => api.get(`/prescriptions/${id}`),
  getByNumber: (number: string) => api.get(`/prescriptions/number/${number}`),
  create: (data: any) => api.post('/prescriptions', data),
  dispense: (id: string, data: any) => api.put(`/prescriptions/${id}/dispense`, data),
};

// Order API
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getById: (id: string) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
  updateStatus: (id: string, data: any) => api.put(`/orders/${id}/status`, data),
  updatePayment: (id: string, data: any) => api.put(`/orders/${id}/payment`, data),
  getNearbyPharmacies: (lat: number, lng: number, maxDistance?: number) => 
    api.get('/orders/pharmacies/nearby', { params: { lat, lng, maxDistance } }),
  getPendingSettlements: () => api.get('/orders/settlements/pending'),
  processSettlements: (data: any) => api.put('/orders/settlements/process', data),
};

// User API
export const userAPI = {
  getAll: (params?: any) => api.get('/users', { params }),
  getById: (id: string) => api.get(`/users/${id}`),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
  search: (query: string, role?: string) => api.get('/users/search', { params: { query, role } }),
};

// Video Consultation API
export const videoConsultationAPI = {
  getAll: () => api.get('/video-consultations'),
  getById: (id: string) => api.get(`/video-consultations/${id}`),
  getToken: (id: string) => api.post(`/video-consultations/${id}/token`),
  start: (id: string) => api.post(`/video-consultations/${id}/start`),
  end: (id: string, data?: any) => api.post(`/video-consultations/${id}/end`, data),
  reportIssue: (id: string, issue: string) => api.post(`/video-consultations/${id}/report-issue`, { issue }),
};

// Payment API
export const paymentAPI = {
  getAll: (params?: any) => api.get('/payments', { params }),
  getById: (id: string) => api.get(`/payments/${id}`),
  checkStatus: (id: string) => api.get(`/payments/${id}/status`),
  initiateMpesa: (data: {
    phoneNumber: string;
    amount: number;
    orderId?: string;
    consultationId?: string;
    description?: string;
  }) => api.post('/payments/mpesa/initiate', data),
};

// Notification API
export const notificationAPI = {
  getAll: (params?: any) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
  deleteAllRead: () => api.delete('/notifications/read'),
};

export default api;
