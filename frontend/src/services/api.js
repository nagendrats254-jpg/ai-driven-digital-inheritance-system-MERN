import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adats_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Request failed';
    if (err.response?.status === 401 && !String(err.config?.url).includes('/auth/')) {
      localStorage.removeItem('adats_token');
      if (!location.pathname.startsWith('/login')) location.href = '/login';
    }
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
};

export const assetApi = {
  list: () => api.get('/assets').then((r) => r.data.data),
  types: () => api.get('/assets/types').then((r) => r.data.data),
  create: (p) => api.post('/assets', p).then((r) => r.data.data),
  update: (id, p) => api.put(`/assets/${id}`, p).then((r) => r.data.data),
  remove: (id) => api.delete(`/assets/${id}`).then((r) => r.data.data),
};

export const nomineeApi = {
  get: () => api.get('/nominee').then((r) => r.data.data),
  save: (p) => api.post('/nominee', p).then((r) => r.data.data),
  verify: () => api.post('/nominee/verify').then((r) => r.data.data),
};

export const inactivityApi = {
  status: () => api.get('/inactivity/status').then((r) => r.data.data),
  confirm: () => api.post('/inactivity/activity').then((r) => r.data.data),
  simulate: (state) => api.post('/inactivity/simulate', { state }).then((r) => r.data.data),
};

export const emailApi = {
  events: (all) => api.get('/email/events', { params: { all } }).then((r) => r.data.data),
  types: () => api.get('/email/types').then((r) => r.data.data),
  simulate: (type) => api.post('/email/simulate', { type }).then((r) => r.data.data),
};

export const riskApi = {
  preview: () => api.get('/risk/preview').then((r) => r.data.data),
  evaluate: () => api.post('/risk/evaluate').then((r) => r.data.data),
  history: (userId) => api.get(`/risk/${userId}`).then((r) => r.data.data),
};

export const transferApi = {
  list: (all) => api.get('/transfers', { params: { all } }).then((r) => r.data.data),
  start: () => api.post('/transfers').then((r) => r.data),
  complete: (transferId) => api.post('/transfers/simulate', { transferId }).then((r) => r.data.data),
};

export const blockchainApi = {
  list: (all) => api.get('/blockchain/transactions', { params: { all } }).then((r) => r.data.data),
  simulate: (transferId) => api.post('/blockchain/simulate', { transferId }).then((r) => r.data.data),
};

export const adminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data.data),
  users: () => api.get('/admin/users').then((r) => r.data.data),
  events: () => api.get('/admin/events').then((r) => r.data.data),
  transfers: () => api.get('/admin/transfers').then((r) => r.data.data),
};

export default api;
