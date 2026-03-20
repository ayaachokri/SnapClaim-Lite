import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation.types';
import { supabase } from '../lib/supabase';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { View } from 'react-native';
import useTheme from '../theme/useTheme';
import { useAuthStore } from '../store/authStore';

const Stack = createStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { theme }              = useTheme();
  const { setUser, setSession: setStoreSession } = useAuthStore();
  const [session,  setSession]  = useState<any>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Check existing session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setStoreSession(data.session);
      if (data.session?.user) {
        setUser(data.session.user);
      }
      setChecking(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setStoreSession(session);
      setUser(session?.user ?? null);
      setChecking(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checking) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner label="Chargement..." />
      </View>
    );
  }

  return (
    <Stack.Navigator id="root" screenOptions={{ headerShown: false }}>
      {session
        ? <Stack.Screen name="Main" component={MainTabNavigator} />
        : <Stack.Screen name="Auth" component={AuthNavigator}    />
      }
    </Stack.Navigator>
  );
};

export default RootNavigator;