import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Platform, Animated,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import useTheme from '../../theme/useTheme';

const HomeIcon = ({ color, size = 22 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9 21 9 15 12 15C15 15 15 21 15 21M9 21H15" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const HistoryIcon = ({ color, size = 22 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    <Path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5C15 6.10457 14.1046 7 13 7H11C9.89543 7 9 6.10457 9 5Z" stroke={color} strokeWidth={1.8} />
    <Path d="M9 12H15M9 16H13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

const ShareIcon = ({ color, size = 22 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="18" cy="5"  r="2.5" stroke={color} strokeWidth={1.8} />
    <Circle cx="18" cy="19" r="2.5" stroke={color} strokeWidth={1.8} />
    <Circle cx="6"  cy="12" r="2.5" stroke={color} strokeWidth={1.8} />
    <Path d="M15.5 6.5L8.5 10.5M8.5 13.5L15.5 17.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

const SettingsIcon = ({ color, size = 22 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={1.8} />
    <Path d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

const TABS = [
  { name: 'Dashboard', Icon: HomeIcon,     label: 'Accueil'    },
  { name: 'History',   Icon: HistoryIcon,  label: 'Historique' },
  { name: 'Claim',     Icon: null,         label: ''           },
  { name: 'Share',     Icon: ShareIcon,    label: 'Partager'   },
  { name: 'Settings',  Icon: SettingsIcon, label: 'Réglages'   },
];

const TabItem = ({ tab, isActive, onPress, theme }: { tab: typeof TABS[0]; isActive: boolean; onPress: () => void; theme: any }) => {
  const scaleAnim  = useRef(new Animated.Value(1)).current;
  const dotOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim,  { toValue: isActive ? 1.15 : 1, useNativeDriver: true, tension: 200, friction: 10 }),
      Animated.timing(dotOpacity, { toValue: isActive ? 1 : 0, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [isActive]);

  const { Icon } = tab;
  const iconColor = isActive ? '#4F46E5' : theme.text3;

  return (
    <TouchableOpacity onPress={onPress} style={styles.tab} activeOpacity={0.7}>
      <Animated.View style={[
        styles.iconWrap,
        isActive && { backgroundColor: 'rgba(79,70,229,.12)' },
        { transform: [{ scale: scaleAnim }] },
      ]}>
        {Icon && <Icon color={iconColor} size={20} />}
      </Animated.View>
      <Text style={[styles.tabLabel, { color: isActive ? '#4F46E5' : theme.text3 }]}>
        {tab.label}
      </Text>
      <Animated.View style={[styles.activeDot, { backgroundColor: '#4F46E5', opacity: dotOpacity }]} />
    </TouchableOpacity>
  );
};

const BottomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {TABS.map((tab, index) => {
        const isFAB    = tab.name === 'Claim';
        const isActive = state.index === index;
        const onPress  = () => navigation.navigate(tab.name);

        if (isFAB) {
          return (
            <TouchableOpacity key={tab.name} onPress={onPress} style={styles.fabWrap} activeOpacity={0.85}>
              <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.fab}
              >
                <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                  <Path d="M12 5V19M5 12H19" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
                </Svg>
              </LinearGradient>
              <View style={styles.fabGlow} />
            </TouchableOpacity>
          );
        }

        return (
          <TabItem key={tab.name} tab={tab} isActive={isActive} onPress={onPress} theme={theme} />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container:  { flexDirection: 'row', alignItems: 'center', height: 64 + (Platform.OS === 'ios' ? 20 : 0), paddingBottom: Platform.OS === 'ios' ? 20 : 0, borderTopWidth: 1, paddingHorizontal: 4 },
  tab:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 6, gap: 3, position: 'relative' },
  iconWrap:   { width: 38, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tabLabel:   { fontSize: 9, fontWeight: '700', letterSpacing: 0.3 },
  activeDot:  { position: 'absolute', bottom: -2, width: 4, height: 4, borderRadius: 2 },
  fabWrap:    { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: -18 },
  fab:        { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8 },
  fabGlow:    { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: 'rgba(79,70,229,.3)', top: -22 },
  fabIcon:    { fontSize: 26, color: '#fff', fontWeight: '800', marginTop: -2 },
});

export default BottomTabBar;