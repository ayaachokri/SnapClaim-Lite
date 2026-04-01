import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
} from 'react-native';
import { TabView, SceneMap } from 'react-native-tab-view';
import { MainTabParamList } from '../types/navigation.types';
import useTheme from '../theme/useTheme';
import ClaimNavigator   from './ClaimNavigator';
import DashboardScreen  from '../screens/main/DashboardScreen';
import HistoryScreen    from '../screens/main/HistoryScreen';
import SettingsScreen   from '../screens/main/SettingsScreen';
import ClaimDetailModal from '../components/ui/ClaimDetailModal';
import ShareModal       from '../components/ui/ShareModal';
import BottomTabBar     from '../components/navigation/BottomTabBar';
import { useClaims }    from '../hooks/useClaims';
import { Claim }        from '../services/claims.service';
import Svg, { Path, Circle } from 'react-native-svg';

// ── Share Screen ─────────────────────────────────────────────────────────────
const ShareScreen = () => {
  const { theme }  = useTheme();
  const { claims } = useClaims();
  const [modalVisible,  setModalVisible]  = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
      <Text style={{ fontSize: 32 }}>📤</Text>
      <Text style={{ fontSize: 18, fontWeight: '800', color: theme.text1 }}>
        Partager un constat
      </Text>
      <Text style={{ fontSize: 13, color: theme.text3, textAlign: 'center' }}>
        Sélectionnez un constat pour le partager
      </Text>
      {claims.slice(0, 3).map(claim => (
        <TouchableOpacity
          key={claim.id}
          style={{ width: '100%', backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 14, padding: 16 }}
          onPress={() => { setSelectedClaim(claim); setModalVisible(true); }}
        >
          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text1 }}>{claim.title}</Text>
          <Text style={{ fontSize: 11, color: theme.text3, marginTop: 4 }}>{claim.claim_type} · {claim.date}</Text>
        </TouchableOpacity>
      ))}
      {claims.length === 0 && (
        <Text style={{ fontSize: 12, color: theme.text3, textAlign: 'center', fontStyle: 'italic' }}>
          Aucun constat disponible. Créez-en un d'abord.
        </Text>
      )}
      <ShareModal claim={selectedClaim} visible={modalVisible} onClose={() => setModalVisible(false)} />
    </View>
  );
};

// ── Tab indexes ───────────────────────────────────────────────────────────────
const TABS = [
  { key: 'Dashboard', name: 'Dashboard' },
  { key: 'History',   name: 'History'   },
  { key: 'Claim',     name: 'Claim'     },
  { key: 'Share',     name: 'Share'     },
  { key: 'Settings',  name: 'Settings'  },
];

// ── Main ─────────────────────────────────────────────────────────────────────
const MainTabNavigator = () => {
  const { theme }   = useTheme();
  const { deleteClaim } = useClaims();
  const [index, setIndex] = useState(0);
  const [modalVisible,  setModalVisible]  = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);

  const handleSelectClaim = (claim: Claim) => {
    setSelectedClaim(claim);
    setModalVisible(true);
  };

  const renderScene = ({ route }: { route: { key: string } }) => {
    switch (route.key) {
      case 'Dashboard': return <DashboardScreen />;
      case 'History':   return <HistoryScreen onSelectClaim={handleSelectClaim} />;
      case 'Claim':     return <ClaimNavigator />;
      case 'Share':     return <ShareScreen />;
      case 'Settings':  return <SettingsScreen />;
      default:          return null;
    }
  };

  // Build a fake navigation state to pass to BottomTabBar
  const fakeState = {
    index,
    routes: TABS.map((t, i) => ({ key: t.key, name: t.name })),
  };

  const fakeNavigation = {
    navigate: (name: string) => {
      const idx = TABS.findIndex(t => t.name === name);
      if (idx !== -1) setIndex(idx);
    },
    emit: () => ({ defaultPrevented: false }),
  };

  return (
    <View style={{ flex: 1 }}>
      <TabView
        navigationState={{ index, routes: TABS }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        renderTabBar={() => null}
        swipeEnabled={true}
        animationEnabled={true}
      />

      {/* Custom Bottom Tab Bar */}
      <BottomTabBar
        state={fakeState as any}
        navigation={fakeNavigation as any}
        descriptors={{} as any}
        insets={{ top: 0, right: 0, bottom: 0, left: 0 }}
      />

      <ClaimDetailModal
        claim={selectedClaim}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onDelete={async (id) => { await deleteClaim(id); setModalVisible(false); }}
        onShare={() => setModalVisible(false)}
      />
    </View>
  );
};

export default MainTabNavigator;