import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import useTheme from '../../theme/useTheme';

const TABS = [
  { name: 'Dashboard', icon: '🏠', label: 'Accueil'    },
  { name: 'History',   icon: '📋', label: 'Historique' },
  { name: 'Claim',     icon: '+',  label: ''            }, // FAB
  { name: 'Share',     icon: '📤', label: 'Partager'   },
  { name: 'Settings',  icon: '⚙️', label: 'Réglages'   },
];

const BottomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {TABS.map((tab, index) => {
        const isFAB    = tab.name === 'Claim';
        const isActive = state.index === index;

        const onPress = () => {
          navigation.navigate(tab.name);
        };

        if (isFAB) {
          return (
            <TouchableOpacity key={tab.name} onPress={onPress} style={styles.fabWrap} activeOpacity={0.85}>
              <LinearGradient
                colors={[theme.brand.coral, theme.brand.coralDark]}
                style={styles.fab}
              >
                <Text style={styles.fabIcon}>+</Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={tab.name}
            onPress={onPress}
            style={styles.tab}
            activeOpacity={0.7}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[
              styles.tabLabel,
              { color: isActive ? theme.brand.violet : theme.text3 },
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection:  'row',
    alignItems:     'center',
    height:          60 + (Platform.OS === 'ios' ? 20 : 0),
    paddingBottom:   Platform.OS === 'ios' ? 20 : 0,
    borderTopWidth:  1,
    paddingHorizontal: 8,
  },
  tab: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            2,
    paddingTop:     6,
  },
  tabIcon:  { fontSize: 20 },
  tabLabel: { fontSize: 10, fontWeight: '700' },
  fabWrap: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    marginTop:      -18,
  },
  fab: {
    width:          52,
    height:         52,
    borderRadius:   26,
    alignItems:     'center',
    justifyContent: 'center',
    shadowColor:    '#FF4D6D',
    shadowOffset:   { width: 0, height: 4 },
    shadowOpacity:  0.4,
    shadowRadius:   8,
    elevation:      8,
  },
  fabIcon: { fontSize: 26, color: '#fff', fontWeight: '800', marginTop: -2 },
});

export default BottomTabBar;