import axios from 'axios';
import { API_URL } from '@/constants/config';
import { getToken, saveToken, removeToken } from './storage';

// Export storage helpers
export { getToken, saveToken, removeToken };

// Base Axios instance configured with backend URL
export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Request interceptor: automatically attaches JWT token in Authorization header
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- AUTH APIS ---
export const register = (data: any) => api.post('/auth/register', data);
export const login = (data: any) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// --- USER APIS ---
export const getUsers = (params?: any) => api.get('/users', { params });
export const getUserById = (id: string) => api.get(`/users/${id}`);
export const updateProfile = (data: any) => api.put('/users/profile', data);

// --- SKILL APIS ---
export const getSkills = (params?: any) => api.get('/skills', { params });
export const getMyUserSkills = () => api.get('/skills/my');
export const addUserSkill = (data: any) => api.post('/skills/user-skills', data);
export const deleteUserSkill = (id: string) => api.delete(`/skills/user-skills/${id}`);

// --- DISCOVERY & SEARCH APIS ---
export const discover = (params?: any) => api.get('/discover', { params });
export const discoverNearby = (params?: any) => api.get('/discover/nearby', { params });

// --- SESSION REQUEST APIS ---
export const createRequest = (data: any) => api.post('/requests', data);
export const getSentRequests = () => api.get('/requests/sent');
export const getReceivedRequests = () => api.get('/requests/received');
export const updateRequestStatus = (id: string, data: any) => api.put(`/requests/${id}/status`, data);

// --- SESSION MANAGEMENT APIS ---
export const getMySessions = (params?: any) => api.get('/sessions', { params });
export const getSessionById = (id: string) => api.get(`/sessions/${id}`);
export const confirmCompletion = (id: string) => api.post(`/sessions/${id}/confirm-completion`);

// --- CREDIT WALLET APIS ---
export const getCreditBalance = () => api.get('/credits/balance');
export const getCreditTransactions = () => api.get('/credits/transactions');

// --- WORKSHOP APIS ---
export const getWorkshops = (params?: any) => api.get('/workshops', { params });
export const getWorkshopById = (id: string) => api.get(`/workshops/${id}`);
export const joinWorkshop = (id: string) => api.post(`/workshops/${id}/join`);
export const leaveWorkshop = (id: string) => api.delete(`/workshops/${id}/leave`);
export const completeWorkshop = (id: string) => api.post(`/workshops/${id}/complete`);
export const createWorkshop = (data: any) => api.post('/workshops', data);

// --- CHALLENGE APIS ---
export const getChallenges = () => api.get('/challenges');
export const submitChallenge = (id: string, data: any) => api.post(`/challenges/${id}/submit`, data);

export default api;
