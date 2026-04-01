import React from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { Easing } from 'react-native';
import { ClaimStackParamList } from '../types/navigation.types';
import Step1_PhotoScreen  from '../screens/claim/Step1_PhotoScreen';
import Step2_FormScreen   from '../screens/claim/Step2_FormScreen';
import Step3_SignScreen   from '../screens/claim/SignatureScreen';
import Step4_ReviewScreen from '../screens/claim/Step4_ReviewScreen';

const Stack = createStackNavigator<ClaimStackParamList>();

const ClaimNavigator = () => (
  <Stack.Navigator
    id="claim"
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
    <Stack.Screen name="Step1_Photo"  component={Step1_PhotoScreen}  />
    <Stack.Screen name="Step2_Form"   component={Step2_FormScreen}   />
    <Stack.Screen name="Step3_Sign"   component={Step3_SignScreen}   />
    <Stack.Screen name="Step4_Review" component={Step4_ReviewScreen} />
  </Stack.Navigator>
);

export default ClaimNavigator;