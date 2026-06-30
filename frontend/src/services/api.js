import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('travelmind_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';

    if (error.response?.status === 401) {
      localStorage.removeItem('travelmind_token');
      localStorage.removeItem('travelmind_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }

    // Show toast for all errors; on /login, 401 is shown as a form error instead
    if (error.response?.status !== 401 || window.location.pathname.includes('/login')) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  updateTravelDNA: (data) => api.put('/auth/travel-dna', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  googleAuth: (data) => api.post('/auth/google', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const tripAPI = {
  getUserTrips: (params) => api.get('/trips', { params }),
  getTripById: (id) => api.get(`/trips/${id}`),
  createTrip: (data) => api.post('/trips', data),
  updateTrip: (id, data) => api.put(`/trips/${id}`, data),
  deleteTrip: (id) => api.delete(`/trips/${id}`),
  updateItinerary: (id, data) => api.put(`/trips/${id}/itinerary`, data),
  addCollaborator: (id, data) => api.post(`/trips/${id}/collaborators`, data),
  getDashboardStats: () => api.get('/trips/dashboard'),
  searchTrips: (params) => api.get('/trips/search', { params }),
};

export const aiAPI = {
  generateItinerary: (data) => api.post('/ai/generate-itinerary', data),
  saveGeneratedTrip: (data) => api.post('/ai/save-trip', data),
  saveChatMessage: (data) => api.post('/ai/chat/save', data),
  getChatHistory: () => api.get('/ai/chat/history'),
  getChatById: (id) => api.get(`/ai/chat/${id}`),
  optimizeBudget: (tripId) => api.get(`/ai/optimize-budget/${tripId}`),
  getHiddenGems: (params) => api.get('/ai/hidden-gems', { params }),
  generatePackingList: (data) => api.post('/ai/packing-list', data),
};

export const budgetAPI = {
  getExpenses: (tripId, params) => api.get(`/budget/${tripId}/expenses`, { params }),
  addExpense: (tripId, data) => api.post(`/budget/${tripId}/expenses`, data),
  updateExpense: (tripId, id, data) => api.put(`/budget/${tripId}/expenses/${id}`, data),
  deleteExpense: (tripId, id) => api.delete(`/budget/${tripId}/expenses/${id}`),
  getAnalytics: (tripId) => api.get(`/budget/${tripId}/analytics`),
  getSplits: (tripId) => api.get(`/budget/${tripId}/splits`),
  scanReceipt: (formData) => api.post('/budget/scan-receipt', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const weatherAPI = {
  getForecast: (params) => api.get('/weather/forecast', { params }),
  getCurrent: (params) => api.get('/weather/current', { params }),
};

export const destinationAPI = {
  getDestinations: (params) => api.get('/destinations', { params }),
  getTrending: () => api.get('/destinations/trending'),
  getById: (id) => api.get(`/destinations/${id}`),
};

export const groupAPI = {
  getGroups: () => api.get('/groups'),
  getGroupById: (id) => api.get(`/groups/${id}`),
  createGroup: (data) => api.post('/groups', data),
  joinGroup: (code) => api.post(`/groups/join/${code}`),
  leaveGroup: (id) => api.delete(`/groups/${id}/leave`),
  refreshInvite: (id) => api.post(`/groups/${id}/refresh-invite`),
};

export const pdfAPI = {
  generatePDF: (tripId) => api.get(`/pdf/generate/${tripId}`, { responseType: 'blob' }),
};

export const streamChat = async (messages, tripId, chatId, onChunk, onDone) => {
  const token = localStorage.getItem('travelmind_token');
  const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ messages, tripId, chatId }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const text = decoder.decode(value);
    const lines = text.split('\n').filter(l => l.startsWith('data: '));

    for (const line of lines) {
      try {
        const data = JSON.parse(line.slice(6));
        if (data.delta) onChunk(data.delta);
        if (data.done) onDone(data.fullContent);
        if (data.error) throw new Error(data.error);
      } catch {}
    }
  }
};

export default api;
