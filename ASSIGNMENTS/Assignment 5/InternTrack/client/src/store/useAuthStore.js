import { create } from 'zustand';
import api, { ensureCsrfToken } from '../services/api';

export const useAuthStore = create((set) => ({
  user: null,
  initialized: false,
  loading: false,

  setUser: (user) => set({ user }),

  initAuth: async () => {
    set({ loading: true });
    try {
      await ensureCsrfToken().catch(() => null);
      const res = await api.get('/auth/me');
      set({ user: res.data?.user || null, initialized: true, loading: false });
    } catch {
      set({ user: null, initialized: true, loading: false });
    }
  },

  registerStudent: async (payload) => {
    const res = await api.post('/auth/register', payload);
    set({ user: res.data.user, initialized: true });
    return res.data;
  },

  loginStudent: async (payload) => {
    const res = await api.post('/auth/login', payload);
    set({ user: res.data.user, initialized: true });
    return res.data;
  },

  loginAdmin: async (payload) => {
    const res = await api.post('/auth/admin/login', payload);
    set({ user: res.data.user, initialized: true });
    return res.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ user: null });
    }
  },

  clearSession: () => set({ user: null }),
}));
