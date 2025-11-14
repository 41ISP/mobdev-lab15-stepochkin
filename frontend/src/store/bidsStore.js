import { create } from 'zustand';
import { apiService } from '../api/api.js';

export const useBidsStore = create((set) => ({
  itemBids: [],
  myBids: [],
  isLoading: false,
  error: null,

  fetchItemBids: async (itemId) => {
    set({ isLoading: true });
    try {
      const bids = await apiService.getItemBids(itemId);
      set({ itemBids: bids, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  createBid: async (itemId, amount) => {
    set({ isLoading: true });
    try {
      const bid = await apiService.createBid(itemId, amount);
      set((state) => ({
        itemBids: [bid, ...state.itemBids],
        isLoading: false
      }));
      return bid;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  fetchMyBids: async () => {
    set({ isLoading: true });
    try {
      const bids = await apiService.getMyBids();
      set({ myBids: bids, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },
}));
