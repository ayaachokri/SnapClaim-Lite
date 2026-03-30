import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation.types';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import useTheme from '../theme/useTheme';
import BottomTabBar from '../components/navigation/BottomTabBar';
import ClaimNavigator from './ClaimNavigator';
import DashboardScreen from '../screens/main/DashboardScreen';
import HistoryScreen from '../screens/main/HistoryScreen';
import ClaimDetailModal from '../components/ui/ClaimDetailModal';
import ShareModal from '../components/ui/ShareModal';
import { useClaims } from '../hooks/useClaims';
import { Claim } from '../services/claims.service';
import SettingsScreen from '../screens/main/SettingsScreen';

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


const ShareScreen = () => {
  const { theme }  = useTheme();
  const { claims } = useClaims();
  const [modalVisible,   setModalVisible]   = useState(false);
  const [selectedClaim,  setSelectedClaim]  = useState<Claim | null>(null);

  return (
    <View style={[{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }]}>
      <Text style={{ fontSize: 32 }}>📤</Text>
      <Text style={[{ fontSize: 18, fontWeight: '800', color: theme.text1 }]}>
        Partager un constat
      </Text>
      <Text style={[{ fontSize: 13, color: theme.text3, textAlign: 'center' }]}>
        Selectionnez un constat pour le partager
      </Text>
      {claims.slice(0, 3).map(claim => (
        <TouchableOpacity
          key={claim.id}
          style={[{
            width: '100%',
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
            borderRadius: 14,
            padding: 16,
          }]}
          onPress={() => {
            setSelectedClaim(claim);
            setModalVisible(true);
          }}
        >
          <Text style={[{ fontSize: 13, fontWeight: '700', color: theme.text1 }]}>
            {claim.title}
          </Text>
          <Text style={[{ fontSize: 11, color: theme.text3, marginTop: 4 }]}>
            {claim.claim_type} · {claim.date}
          </Text>
        </TouchableOpacity>
      ))}

      {claims.length === 0 && (
        <Text style={[{ fontSize: 12, color: theme.text3, textAlign: 'center', fontStyle: 'italic' }]}>
          Aucun constat disponible. Creez-en un d'abord.
        </Text>
      )}

      <ShareModal
        claim={selectedClaim}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  const [modalVisible,  setModalVisible]  = useState(false);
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
        <Tab.Screen
          name="Claim"
          component={ClaimNavigator}
          options={{ unmountOnBlur: true }}
        />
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