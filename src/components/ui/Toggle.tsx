import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Animated,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import useTheme from '../../theme/useTheme';

interface ToggleProps {
  value:       boolean;
  onToggle:    () => void;
  style?:      ViewStyle;
}

const Toggle: React.FC<ToggleProps> = ({ value, onToggle, style }) => {
  const { theme } = useTheme();
  const translateX = useRef(new Animated.Value(value ? 22 : 2)).current;
  const bgAnim     = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: value ? 22 : 2,
        useNativeDriver: true,
        speed: 40,
      }),
      Animated.timing(bgAnim, {
        toValue: value ? 1 : 0,
        duration: 180,
        useNativeDriver: false,
      }),
    ]).start();
  }, [value]);

  const bgColor = bgAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [theme.surface3, theme.brand.coral],
  });

  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.85} style={style}>
      <Animated.View style={[styles.track, { backgroundColor: bgColor }]}>
        <Animated.View
          style={[
            styles.knob,
            { transform: [{ translateX }] },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  track: {
    width:        48,
    height:       26,
    borderRadius: 13,
    justifyContent: 'center',
  },
  knob: {
    width:        22,
    height:       22,
    borderRadius: 11,
    backgroundColor: '#fff',
    shadowColor:  '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation:    2,
  },
});

export default Toggle;