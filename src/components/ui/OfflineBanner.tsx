import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useOffline }      from '../../hooks/useOffline';
import { useOfflineStore } from '../../store/offlineStore';

const OfflineBanner = () => {
  const { isOffline }     = useOffline();
  const { queue, isSyncing } = useOfflineStore();
  const anim              = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue:         isOffline ? 1 : 0,
      duration:        300,
      useNativeDriver: true,
    }).start();
  }, [isOffline]);

  const translateY = anim.interpolate({
    inputRange:  [0, 1],
    outputRange: [-50, 0],
  });

  if (!isOffline && queue.length === 0) return null;

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          backgroundColor: isOffline ? '#FF4D6D' : '#FFB020',
          transform: [{ translateY }],
        },
      ]}
    >
      <Text style={styles.icon}>
        {isOffline ? '📵' : '🔄'}
      </Text>
      <Text style={styles.text}>
        {isOffline
          ? `Hors ligne · ${queue.length} action${queue.length > 1 ? 's' : ''} en attente`
          : isSyncing
            ? 'Synchronisation en cours...'
            : `${queue.length} action${queue.length > 1 ? 's' : ''} synchronisée${queue.length > 1 ? 's' : ''} ✅`
        }
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    position:       'absolute',
    top:            0,
    left:           0,
    right:          0,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    zIndex:         999,
  },
  icon: { fontSize: 14 },
  text: { fontSize: 12, fontWeight: '700', color: '#fff' },
});

export default OfflineBanner;