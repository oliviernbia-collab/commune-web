import { create } from 'zustand';
import { authApi } from '@/services/api';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;

  login: (telephone: string, password: string) => Promise<void>;
  forgotPassword: (telephone: string) => Promise<void>;
  resetPassword: (telephone: string, code: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

const extractMessage = (err: any): string => {
  if (err.response) return err.response.data?.message || `Erreur serveur (${err.response.status})`;
  if (err.request) return 'Serveur injoignable — vérifiez votre connexion';
  return err.message || 'Erreur inconnue';
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  error: null,

  loadUser: async () => {
    // Le token vit dans un cookie httpOnly, illisible en JS : on ne peut pas savoir à
    // l'avance si une session existe, on tente simplement /auth/me et on gère l'échec.
    try {
      const { data } = await authApi.me();
      set({ user: data, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (telephone, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await authApi.login(telephone, password);
      if (!['commune_admin', 'commune_agent', 'admin_technique', 'entreprise'].includes(data.user.role)) {
        set({ loading: false, error: "Ce compte n'a pas accès à cette interface d'administration" });
        return;
      }
      set({ user: data.user, loading: false });
    } catch (err: any) {
      set({ loading: false, error: extractMessage(err) });
    }
  },

  forgotPassword: async (telephone) => {
    set({ loading: true, error: null });
    try {
      await authApi.forgotPassword(telephone);
      set({ loading: false });
    } catch (err: any) {
      set({ loading: false, error: extractMessage(err) });
      throw err;
    }
  },

  resetPassword: async (telephone, code, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await authApi.resetPassword(telephone, code, password);
      if (!['commune_admin', 'commune_agent', 'admin_technique', 'entreprise'].includes(data.user.role)) {
        set({ loading: false, error: "Ce compte n'a pas accès à cette interface d'administration" });
        return;
      }
      set({ user: data.user, loading: false });
    } catch (err: any) {
      set({ loading: false, error: extractMessage(err) });
      throw err;
    }
  },

  logout: () => {
    authApi.logout().catch(() => {});
    set({ user: null });
  },
}));
