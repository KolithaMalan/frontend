import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// A production build without VITE_API_URL silently talks to localhost and every
// request fails. That is what broke the main Vercel deployment, so make it loud.
if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error('[RideManager] VITE_API_URL is not set for this build; API calls will go to localhost and fail. Set it in Vercel > Settings > Environment Variables (Production) and redeploy.');
}

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor. Screens show their own specific error messages; this
// only handles cases they can't: an expired session and an unreachable server.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const onAuthPage = ['/login', '/register', '/forgot-password'].includes(window.location.pathname)
        || window.location.pathname.startsWith('/reset-password');
      if (!onAuthPage) {
        toast.error('Your session has expired. Please sign in again.', { id: 'session-expired' });
        window.location.href = '/login';
      }
    } else if (!error.response) {
      toast.error('Can’t reach the server. Check your connection and try again.', { id: 'network-error' });
    } else if (status >= 500) {
      // Keep the user-facing text generic; details are in the server logs
      error.response.data = { ...(error.response.data || {}), message: 'Something went wrong on our side. Please try again in a moment.' };
    }

    return Promise.reject(error);
  }
);

// ============ AUTH API ============
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

// ============ RIDES API ============
export const ridesAPI = {
  // General
  create: (data) => api.post('/rides', data),
  getAll: (params) => api.get('/rides', { params }),
  getOne: (id) => api.get(`/rides/${id}`),
  getMyStats: () => api.get('/rides/my-stats'),
  cancel: (id) => api.put(`/rides/${id}/cancel`),
  delete: (id) => api.delete(`/rides/${id}`),
  
  // PM Actions
  getAwaitingPM: () => api.get('/rides/awaiting-pm'),
  pmApprove: (id) => api.put(`/rides/${id}/pm-approve`),
  pmReject: (id, reason) => api.put(`/rides/${id}/pm-reject`, { reason }),
  
  // Admin Actions
  getAwaitingAdmin: () => api.get('/rides/awaiting-admin'),
  getReadyForAssignment: () => api.get('/rides/ready-for-assignment'),
  adminApprove: (id, note = '') => api.put(`/rides/${id}/admin-approve`, { note }), // ✅ UPDATED: Accept note parameter
  adminReject: (id, reason) => api.put(`/rides/${id}/admin-reject`, { reason }),
  assign: (id, data) => api.put(`/rides/${id}/assign`, data),
  reassign: (id, data) => api.put(`/rides/${id}/reassign`, data),
  // Vehicles + drivers flagged available/busy for a slot.
  // Pass { rideId } to use that ride's own start/end, or { start, end } as ISO strings.
  getAvailability: (params) => api.get('/rides/availability', { params }),
  getAvailableDrivers: (params) => api.get('/rides/available-drivers', { params }),
  getAvailableVehicles: (params) => api.get('/rides/available-vehicles', { params }),

  // Admin / PM marks the ride done. Its distance is added to the vehicle's mileage.
  complete: (id) => api.put(`/rides/${id}/complete`),
};

// ============ DRIVERS API (resource, not user accounts) ============
export const driversAPI = {
  getAll: (params) => api.get('/drivers', { params }),
  getOne: (id) => api.get(`/drivers/${id}`),
  create: (data) => api.post('/drivers', data),
  update: (id, data) => api.put(`/drivers/${id}`, data),
  delete: (id) => api.delete(`/drivers/${id}`),
  getStats: (id) => api.get(`/drivers/${id}/stats`),
};

// ============ USERS API ============
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getCounts: () => api.get('/users/counts'),
  resetPassword: (id, newPassword) => api.put(`/users/${id}/reset-password`, { newPassword }),
};

// ============ VEHICLES API ============
export const vehiclesAPI = {
  getAll: (params) => api.get('/vehicles', { params }),
  getOne: (id) => api.get(`/vehicles/${id}`),
  create: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  delete: (id) => api.delete(`/vehicles/${id}`),
  getCounts: () => api.get('/vehicles/counts'),
  getAvailable: () => api.get('/vehicles/available'),
  getStats: (id) => api.get(`/vehicles/${id}/stats`),
  getMileageSummary: () => api.get('/vehicles/mileage-summary'),
  resetMonthlyMileage: () => api.post('/vehicles/reset-monthly-mileage'),
  setMaintenance: (id) => api.put(`/vehicles/${id}/maintenance`),
};


// ============ TRACKING API ============
export const trackingAPI = {
  // Get all vehicles with tracking data
  getAllVehicles: (params) => api.get('/tracking/vehicles', { params }),
  
  // Get single vehicle tracking
  getVehicle: (id) => api.get(`/tracking/vehicles/${id}`),
  
  // Get active rides with tracking
  getActiveRides: () => api.get('/tracking/active-rides'),
  
  // Get tracking statistics
  getStats: () => api.get('/tracking/stats'),
  
  // Get ETA for a ride
  getRideETA: (id) => api.get(`/tracking/rides/${id}/eta`),
  
  // Get raw data (debug)
  getRawData: () => api.get('/tracking/raw'),
};




// ============ REPORTS API ============
export const reportsAPI = {
  getDashboardStats: () => api.get('/reports/dashboard-stats'),
  getMonthlyRides: (params) => api.get('/reports/monthly-rides', { params }),
  getDriverPerformance: (params) => api.get('/reports/driver-performance', { params }),
  getVehicleUsage: (params) => api.get('/reports/vehicle-usage', { params }),
  getRideHistory: (params) => api.get('/reports/ride-history', { params }),
  exportReport: (type, params) => api.get(`/reports/export/${type}`, { params }),
  getMyHistory: (params) => api.get('/reports/my-history', { params }),
};

// ============ NOTIFICATIONS API ============
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;
