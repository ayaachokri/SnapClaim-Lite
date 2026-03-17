import { useState } from 'react';
import { authService } from '../services/auth.service';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const signUp = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.signUpWithEmail(email, password, fullName);
      return true;
    } catch (e: any) {
      setError(e?.message ?? 'Erreur lors de la création du compte');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.signInWithEmail(email, password);
      return true;
    } catch (e: any) {
      setError(e?.message ?? 'Email ou mot de passe incorrect');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { signUp, signIn, isLoading, error };
};