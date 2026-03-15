import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';

const supabaseUrl  =  'https://ktzzamzytawmxtvewxnw.supabase.co';
const supabaseKey  =  'sb_publishable_r_9Qyg5ONMpcuOKH52JZlQ_kQu2PrTE';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage:            AsyncStorage,
    autoRefreshToken:   true,
    persistSession:     true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {},
  },
});