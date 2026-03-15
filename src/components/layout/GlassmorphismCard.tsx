import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Platform,
} from 'react-native';
import useTheme from '../../theme/useTheme';

// BlurView is optional — falls back gracefully if unavailable
let BlurView: any = null;
try {
  BlurView = require('@react-native-community/blur').BlurView;
} catch {
  BlurView = null;
}

interface GlassmorphismCardProps {
  children:   React.ReactNode;
  style?:     ViewStyle;
  intensity?: number;
  padding?:   number;
}

const GlassmorphismCard: React.FC<GlassmorphismCardProps> = ({
  children,
  style,
  intensity = 20,
  padding   = 16,
}) => {
  const { theme } = useTheme();

  // Use BlurView on iOS if available, fallback View on Android
  if (BlurView && Platform.OS === 'ios') {
    return (
      <BlurView
        style={[styles.card, { padding }, style]}
        blurType="dark"
        blurAmount={intensity}
        reducedTransparencyFallbackColor={theme.surface}
      >
        <View style={[styles.border, { borderColor: theme.borderStrong }]}>
          {children}
        </View>
      </BlurView>
    );
  }

  // Android fallback — semi-transparent surface
  return (
    <View
      style={[
        styles.card,
        styles.fallback,
        {
          backgroundColor: theme.surface,
          borderColor:     theme.borderStrong,
          padding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow:     'hidden',
  },
  border: {
    flex:        1,
    borderWidth: 1,
    borderRadius: 16,
  },
  fallback: {
    borderWidth: 1,
  },
});

export default GlassmorphismCard;