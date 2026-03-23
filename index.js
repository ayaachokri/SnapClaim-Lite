import 'react-native-url-polyfill/auto';
import React from 'react';
import { AppRegistry, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/theme/ThemeContext';
import RootNavigator from './src/navigation/RootNavigator';
import OfflineBanner from './src/components/ui/OfflineBanner';
import { Toast } from './src/components/ui/Toast';
import { name as appName } from './app.json';

const Root = () => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationContainer>
          <View style={{ flex: 1 }}>
            <RootNavigator />
            <OfflineBanner />
          </View>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>
    <Toast />
  </GestureHandlerRootView>
);

AppRegistry.registerComponent(appName, () => Root);