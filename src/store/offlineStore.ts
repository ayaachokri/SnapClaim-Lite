import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface OfflineAction {
  id:        string;
  type:      'CREATE_CLAIM' | 'UPDATE_CLAIM' | 'DELETE_CLAIM' | 'UPLOAD_PHOTO';
  payload:   any;
  createdAt: string;
  retries:   number;
}

interface OfflineState {
  queue:      OfflineAction[];
  isSyncing:  boolean;

  addToQueue:     (action: Omit<OfflineAction, 'id' | 'createdAt' | 'retries'>) => void;
  removeFromQueue:(id: string) => void;
  clearQueue:     () => void;
  setIsSyncing:   (v: boolean) => void;
  loadQueue:      () => Promise<void>;
  persistQueue:   () => Promise<void>;
}

const QUEUE_KEY = 'snapclaim_offline_queue';

export const useOfflineStore = create<OfflineState>((set, get) => ({
  queue:     [],
  isSyncing: false,

  addToQueue: (action) => {
    const item: OfflineAction = {
      ...action,
      id:        `offline_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      retries:   0,
    };
    set(s => ({ queue: [...s.queue, item] }));
    get().persistQueue();
  },

  removeFromQueue: (id) => {
    set(s => ({ queue: s.queue.filter(a => a.id !== id) }));
    get().persistQueue();
  },

  clearQueue: () => {
    set({ queue: [] });
    AsyncStorage.removeItem(QUEUE_KEY);
  },

  setIsSyncing: (isSyncing) => set({ isSyncing }),

  loadQueue: async () => {
    try {
      const raw = await AsyncStorage.getItem(QUEUE_KEY);
      if (raw) {
        const queue = JSON.parse(raw) as OfflineAction[];
        set({ queue });
      }
    } catch { /* ignore */ }
  },

  persistQueue: async () => {
    try {
      const { queue } = get();
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    } catch { /* ignore */ }
  },
}));