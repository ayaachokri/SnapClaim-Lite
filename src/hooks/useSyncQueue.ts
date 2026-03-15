import { useEffect, useCallback } from 'react';
import { useOffline }      from './useOffline';
import { useOfflineStore } from '../store/offlineStore';
import { claimsService }   from '../services/claims.service';
import { useAuthStore }    from '../store/authStore';

export const useSyncQueue = () => {
  const { isOffline }                       = useOffline();
  const { queue, removeFromQueue, setIsSyncing, loadQueue } = useOfflineStore();
  const { user }                            = useAuthStore();

  // Load queue from AsyncStorage on mount
  useEffect(() => {
    loadQueue();
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (!isOffline && queue.length > 0 && user) {
      syncQueue();
    }
  }, [isOffline, queue.length]);

  const syncQueue = useCallback(async () => {
    if (!user || queue.length === 0) return;
    setIsSyncing(true);

    for (const action of queue) {
      try {
        switch (action.type) {
          case 'CREATE_CLAIM':
            await claimsService.createClaim(action.payload.form, user.id);
            break;
          case 'DELETE_CLAIM':
            await claimsService.deleteClaim(action.payload.id);
            break;
          case 'UPDATE_CLAIM':
            await claimsService.updateClaim(action.payload.id, action.payload.updates);
            break;
        }
        removeFromQueue(action.id);
      } catch {
        // Leave in queue for next sync attempt
      }
    }

    setIsSyncing(false);
  }, [user, queue]);

  return { syncQueue, pendingCount: queue.length };
};