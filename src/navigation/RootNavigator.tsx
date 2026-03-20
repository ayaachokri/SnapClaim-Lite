import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation.types';
import { supabase } from '../lib/supabase';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import SharedClaimScreen from '../screens/claim/SharedClaimScreen';
import { View } from 'react-native';
import useTheme from '../theme/useTheme';
import { useAuthStore } from '../store/authStore';
import { Linking } from 'react-native';

const Stack = createStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { theme } = useTheme();
  const { setUser, setSession: setStoreSession } = useAuthStore();
  const [session,     setSession]     = useState<any>(null);
  const [checking,    setChecking]    = useState(true);
  const [shareToken,  setShareToken]  = useState<string | null>(null);

  // Parse deep link URL
  const handleDeepLink = (url: string | null) => {
    if (!url) return;
    // snapclaim://claim/SHARE_TOKEN
    const match = url.match(/snapclaim:\/\/claim\/([a-z0-9]+)/i);
    if (match) {
      setShareToken(match[1]);
    }
  };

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

    // Handle deep link when app is already open
    const linkingSub = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    // Handle deep link when app opens from closed state
    Linking.getInitialURL().then(url => {
      handleDeepLink(url);
    });

    return () => {
      subscription.unsubscribe();
      linkingSub.remove();
    };
  }, []);

  if (checking) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner label="Chargement..." />
      </View>
    );
  }

  // If deep link with share token → show shared claim (no auth needed)
  if (shareToken) {
    return (
      <SharedClaimScreen
        shareToken={shareToken}
        onClose={() => setShareToken(null)}
      />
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