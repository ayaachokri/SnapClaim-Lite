import BootSplash from 'react-native-bootsplash';
import React, { useEffect, useState } from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation.types';
import { supabase }       from '../lib/supabase';
import { View, Linking, Easing } from 'react-native';
import useTheme           from '../theme/useTheme';
import { useAuthStore }   from '../store/authStore';
import AuthNavigator      from './AuthNavigator';
import MainTabNavigator   from './MainTabNavigator';
import LoadingSpinner     from '../components/ui/LoadingSpinner';
import SharedClaimScreen  from '../screens/claim/SharedClaimScreen';

const Stack = createStackNavigator<RootStackParamList>();

const slideAnimation = {
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  transitionSpec: {
    open:  { animation: 'timing' as const, config: { duration: 320, easing: Easing.out(Easing.poly(4)) } },
    close: { animation: 'timing' as const, config: { duration: 280, easing: Easing.in(Easing.poly(4)) } },
  },
};

const RootNavigator = () => {
  const { theme } = useTheme();
  const { setUser, setSession: setStoreSession } = useAuthStore();
  const [session,    setSession]    = useState<any>(null);
  const [checking,   setChecking]   = useState(true);
  const [shareToken, setShareToken] = useState<string | null>(null);

  const handleDeepLink = (url: string | null) => {
    if (!url) return;
    const match = url.match(/snapclaim:\/\/claim\/([a-z0-9]+)/i);
    if (match) setShareToken(match[1]);
  };

  useEffect(() => {
    BootSplash.hide({ fade: true });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setStoreSession(data.session);
      if (data.session?.user) setUser(data.session.user);
      setChecking(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setStoreSession(session);
      setUser(session?.user ?? null);
      setChecking(false);
    });

    const linkingSub = Linking.addEventListener('url', ({ url }) => handleDeepLink(url));
    Linking.getInitialURL().then(url => handleDeepLink(url));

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

  if (shareToken) {
    return (
      <SharedClaimScreen
        shareToken={shareToken}
        onClose={() => setShareToken(null)}
      />
    );
  }

  return (
    <Stack.Navigator
      id="root"
      screenOptions={{
        headerShown:      false,
        gestureEnabled:   true,
        gestureDirection: 'horizontal',
        ...slideAnimation,
      }}
    >
      {session
        ? <Stack.Screen name="Main" component={MainTabNavigator} />
        : <Stack.Screen name="Auth" component={AuthNavigator}    />
      }
    </Stack.Navigator>
  );
};

export default RootNavigator;