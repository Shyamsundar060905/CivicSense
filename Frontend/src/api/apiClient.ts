import axios from 'axios';
import type { AxiosResponse } from 'axios';
import type {
  AuthResponse,
  CreateIssueInput,
  Issue,
  IssueAnalytics,
} from '../types';
import { notificationAPI } from './notificationAPI';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  signup: (data: {
    name: string;
    email: string;
    password: string;
  }): Promise<AxiosResponse<AuthResponse>> =>
    apiClient.post('/auth/signup', data),

  login: (data: {
    email: string;
    password: string;
  }): Promise<AxiosResponse<AuthResponse>> =>
    apiClient.post('/auth/login', data),
};

export const issueAPI = {
  createIssue: (data: CreateIssueInput) => apiClient.post('/issues/add', data),

  getIssue: (id: string): Promise<AxiosResponse<{ issue: Issue }>> =>
    apiClient.get(`/issues/${id}`),

  listIssues: (filters?: { status?: string; category?: string }) =>
    apiClient.get('/issues', { params: filters }),

  analytics: (): Promise<AxiosResponse<{ analytics: IssueAnalytics }>> =>
    apiClient.get('/issues/analytics/summary'),

  updateStatus: (
    id: string,
    data: { status: 'open' | 'in-progress' | 'closed'; comment?: string }
  ) => apiClient.patch(`/issues/${id}/status`, data),

  upvote: (id: string): Promise<AxiosResponse<{ upvotes: number }>> =>
    apiClient.patch(`/issues/${id}/upvote`),
};

export default apiClient;
