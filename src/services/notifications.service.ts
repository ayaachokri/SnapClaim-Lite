import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import { supabase } from '../lib/supabase';

export const notificationsService = {

  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    }

    const authStatus = await messaging().requestPermission();
    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  },

  async getFCMToken(): Promise<string | null> {
    try {
      await messaging().registerDeviceForRemoteMessages();
      const token = await messaging().getToken();
      return token;
    } catch {
      return null;
    }
  },

  async saveTokenToSupabase(token: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('push_tokens')
      .upsert({
        user_id:  userId,
        token,
        platform: Platform.OS,
      }, {
        // Token is unique per device, so conflicts should be resolved by token.
        onConflict: 'token',
      });
    if (error) throw error;
  },

  async initialize(userId: string): Promise<void> {
    const granted = await notificationsService.requestPermission();
    if (!granted) return;

    const token = await notificationsService.getFCMToken();
    if (token && userId) {
      await notificationsService.saveTokenToSupabase(token, userId);
    }

    // Handle token refresh
    messaging().onTokenRefresh(async newToken => {
      try {
        await notificationsService.saveTokenToSupabase(newToken, userId);
      } catch (error) {
        console.warn('Token refresh save failed:', error);
      }
    });
  },

  // Handle foreground notifications
  onForegroundMessage(callback: (message: any) => void) {
    return messaging().onMessage(callback);
  },

  // Handle background/quit notifications
  setupBackgroundHandler() {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Background message:', remoteMessage);
    });
  },
};