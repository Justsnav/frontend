import { create } from 'zustand';
import { locationAPI } from '../services/api';

export const useAppStore = create((set, get) => ({
  riskZones: [],
  activeUsers: {}, // Map of userId to their location data
  isLoading: false,
  error: null,
  
  // Parent Tracking Specifics
  trackedUserId: '',
  trackedUserPhone: '',

  setTrackedUserId: (id) => set((state) => ({ trackedUserId: typeof id === 'function' ? id(state.trackedUserId) : id })),
  setTrackedUserPhone: (phone) => set((state) => ({ trackedUserPhone: typeof phone === 'function' ? phone(state.trackedUserPhone) : phone })),

  fetchRiskZones: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await locationAPI.getAllLocations();
      set({ riskZones: data, isLoading: false });
    } catch (err) {
      console.error('Failed to fetch risk zones:', err);
      set({ error: err.message, isLoading: false });
    }
  },

  updateUserLocation: (payload) => {
    set((state) => ({
      activeUsers: {
        ...state.activeUsers,
        [payload.userId]: {
          ...payload,
          lastUpdated: new Date().toISOString(),
        },
      },
    }));
  },

  resolveAlert: (userId) => {
    set((state) => ({
      activeUsers: {
        ...state.activeUsers,
        [userId]: {
          ...state.activeUsers[userId],
          alert: null
        }
      }
    }));
  },
}));
