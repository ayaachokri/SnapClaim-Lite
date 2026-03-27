import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://ktzzamzytawmxtvewxnw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt0enphbXp5dGF3bXh0dmV3eG53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwOTk4MDEsImV4cCI6MjA4ODY3NTgwMX0.9KB21IsAojdjYqzjmiLFl1T0HNzU8j8KeEgUBSmDNbo';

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