import { useEffect } from 'react';
import { Alert }     from 'react-native';
import { notificationsService } from '../services/notifications.service';
import { useAuthStore }         from '../store/authStore';

export const useNotifications = () => {
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;

    // Initialize notifications
    notificationsService.initialize(user.id);

    // Handle foreground messages
    const unsubscribe = notificationsService.onForegroundMessage(message => {
      Alert.alert(
        message.notification?.title ?? 'SnapClaim',
        message.notification?.body  ?? '',
      );
    });

    return () => unsubscribe();
  }, [user]);
};