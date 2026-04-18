import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => Promise.reject(error)
);

// Auth APIs
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, otp }),
    login: (email, password) => api.post('/auth/login', { email, password }),
    getProfile: () => api.get('/auth/profile')
};

// Booking APIs
export const bookingAPI = {
    createBooking: (data) => api.post('/bookings/create', data),
    getMyBookings: () => api.get('/bookings/my-bookings'),
    getBookingDetails: (bookingId) => api.get(`/bookings/${bookingId}`),
    confirmWakeup: (bookingId, data) => api.post(`/bookings/${bookingId}/confirm-wakeup`, data),
    cancelBooking: (bookingId) => api.post(`/bookings/${bookingId}/cancel`),
    getWakeupTask: (bookingId) => api.get(`/bookings/${bookingId}/wakeup-task`),
    verifyWakeupTask: (bookingId, answer) => api.post(`/bookings/${bookingId}/wakeup-task/verify`, { answer }),
    submitRatingFeedback: (bookingId, rating, feedback) => api.post(`/bookings/${bookingId}/rating-feedback`, { rating, feedback }),
    getRatingFeedback: (bookingId) => api.get(`/bookings/${bookingId}/rating-feedback`)
};

// Payment APIs
export const paymentAPI = {
    getPricingPlans: () => api.get('/payments/plans'),
    createOrder: (data) => api.post('/payments/create-order', data),
    verifyPayment: (data) => api.post('/payments/verify', data),
    getSubscriptions: () => api.get('/payments/subscriptions')
};

// Admin APIs
export const adminAPI = {
    adminLogin: (email, password) => api.post('/admin/login', { email, password }),
    getTodayCalls: () => api.get('/admin/today-calls'),
    getPendingBookings: () => api.get('/admin/pending-bookings'),
    approveBooking: (bookingId) => api.post(`/admin/approve-booking/${bookingId}`),
    markCallCompleted: (bookingId, callDuration) => api.post(`/admin/call-completed/${bookingId}`, { callDuration }),
    markCallFailed: (bookingId) => api.post(`/admin/call-failed/${bookingId}`),
    getDashboardStats: () => api.get('/admin/dashboard-stats'),
    getCallLogs: () => api.get('/admin/call-logs'),
    getCorporatePlans: () => api.get('/admin/corporate-plans'),
    updateCorporatePlanStatus: (planId, status) => api.post(`/admin/corporate-plans/${planId}/status`, { status }),
    getDailyPlans: () => api.get('/admin/daily-plans'),
    completeDailyPlanCall: (planId) => api.post(`/admin/daily-plans/${planId}/complete-call`),
    getRevenueStats: () => api.get('/admin/revenue-stats')
};

export default api;
