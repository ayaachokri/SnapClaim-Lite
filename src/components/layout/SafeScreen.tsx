import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  ViewStyle,
  RefreshControl,
} from 'react-native';
import useTheme from '../../theme/useTheme';

interface SafeScreenProps {
  children:      React.ReactNode;
  scrollable?:   boolean;
  style?:        ViewStyle;
  contentStyle?: ViewStyle;
  refreshing?:   boolean;
  onRefresh?:    () => void;
}

const SafeScreen: React.FC<SafeScreenProps> = ({
  children,
  scrollable   = false,
  style,
  contentStyle,
  refreshing   = false,
  onRefresh,
}) => {
  const { theme, isDark } = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }, style]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
      {scrollable ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scrollContent, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={theme.brand.violet}
                colors={[theme.brand.violet]}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default SafeScreen;