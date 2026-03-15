import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import useTheme from '../../theme/useTheme';

interface OutlineButtonProps {
  label:     string;
  onPress:   () => void;
  disabled?: boolean;
  style?:    ViewStyle;
}

const OutlineButton: React.FC<OutlineButtonProps> = ({
  label, onPress, disabled = false, style,
}) => {
  const { theme } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled}
        activeOpacity={1}
        style={[
          styles.btn,
          {
            backgroundColor: theme.surface,
            borderColor:     theme.brand.violet,
          },
        ]}
      >
        <Text style={[styles.label, { color: theme.brand.violet }]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  btn: {
    height:          52,
    borderRadius:    14,
    borderWidth:     2,
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 24,
  },
  label: {
    fontSize:   15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});

export default OutlineButton;