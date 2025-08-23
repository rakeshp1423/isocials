// src/store/authStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setUser: (userData, tokens) =>
        set({
          user: userData,
          accessToken: tokens?.access ?? state.accessToken,
          refreshToken: tokens?.refresh ?? state.refreshToken,
        }),
      logout: () => set({ user: null, accessToken: null }),
    }),
    {
      name: 'auth-storage', // Key in localStorage
    }
  )
);