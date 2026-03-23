import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Text,
  StyleSheet,
  View,
  Dimensions,
} from 'react-native';

const { width: SW } = Dimensions.get('window');

type ToastType = 'success' | 'error' | 'info';

interface ToastData {
  type:    ToastType;
  title:   string;
  message?: string;
}

let showToastFn: ((data: ToastData) => void) | null = null;

export const showToast = {
  success: (title: string, message?: string) =>
    showToastFn?.({ type: 'success', title, message }),
  error: (title: string, message?: string) =>
    showToastFn?.({ type: 'error', title, message }),
  info: (title: string, message?: string) =>
    showToastFn?.({ type: 'info', title, message }),
};

const COLORS = {
  success: { bg: '#4F46E5', icon: '✅' },
  error:   { bg: '#E11D48', icon: '❌' },
  info:    { bg: '#0891B2', icon: 'ℹ️'  },
};

export const Toast = () => {
  const [toast,   setToast]   = useState<ToastData | null>(null);
  const [visible, setVisible] = useState(false);
  const slideY  = useRef(new Animated.Value(100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timer   = useRef<any>(null);

  useEffect(() => {
    showToastFn = (data: ToastData) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(data);
      setVisible(true);

      // Slide in
      Animated.parallel([
        Animated.spring(slideY, {
          toValue:         0,
          tension:         80,
          friction:        10,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue:         1,
          duration:        200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after 3s
      timer.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(slideY, {
            toValue:         100,
            duration:        250,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue:         0,
            duration:        250,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setVisible(false);
          setToast(null);
          slideY.setValue(100);
          opacity.setValue(0);
        });
      }, 3000);
    };

    return () => {
      showToastFn = null;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!visible || !toast) return null;

  const cfg = COLORS[toast.type];

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: cfg.bg, opacity, transform: [{ translateY: slideY }] },
      ]}
    >
      <Text style={styles.icon}>{cfg.icon}</Text>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{toast.title}</Text>
        {toast.message && (
          <Text style={styles.message}>{toast.message}</Text>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position:        'absolute',
    bottom:          90,
    left:            16,
    right:           16,
    borderRadius:    14,
    padding:         14,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             12,
    zIndex:          9999,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.2,
    shadowRadius:    8,
    elevation:       10,
  },
  icon:     { fontSize: 20 },
  textWrap: { flex: 1 },
  title:    { fontSize: 13, fontWeight: '800', color: '#fff' },
  message:  { fontSize: 11, color: 'rgba(255,255,255,.8)', marginTop: 2 },
});