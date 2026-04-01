import React from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { Easing } from 'react-native';
import { AuthStackParamList }   from '../types/navigation.types';
import OnboardingScreen         from '../screens/auth/OnboardingScreen';
import LoginScreen              from '../screens/auth/LoginScreen';
import RegisterScreen           from '../screens/auth/RegisterScreen';
import VerifyOTPScreen          from '../screens/auth/VerifyOTPScreen';
import ForgotPasswordScreen     from '../screens/auth/ForgotPasswordScreen';

const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigator = () => (
  <Stack.Navigator
    id="auth"
    screenOptions={{
      headerShown:           false,
      gestureEnabled:        true,
      gestureDirection:      'horizontal',
      cardStyleInterpolator:  CardStyleInterpolators.forHorizontalIOS,
      transitionSpec: {
        open:  { animation: 'timing' as const, config: { duration: 320, easing: Easing.out(Easing.poly(4)) } },
        close: { animation: 'timing' as const, config: { duration: 280, easing: Easing.in(Easing.poly(4)) } },
      },
    }}
  >
    <Stack.Screen name="Onboarding"     component={OnboardingScreen}     />
    <Stack.Screen name="Login"          component={LoginScreen}          />
    <Stack.Screen name="Register"       component={RegisterScreen}       />
    <Stack.Screen name="VerifyOTP"      component={VerifyOTPScreen}      />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

export default AuthNavigator;