import React, { useEffect } from 'react';
import { View, PermissionsAndroid, Platform, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { ThemeProvider } from './src/theme/ThemeContext';
import { LanguageProvider } from './src/i18n/LanguageContext';
import { Toast } from './src/components/ui/Toast';
import OfflineBanner from './src/components/ui/OfflineBanner';

const requestPermissions = async () => {
  if (Platform.OS !== 'android') return;

  try {
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.CAMERA,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    ]);

    const cameraGranted    = granted[PermissionsAndroid.PERMISSIONS.CAMERA]             === PermissionsAndroid.RESULTS.GRANTED;
    const locationGranted  = granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;

    if (!cameraGranted) {
      Alert.alert(
        'Permission Camera requise',
        'SnapClaim Lite a besoin d\'acceder a votre camera pour photographier le sinistre.',
        [{ text: 'OK' }]
      );
    }

    if (!locationGranted) {
      Alert.alert(
        'Permission Localisation requise',
        'SnapClaim Lite a besoin de votre localisation pour remplir automatiquement l\'adresse du sinistre.',
        [{ text: 'OK' }]
      );
    }

  } catch (err) {
    console.warn('Permission error:', err);
  }
};

export default function App() {
  useEffect(() => {
    BootSplash.hide({ fade: true });
    // ✅ Request permissions on app launch
    requestPermissions();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <NavigationContainer>
              <View style={{ flex: 1 }}>
                <RootNavigator />
                <OfflineBanner />
              </View>
            </NavigationContainer>
            <Toast />
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}