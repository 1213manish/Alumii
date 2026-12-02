import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../lib/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user:  null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          const access_token = data.access;
          localStorage.setItem('token', access_token);
          const { data: user } = await api.get('/auth/me');
          set({ user, token: access_token, isAuthenticated: true, isLoading: false });
          return { success: true, user };
        } catch (error) {
          localStorage.removeItem('token');
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/register', userData);
          set({ isLoading: false });
          return { success: true, data: data.user };
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try { /* JWT logout is local; the server has no session to revoke. */ } catch {}
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },

      updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),

      isAdmin: () => {
        const role = get().user?.role;
        return role === 'admin';
      },
      isAlumni: ()    => get().user?.role === 'alumni',
      isStudent: ()   => get().user?.role === 'student',
    }),
    {
      name: 'lpu-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
