import { useState } from 'react';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, session, setUser, setSession, clearAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.signInWithEmail(email, password);
      setSession(data.session);
      setUser(data.user);
      return true;
    } catch (e: any) {
      setError(e.message ?? 'Erreur de connexion');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.signUpWithEmail(email, password, fullName);
      setSession(data.session);
      setUser(data.user);
      return true;
    } catch (e: any) {
      setError(e.message ?? 'Erreur lors de la création du compte');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await authService.signOut();
      clearAuth();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { user, session, isLoading, error, signIn, signUp, signOut };
};