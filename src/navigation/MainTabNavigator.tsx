import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation.types';
import { View, Text, StyleSheet } from 'react-native';
import useTheme from '../theme/useTheme';
import BottomTabBar from '../components/navigation/BottomTabBar';
import ClaimNavigator from './ClaimNavigator';
import DashboardScreen from '../screens/main/DashboardScreen';
import HistoryScreen from '../screens/main/HistoryScreen';
import ClaimDetailModal from '../components/ui/ClaimDetailModal';
import { useClaims } from '../hooks/useClaims';
import { Claim } from '../services/claims.service';

const Placeholder = ({ label }: { label: string }) => {
  const { theme } = useTheme();
  return (
    <View style={[s.center, { backgroundColor: theme.bg }]}>
      <Text style={[s.txt, { color: theme.text1 }]}>{label}</Text>
    </View>
  );
};
const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  txt:    { fontSize: 18, fontWeight: '800' },
});

const ShareScreen    = () => <Placeholder label="📤 Share — SC-021"    />;
const SettingsScreen = () => <Placeholder label="⚙️ Settings — SC-023" />;

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const { deleteClaim } = useClaims();

  const handleSelectClaim = (claim: Claim) => {
    setSelectedClaim(claim);
    setModalVisible(true);
  };

  return (
    <>
      <Tab.Navigator
        id="main"
        tabBar={props => <BottomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="History">
          {() => <HistoryScreen onSelectClaim={handleSelectClaim} />}
        </Tab.Screen>
        <Tab.Screen name="Claim"     component={ClaimNavigator}  />
        <Tab.Screen name="Share"     component={ShareScreen}     />
        <Tab.Screen name="Settings"  component={SettingsScreen}  />
      </Tab.Navigator>

      <ClaimDetailModal
        claim={selectedClaim}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onDelete={async (id) => {
          await deleteClaim(id);
          setModalVisible(false);
        }}
        onShare={() => {
          setModalVisible(false);
        }}
      />
    </>
  );
};

export default MainTabNavigator;