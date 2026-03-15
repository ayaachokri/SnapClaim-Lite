import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import useTheme from '../../theme/useTheme';

interface LoadingSpinnerProps {
  label?:  string;
  size?:   'small' | 'large';
  style?:  ViewStyle;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label, size = 'large', style,
}) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={theme.brand.violet} />
      {label && (
        <Text style={[styles.label, { color: theme.text3 }]}>{label}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems:     'center',
    justifyContent: 'center',
    gap:            10,
  },
  label: {
    fontSize:   12,
    fontWeight: '600',
  },
});

export default LoadingSpinner;