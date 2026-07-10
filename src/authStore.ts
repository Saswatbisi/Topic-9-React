import { create } from 'zustand';

export interface UserSession {
  username: string;
  role: 'admin' | 'user';
}

export interface AuthState {
  session: UserSession | null;
  theme: 'light' | 'dark';
  notifications: string[];
  login: (session: UserSession) => void;
  logout: () => void;
  toggleTheme: () => void;
  addNotification: (msg: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  theme: 'light',
  notifications: [],
  login: (session) => set({ session }),
  logout: () => set({ session: null }),
  toggleTheme: () => set((state) => ({
    theme: state.theme === 'light' ? 'dark' : 'light'
  })),
  addNotification: (msg) => set((state) => ({
    notifications: [...state.notifications, msg]
  }))
}));
