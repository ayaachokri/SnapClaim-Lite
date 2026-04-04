import React, { useEffect, useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, StatusBar,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import useTheme from '../../theme/useTheme';
import { useClaims }    from '../../hooks/useClaims';
import { useAuthStore } from '../../store/authStore';
import StatusChip       from '../../components/ui/StatusChip';
import Avatar           from '../../components/ui/Avatar';
import ClaimDetailModal from '../../components/ui/ClaimDetailModal';
import ClaimTypeIcon    from '../../components/ui/ClaimTypeIcon';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import { Claim } from '../../services/claims.service';
import { useNotifications } from '../../hooks/useNotifications';
import Svg, { Path, Circle } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

const NewClaimIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,.25)" strokeWidth={1.5} />
    <Path d="M12 7V17M7 12H17" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

const MyClaimsIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path d="M9 5H7C5.89 5 5 5.89 5 7V19C5 20.1 5.89 21 7 21H17C18.1 21 19 20.1 19 19V7C19 5.89 18.1 5 17 5H15" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
    <Path d="M9 5C9 3.89 9.89 3 11 3H13C14.1 3 15 3.89 15 5C15 6.1 14.1 7 13 7H11C9.89 7 9 6.1 9 5Z" stroke="#fff" strokeWidth={1.8} />
    <Path d="M9 12H15M9 16H13" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

const ShareActionIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Circle cx="18" cy="5"  r="2.5" stroke="#fff" strokeWidth={1.8} />
    <Circle cx="18" cy="19" r="2.5" stroke="#fff" strokeWidth={1.8} />
    <Circle cx="6"  cy="12" r="2.5" stroke="#fff" strokeWidth={1.8} />
    <Path d="M15.5 6.5L8.5 10.5M8.5 13.5L15.5 17.5" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

const ClaimCard = ({ claim, theme, onPress, t }: {
  claim: Claim; theme: any; onPress: () => void; t: any;
}) => {
  const cfg = CLAIM_TYPE_CONFIG[claim.claim_type as ClaimType];
  return (
    <TouchableOpacity
      style={[styles.claimCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.claimTypeIcon, { backgroundColor: (cfg?.color ?? '#4F46E5') + '20' }]}>
        <ClaimTypeIcon type={claim.claim_type as ClaimType} size={22} color={cfg?.color ?? '#4F46E5'} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[styles.claimTitle, { color: theme.text1 }]} numberOfLines={1}>
          {claim.title}
        </Text>
        <Text style={[styles.claimMeta, { color: theme.text3 }]}>
          {claim.date} · {claim.city || claim.address || t('dashboard.locationUnknown')}
        </Text>
        <StatusChip variant={claim.status} />
      </View>
      <Text style={[styles.chevron, { color: theme.text3 }]}>›</Text>
    </TouchableOpacity>
  );
};

