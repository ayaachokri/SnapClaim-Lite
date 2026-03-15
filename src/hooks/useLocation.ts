import { useState, useCallback } from 'react';
import { locationService, LocationData } from '../services/location.service';

interface LocationState {
  data:       LocationData | null;
  isLoading:  boolean;
  error:      string | null;
}

export const useLocation = () => {
  const [state, setState] = useState<LocationState>({
    data:      null,
    isLoading: false,
    error:     null,
  });

  const fetchLocation = useCallback(async () => {
    setState(s => ({ ...s, isLoading: true, error: null }));
    try {
      const data = await locationService.getFullLocation();
      setState({ data, isLoading: false, error: null });
      return data;
    } catch (e: any) {
      const msg = e.message || 'Impossible d\'obtenir la localisation';
      setState(s => ({ ...s, isLoading: false, error: msg }));
      return null;
    }
  }, []);

  const clearLocation = useCallback(() => {
    setState({ data: null, isLoading: false, error: null });
  }, []);

  return {
    location:     state.data,
    isLoading:    state.isLoading,
    error:        state.error,
    fetchLocation,
    clearLocation,
  };
};