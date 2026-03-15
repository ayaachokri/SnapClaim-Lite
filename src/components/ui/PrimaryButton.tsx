import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import useTheme from '../../theme/useTheme';

interface PrimaryButtonProps {
  label:      string;
  onPress:    () => void;
  loading?:   boolean;
  disabled?:  boolean;
  style?:     ViewStyle;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label, onPress, loading = false, disabled = false, style,
}) => {
  const { theme } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97, useNativeDriver: true, speed: 50,
    }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1, useNativeDriver: true, speed: 50,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled || loading}
        activeOpacity={1}
      >
        <LinearGradient
          colors={
            disabled
              ? [theme.surface2, theme.surface3]
              : [theme.brand.coral, theme.brand.coralDark]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={[styles.label, disabled && { color: theme.text3 }]}>{label}</Text>
          }
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  gradient: {
    height:          52,
    borderRadius:    14,
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 24,
  },
  label: {
    color:       '#fff',
    fontSize:    15,
    fontWeight:  '800',
    letterSpacing: 0.3,
  },
});

export default PrimaryButton;