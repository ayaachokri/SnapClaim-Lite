import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { TransitionPresets } from '@react-navigation/stack';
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
  ...TransitionPresets.SlideFromRightIOS,
    }}> 
    <Stack.Screen name="Onboarding"     component={OnboardingScreen}     />
    <Stack.Screen name="Login"          component={LoginScreen}          />
    <Stack.Screen name="Register"       component={RegisterScreen}       />
    <Stack.Screen name="VerifyOTP"      component={VerifyOTPScreen}      />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

export default AuthNavigator;