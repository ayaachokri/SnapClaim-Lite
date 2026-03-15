import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import useTheme from '../../theme/useTheme';

interface AvatarProps {
  name:   string;
  size?:  number;
  uri?:   string;
  style?: ViewStyle;
}

const Avatar: React.FC<AvatarProps> = ({ name, size = 44, uri, style }) => {
  const { theme } = useTheme();

  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const fontSize = size * 0.35;
  const circle   = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[circle, { resizeMode: 'cover' }, style as any]}
      />
    );
  }

  return (
    <LinearGradient
      colors={[theme.brand.coral, theme.brand.violet]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.circle, circle, style]}
    >
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  circle: {
    alignItems:     'center',
    justifyContent: 'center',
  },
  initials: {
    color:      '#fff',
    fontWeight: '800',
  },
});

export default Avatar;