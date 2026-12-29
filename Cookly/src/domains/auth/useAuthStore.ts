import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/domain';
import { loadUsers, saveUsers } from '@/repositories/authRepository';
import { zustandStorage } from '@/store/storage';
import { hashPassword, verifyPassword } from '@/utils/password';
import { validateEmail, validatePassword } from '@/utils/validators';

type AuthStatus = 'idle' | 'loading' | 'success' | 'error';
type RegisterInput = { name: string; email: string; password: string };
type AuthState = {
  currentUserId: string | null;
  hydrated: boolean;
  status: AuthStatus;
  error: string | null;
  currentUser: User | null;
  register: (input: RegisterInput) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  finishHydration: () => void;
};

export const useAuthStore = create<AuthState>()(persist((set, get) => ({
  currentUserId: null,
  hydrated: false,
  status: 'idle',
  error: null,
  currentUser: null,
  finishHydration: () => set({ hydrated: true, currentUser: loadUsers().find(user => user.id === get().currentUserId) ?? null }),
  register: async ({ name, email, password }) => {
    set({ status: 'loading', error: null });
    try {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName) throw new Error('Le nom est obligatoire.');
      const emailValidation = validateEmail(cleanEmail);
      if (!emailValidation.valid) throw new Error(emailValidation.message);
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.valid) throw new Error(passwordValidation.message);
      const users = loadUsers();
      if (users.some(user => user.email === cleanEmail)) throw new Error('Cette adresse e-mail est déjà utilisée.');
      const user: User = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, user]);
      set({ currentUserId: user.id, currentUser: user, status: 'success', error: null });
      return true;
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Inscription impossible.' });
      return false;
    }
  },
  signIn: async (email, password) => {
    set({ status: 'loading', error: null });
    try {
      const cleanEmail = email.trim().toLowerCase();
      const user = loadUsers().find(item => item.email === cleanEmail);
      if (!user || !verifyPassword(password, user.passwordHash)) throw new Error('Identifiants incorrects.');
      set({ currentUserId: user.id, currentUser: user, status: 'success', error: null });
      return true;
    } catch {
      set({ status: 'error', error: 'Identifiants incorrects.' });
      return false;
    }
  },
  signOut: () => set({ currentUserId: null, currentUser: null, status: 'idle', error: null }),
}), {
  name: 'cookly.auth.session.v1',
  storage: zustandStorage,
  partialize: state => ({ currentUserId: state.currentUserId }),
  onRehydrateStorage: () => (state, error) => {
    if (error) state?.finishHydration();
    else state?.finishHydration();
  },
}));
