import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ClaimStackParamList } from '../types/navigation.types';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import useTheme from '../theme/useTheme';
import ReviewScreen from '../screens/claim/ReviewScreen';
import { INITIAL_FORM } from '../types/claim.types';

const Placeholder = ({ label, navigation }: { label: string; navigation: any }) => {
  const { theme } = useTheme();
  return (
    <View style={[s.center, { backgroundColor: theme.bg }]}>
      <Text style={[s.txt, { color: theme.text1 }]}>{label}</Text>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={[s.btn, { backgroundColor: theme.surface, borderColor: theme.border }]}
      >
        <Text style={[s.btnTxt, { color: theme.text2 }]}>← Retour</Text>
      </TouchableOpacity>
    </View>
  );
};

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  txt:    { fontSize: 18, fontWeight: '800' },
  btn:    { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  btnTxt: { fontSize: 13, fontWeight: '700' },
});

const Step1 = ({ navigation }: any) => <Placeholder label="📸 Step 1 — SC-010" navigation={navigation} />;
const Step2 = ({ navigation }: any) => <Placeholder label="📋 Step 2 — SC-012" navigation={navigation} />;
const Step3 = ({ navigation }: any) => <Placeholder label="✍️ Step 3 — SC-019" navigation={navigation} />;
const Step4 = ({ navigation }: any) => (
  <ReviewScreen
    form={INITIAL_FORM}
    photos={[]}
    onSubmit={async () => navigation.goBack()}
    onBack={() => navigation.goBack()}
    isLoading={false}
  />
);

const Stack = createStackNavigator<ClaimStackParamList>();

const ClaimNavigator = () => (
  <Stack.Navigator
    id="claim"
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Step1_Photo"  component={Step1} />
    <Stack.Screen name="Step2_Form"   component={Step2} />
    <Stack.Screen name="Step3_Sign"   component={Step3} />
    <Stack.Screen name="Step4_Review" component={Step4} />
  </Stack.Navigator>
);

export default ClaimNavigator;