const DashboardScreen = () => {
  const { theme }  = useTheme();
  const { user }   = useAuthStore();
  const { t }      = useTranslation();
  const { claims, stats, isLoading, loadClaims, setActiveClaim, activeClaim, deleteClaim } = useClaims();
  useNotifications();
  const navigation = useNavigation<StackNavigationProp<any>>();

  const [modalVisible, setModalVisible] = useState(false);
  useEffect(() => { loadClaims(); }, []);
  const onRefresh = useCallback(() => { loadClaims(); }, []);
  const recentClaims = claims.slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t('dashboard.greeting_morning');
    if (h < 18) return t('dashboard.greeting_afternoon');
    return t('dashboard.greeting_evening');
  };

  const firstName = user?.user_metadata?.full_name?.split(' ')[0]
    ?? user?.email?.split('@')[0] ?? 'Utilisateur';

  const QUICK_ACTIONS = [
    {
      icon:    <NewClaimIcon />,
      label:   t('dashboard.newClaim'),
      bg:      '#4F46E5',
      shadow:  'rgba(79,70,229,.4)',
      onPress: () => navigation.navigate('Claim'),
    },
    {
      icon:    <MyClaimsIcon />,
      label:   t('dashboard.myClaims'),
      bg:      '#7C3AED',
      shadow:  'rgba(124,58,237,.4)',
      onPress: () => navigation.navigate('History'),
    },
    {
      icon:    <ShareActionIcon />,
      label:   t('dashboard.share'),
      bg:      '#6366F1',
      shadow:  'rgba(99,102,241,.4)',
      onPress: () => navigation.navigate('Share'),
    },
  ];

  const STATS = [
    { n: stats.total,  l: t('dashboard.total'),  color: '#fff',    bg: 'rgba(255,255,255,.12)' },
    { n: stats.draft,  l: t('dashboard.draft'),  color: '#FCD34D', bg: 'rgba(252,211,77,.15)'  },
    { n: stats.signed, l: t('dashboard.signed'), color: '#6EE7B7', bg: 'rgba(110,231,183,.12)' },
    { n: stats.shared, l: t('dashboard.shared'), color: '#C4B5FD', bg: 'rgba(196,181,253,.12)' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor="#4F46E5" colors={['#4F46E5']} />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerBg} />
          <View style={styles.headerBlob1} />
          <View style={styles.headerBlob2} />
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>{greeting()} 👋</Text>
                <Text style={styles.userName}>{firstName}</Text>
              </View>
              <Avatar name={user?.user_metadata?.full_name ?? user?.email ?? 'U'} size={44} />
            </View>
            <View style={styles.statsRow}>
              {STATS.map((s, i) => (
                <View key={i} style={[styles.statCard, { backgroundColor: s.bg }]}>
                  <Text style={[styles.statN, { color: s.color }]}>{s.n}</Text>
                  <Text style={styles.statL}>{s.l}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* BODY */}
        <View style={styles.body}>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text1 }]}>
              {t('dashboard.quickActions')}
            </Text>
            <View style={styles.actionsRow}>
              {QUICK_ACTIONS.map((action, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.actionCard, { backgroundColor: action.bg, shadowColor: action.shadow }]}
                  onPress={action.onPress}
                  activeOpacity={0.82}
                >
                  <View style={styles.actionIconWrap}>{action.icon}</View>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text1 }]}>
                {t('dashboard.recentClaims')}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('History')}>
                <Text style={[styles.seeAll, { color: '#4F46E5' }]}>{t('dashboard.seeAll')}</Text>
              </TouchableOpacity>
            </View>
            {recentClaims.length === 0 && !isLoading ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={styles.emptyIcon}>📋</Text>
                <Text style={[styles.emptyTitle, { color: theme.text1 }]}>{t('dashboard.noClaim')}</Text>
                <Text style={[styles.emptySub, { color: theme.text3 }]}>{t('dashboard.noClaimSub')}</Text>
              </View>
            ) : (
              recentClaims.map(claim => (
                <ClaimCard
                  key={claim.id}
                  claim={claim}
                  theme={theme}
                  t={t}
                  onPress={() => { setActiveClaim(claim); setModalVisible(true); }}
                />
              ))
            )}
          </View>

          <View style={[styles.tipCard, { backgroundColor: 'rgba(79,70,229,.06)', borderColor: 'rgba(79,70,229,.15)' }]}>
            <Text style={styles.tipIcon}>💡</Text>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[styles.tipTitle, { color: theme.text1 }]}>{t('dashboard.tipTitle')}</Text>
              <Text style={[styles.tipText, { color: theme.text2 }]}>{t('dashboard.tipText')}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <ClaimDetailModal
        claim={activeClaim}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onDelete={async (id) => { await deleteClaim(id); setModalVisible(false); }}
        onShare={() => setModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root:          { flex: 1 },
  header:        { position: 'relative', overflow: 'hidden', paddingBottom: 24 },
  headerBg:      { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#1E1B4B' },
  headerBlob1:   { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(99,102,241,.25)', top: -60, right: -40 },
  headerBlob2:   { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(124,58,237,.18)', bottom: -40, left: -30 },
  headerContent: { padding: 20, paddingTop: 56, gap: 20, position: 'relative', zIndex: 1 },
  headerTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting:      { fontSize: 12, color: 'rgba(255,255,255,.65)', fontWeight: '600', marginBottom: 2 },
  userName:      { fontSize: 24, fontWeight: '800', color: '#fff' },
  statsRow:      { flexDirection: 'row', gap: 10 },
  statCard:      { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center', gap: 4 },
  statN:         { fontSize: 22, fontWeight: '800', color: '#fff' },
  statL:         { fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,.6)', textTransform: 'uppercase', letterSpacing: 0.5 },
  body:          { padding: 20, gap: 24, paddingBottom: 100 },
  section:       { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle:  { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.2 },
  seeAll:        { fontSize: 12, fontWeight: '700' },
  actionsRow:    { flexDirection: 'row', gap: 10 },
  actionCard:    { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center', gap: 10, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  actionIconWrap:{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,.15)', alignItems: 'center', justifyContent: 'center' },
  actionLabel:   { fontSize: 10, fontWeight: '800', color: '#fff', textAlign: 'center', lineHeight: 14 },
  emptyCard:     { borderRadius: 16, borderWidth: 1, padding: 32, alignItems: 'center', gap: 10 },
  emptyIcon:     { fontSize: 40 },
  emptyTitle:    { fontSize: 16, fontWeight: '800' },
  emptySub:      { fontSize: 12, textAlign: 'center', lineHeight: 18 },
  claimCard:     { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  claimTypeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  claimTitle:    { fontSize: 14, fontWeight: '700' },
  claimMeta:     { fontSize: 12 },
  chevron:       { fontSize: 22, fontWeight: '300' },
  tipCard:       { flexDirection: 'row', gap: 12, borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'flex-start' },
  tipIcon:       { fontSize: 20 },
  tipTitle:      { fontSize: 13, fontWeight: '800' },
  tipText:       { fontSize: 12, lineHeight: 17 },
});

export default DashboardScreen;