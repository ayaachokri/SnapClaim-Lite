import React from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { AuthStackParamList } from '../types/navigation.types';
import OnboardingScreen    from '../screens/auth/OnboardingScreen';
import LoginScreen         from '../screens/auth/LoginScreen';
import RegisterScreen      from '../screens/auth/RegisterScreen';
import VerifyOTPScreen     from '../screens/auth/VerifyOTPScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigator = () => (
  <Stack.Navigator
    id="auth"
    screenOptions={{
      headerShown: false,
      // `contentStyle` is not a valid option for `@react-navigation/stack` in this setup.
      // Use `cardStyle` to control the card background.
      cardStyle: { backgroundColor: '#0D0B1E' },
      cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      transitionSpec: {
        open:  { animation: 'spring', config: { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true } },
        close: { animation: 'spring', config: { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true } },
      },
    }}>
    <Stack.Screen name="Onboarding"     component={OnboardingScreen}     />
    <Stack.Screen name="Login"          component={LoginScreen}          />
    <Stack.Screen name="Register"       component={RegisterScreen}       />
    <Stack.Screen name="VerifyOTP"      component={VerifyOTPScreen}      />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

export default AuthNavigator;