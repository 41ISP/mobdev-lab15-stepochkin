import { create } from 'zustand';
import { apiService } from '../api/api.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isLoading: false,
  error: null,

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.login(username, password);
      localStorage.setItem('token', response.token);
      set({ 
        user: response.user, 
        token: response.token, 
        isLoading: false,
        error: null 
      });
      return response;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  register: async (username, password, email) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.register(username, password, email);
      localStorage.setItem('token', response.token);
      set({ 
        user: response.user, 
        token: response.token, 
        isLoading: false,
        error: null 
      });
      return response;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, error: null });
  },

  fetchMe: async () => {
    const token = get().token;
    if (!token) return;

    set({ isLoading: true });
    try {
      const user = await apiService.getMe();
      set({ user, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      if (error.message.includes('401') || error.message.includes('403')) {
        get().logout();
      }
    }
  },

  isAuthenticated: () => {
    return !!get().token;
  },
}));
