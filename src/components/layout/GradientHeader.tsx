import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import useTheme from '../../theme/useTheme';

interface GradientHeaderProps {
  children:  React.ReactNode;
  style?:    ViewStyle;
  minHeight?: number;
}

const GradientHeader: React.FC<GradientHeaderProps> = ({
  children, style, minHeight = 280,
}) => {
  const { theme } = useTheme();

  return (
    <LinearGradient
      colors={['#2D1B6B', '#3D1A5E', '#5C1A2E']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { minHeight }, style]}
    >
      {/* decorative blobs */}
      <View style={[styles.blob1, { backgroundColor: theme.brand.violet }]} />
      <View style={[styles.blob2, { backgroundColor: theme.brand.coral  }]} />

      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    width:    '100%',
    padding:  28,
    paddingTop: 60,
    overflow: 'hidden',
    position: 'relative',
  },
  blob1: {
    position:     'absolute',
    width:        200,
    height:       200,
    borderRadius: 100,
    top:          -60,
    right:        -60,
    opacity:      0.15,
  },
  blob2: {
    position:     'absolute',
    width:        150,
    height:       150,
    borderRadius: 75,
    bottom:       -40,
    left:         -40,
    opacity:      0.12,
  },
});

export default GradientHeader;