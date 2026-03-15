import { useState, useEffect } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

interface OfflineState {
  isConnected:    boolean;
  isInternetReachable: boolean | null;
  connectionType: string;
}

export const useOffline = () => {
  const [state, setState] = useState<OfflineState>({
    isConnected:         true,
    isInternetReachable: true,
    connectionType:      'unknown',
  });

  useEffect(() => {
    // Get initial state
    NetInfo.fetch().then(handleChange);

    // Subscribe to changes
    const unsubscribe = NetInfo.addEventListener(handleChange);
    return () => unsubscribe();
  }, []);

  const handleChange = (netState: NetInfoState) => {
    setState({
      isConnected:         netState.isConnected ?? false,
      isInternetReachable: netState.isInternetReachable,
      connectionType:      netState.type,
    });
  };

  const isOffline = !state.isConnected || state.isInternetReachable === false;

  return {
    isOffline,
    isConnected:         state.isConnected,
    isInternetReachable: state.isInternetReachable,
    connectionType:      state.connectionType,
  };
};