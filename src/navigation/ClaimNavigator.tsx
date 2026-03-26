import React from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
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
      headerShown: false,
      cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      transitionSpec: {
        open:  { animation: 'spring', config: { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true } },
        close: { animation: 'spring', config: { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true } },
      },
    }}>
    <Stack.Screen name="Step1_Photo"  component={Step1_PhotoScreen}  />
    <Stack.Screen name="Step2_Form"   component={Step2_FormScreen}   />
    <Stack.Screen name="Step3_Sign"   component={Step3_SignScreen}   />
    <Stack.Screen name="Step4_Review" component={Step4_ReviewScreen} />
  </Stack.Navigator>
);

export default ClaimNavigator;