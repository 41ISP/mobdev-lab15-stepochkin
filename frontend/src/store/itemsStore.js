import { create } from 'zustand';
import { apiService } from '../api/api.js';

export const useItemsStore = create((set) => ({
  items: [],
  currentItem: null,
  stats: null,
  isLoading: false,
  error: null,

  fetchItems: async () => {
    set({ isLoading: true });
    try {
      const items = await apiService.getItems();
      set({ items, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchItem: async (id) => {
    set({ isLoading: true });
    try {
      const item = await apiService.getItem(id);
      set({ currentItem: item, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  createItem: async (title, description, price, imageUrl) => {
    set({ isLoading: true });
    try {
      const item = await apiService.createItem(title, description, price, imageUrl);
      set((state) => ({
        items: [item, ...state.items],
        isLoading: false
      }));
      return item;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteItem: async (id) => {
    set({ isLoading: true });
    try {
      await apiService.deleteItem(id);
      set((state) => ({
        items: state.items.filter(item => item.id !== id),
        isLoading: false
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  fetchStats: async () => {
    try {
      const stats = await apiService.getStats();
      set({ stats });
    } catch (error) {
      console.error(error);
    }
  },
}));
