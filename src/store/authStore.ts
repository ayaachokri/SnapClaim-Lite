import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';

interface AuthState {
  user:       User | null;
  session:    Session | null;
  isLoading:  boolean;
  error:      string | null;

  setUser:     (user: User | null)       => void;
  setSession:  (session: Session | null) => void;
  setLoading:  (loading: boolean)        => void;
  setError:    (error: string | null)    => void;
  clearAuth:   () => void;
}

export const useAuthStore = create<AuthState>(set => ({
  user:      null,
  session:   null,
  isLoading: false,
  error:     null,

  setUser:    user     => set({ user }),
  setSession: session  => set({ session }),
  setLoading: isLoading => set({ isLoading }),
  setError:   error    => set({ error }),
  clearAuth:  ()       => set({ user: null, session: null, error: null }),
}));