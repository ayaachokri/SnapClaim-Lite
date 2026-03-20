import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOffline }        from '../../hooks/useOffline';
import { useOfflineStore }   from '../../store/offlineStore';

type BannerState = 'hidden' | 'offline' | 'syncing' | 'synced';

const OfflineBanner = () => {
  const { isOffline }                = useOffline();
  const { queue, isSyncing }         = useOfflineStore();
  const insets                       = useSafeAreaInsets();
  const slideAnim                    = useRef(new Animated.Value(80)).current;
  const [bannerState, setBannerState] = useState<BannerState>('hidden');
  const hideTimer                    = useRef<any>(null);

  useEffect(() => {
    if (isOffline) {
      // Show offline banner
      setBannerState('offline');
      showBanner();
      if (hideTimer.current) clearTimeout(hideTimer.current);
    } else if (bannerState === 'offline') {
      // Just came back online
      if (queue.length > 0) {
        setBannerState('syncing');
        showBanner();
      } else {
        setBannerState('synced');
        showBanner();
        hideTimer.current = setTimeout(() => hideBanner(), 2500);
      }
    }
  }, [isOffline]);

  useEffect(() => {
    if (!isSyncing && bannerState === 'syncing') {
      setBannerState('synced');
      hideTimer.current = setTimeout(() => hideBanner(), 2500);
    }
  }, [isSyncing]);

  const showBanner = () => {
    Animated.spring(slideAnim, {
      toValue:         0,
      useNativeDriver: true,
      tension:         80,
      friction:        10,
    }).start();
  };

  const hideBanner = () => {
    Animated.timing(slideAnim, {
      toValue:         80,
      duration:        300,
      useNativeDriver: true,
    }).start(() => setBannerState('hidden'));
  };

  if (bannerState === 'hidden') return null;

  const getConfig = () => {
    switch (bannerState) {
      case 'offline':
        return {
          bg:   '#FF4D6D',
          icon: '📵',
          text: queue.length > 0
            ? `Hors ligne · ${queue.length} action${queue.length > 1 ? 's' : ''} en attente`
            : 'Hors ligne',
        };
      case 'syncing':
        return {
          bg:   '#FFB020',
          icon: '🔄',
          text: 'Synchronisation en cours...',
        };
      case 'synced':
        return {
          bg:   '#00A870',
          icon: '✅',
          text: 'Synchronisé avec succès',
        };
      default:
        return { bg: '#FF4D6D', icon: '📵', text: 'Hors ligne' };
    }
  };

  const config = getConfig();

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          backgroundColor: config.bg,
          bottom:          insets.bottom + 70, // above tab bar
          transform:       [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.icon}>{config.icon}</Text>
      <Text style={styles.text}>{config.text}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    position:       'absolute',
    left:           16,
    right:          16,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
    paddingVertical:  10,
    paddingHorizontal: 16,
    borderRadius:   12,
    zIndex:         999,
    shadowColor:    '#000',
    shadowOffset:   { width: 0, height: 4 },
    shadowOpacity:  0.3,
    shadowRadius:   8,
    elevation:      8,
  },
  icon: { fontSize: 14 },
  text: { fontSize: 12, fontWeight: '800', color: '#fff' },
});

export default OfflineBanner;