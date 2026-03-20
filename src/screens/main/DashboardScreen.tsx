import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { useClaims }    from '../../hooks/useClaims';
import { useAuthStore } from '../../store/authStore';
import StatusChip       from '../../components/ui/StatusChip';
import Avatar           from '../../components/ui/Avatar';
import ClaimDetailModal from '../../components/ui/ClaimDetailModal';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import { Claim } from '../../services/claims.service';
import { useNotifications } from '../../hooks/useNotifications';

const { width: SW } = Dimensions.get('window');

const DashboardScreen = () => {
  const { theme, isDark } = useTheme();
  const { user }          = useAuthStore();
  const {
    claims, stats, isLoading,
    loadClaims, setActiveClaim, activeClaim, deleteClaim,
  } = useClaims();
   useNotifications();

  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadClaims();
  }, []);

  const onRefresh = useCallback(() => {
    loadClaims();
  }, []);

  const recentClaims = claims.slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const firstName = user?.user_metadata?.full_name?.split(' ')[0]
    ?? user?.email?.split('@')[0]
    ?? 'Utilisateur';

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            tintColor={theme.brand?.violet ?? '#6C63FF'}
            colors={['#6C63FF']}
          />
        }
      >
        {/* ── HEADER ── */}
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
              <Avatar
                name={user?.user_metadata?.full_name ?? user?.email ?? 'U'}
                size={44}
              />
            </View>

            {/* Stats cards */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: 'rgba(255,255,255,.1)' }]}>
                <Text style={styles.statN}>{stats.total}</Text>
                <Text style={styles.statL}>Total</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: 'rgba(255,176,32,.15)' }]}>
                <Text style={[styles.statN, { color: '#FFB020' }]}>{stats.draft}</Text>
                <Text style={styles.statL}>Brouillon</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: 'rgba(0,229,160,.12)' }]}>
                <Text style={[styles.statN, { color: '#00E5A0' }]}>{stats.signed}</Text>
                <Text style={styles.statL}>Signé</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: 'rgba(108,99,255,.15)' }]}>
                <Text style={[styles.statN, { color: '#A89FFF' }]}>{stats.shared}</Text>
                <Text style={styles.statL}>Partagé</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── BODY ── */}
        <View style={styles.body}>

          {/* Quick actions */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text1 }]}>
              Actions rapides
            </Text>
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#FF4D6D' }]}
                activeOpacity={0.85}
              >
                <Text style={styles.actionIcon}>📸</Text>
                <Text style={styles.actionLabel}>Nouveau constat</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#6C63FF' }]}
                activeOpacity={0.85}
              >
                <Text style={styles.actionIcon}>📋</Text>
                <Text style={styles.actionLabel}>Mes constats</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#00A870' }]}
                activeOpacity={0.85}
              >
                <Text style={styles.actionIcon}>📤</Text>
                <Text style={styles.actionLabel}>Partager</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Recent claims */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text1 }]}>
                Constats récents
              </Text>
              <TouchableOpacity>
                <Text style={[styles.seeAll, { color: '#6C63FF' }]}>Voir tout</Text>
              </TouchableOpacity>
            </View>

            {recentClaims.length === 0 && !isLoading ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={styles.emptyIcon}>📋</Text>
                <Text style={[styles.emptyTitle, { color: theme.text1 }]}>
                  Aucun constat
                </Text>
                <Text style={[styles.emptySub, { color: theme.text3 }]}>
                  Appuyez sur le bouton + pour créer votre premier constat
                </Text>
              </View>
            ) : (
              recentClaims.map(claim => (
                <ClaimCard
                  key={claim.id}
                  claim={claim}
                  theme={theme}
                  onPress={() => {
                    setActiveClaim(claim);
                    setModalVisible(true);
                  }}
                />
              ))
            )}
          </View>

          {/* Tips card */}
          <View style={[styles.tipCard, { backgroundColor: 'rgba(108,99,255,.08)', borderColor: 'rgba(108,99,255,.2)' }]}>
            <Text style={styles.tipIcon}>💡</Text>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[styles.tipTitle, { color: theme.text1 }]}>
                Conseil du jour
              </Text>
              <Text style={[styles.tipText, { color: theme.text2 }]}>
                Photographiez toujours les plaques d'immatriculation et les dégâts sous plusieurs angles pour un constat complet.
              </Text>
            </View>
          </View>

        </View>
      </ScrollView>

      {/* Claim Detail Modal */}
      <ClaimDetailModal
        claim={activeClaim}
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
    </View>
  );
};

// ── CLAIM CARD ──
const ClaimCard = ({ claim, theme, onPress }: { claim: Claim; theme: any; onPress: () => void }) => {
  const cfg = CLAIM_TYPE_CONFIG[claim.claim_type as ClaimType];

  return (
    <TouchableOpacity
      style={[styles.claimCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.claimTypeIcon, { backgroundColor: (cfg?.color ?? '#6C63FF') + '20' }]}>
        <Text style={{ fontSize: 20 }}>{cfg?.icon ?? '📋'}</Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[styles.claimTitle, { color: theme.text1 }]} numberOfLines={1}>
          {claim.title}
        </Text>
        <Text style={[styles.claimMeta, { color: theme.text3 }]}>
          {claim.date} · {claim.city || claim.address || 'Localisation inconnue'}
        </Text>
        <StatusChip variant={claim.status} />
      </View>
      <Text style={[styles.chevron, { color: theme.text3 }]}>›</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },

  header:       { position: 'relative', overflow: 'hidden', paddingBottom: 24 },
  headerBg:     { position: 'absolute', inset: 0, backgroundColor: '#1A0A3E', top: 0, left: 0, right: 0, bottom: 0 },
  headerBlob1:  { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(108,99,255,.2)', top: -60, right: -40 },
  headerBlob2:  { position: 'absolute', width: 150, height: 150, borderRadius: 75,  backgroundColor: 'rgba(255,77,109,.12)', bottom: -40, left: -30 },
  headerContent:{ padding: 20, paddingTop: 56, gap: 20, position: 'relative', zIndex: 1 },
  headerTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting:     { fontSize: 13, color: 'rgba(255,255,255,.6)', fontWeight: '600', marginBottom: 2 },
  userName:     { fontSize: 24, fontWeight: '800', color: '#fff' },

  statsRow:   { flexDirection: 'row', gap: 10 },
  statCard:   { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center', gap: 4 },
  statN:      { fontSize: 22, fontWeight: '800', color: '#fff' },
  statL:      { fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,.6)', textTransform: 'uppercase', letterSpacing: 0.5 },

  body:    { padding: 20, gap: 24, paddingBottom: 100 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle:  { fontSize: 16, fontWeight: '800' },
  seeAll:        { fontSize: 12, fontWeight: '700' },

  actionsRow: { flexDirection: 'row', gap: 10 },
  actionCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center', gap: 8 },
  actionIcon: { fontSize: 24 },
  actionLabel:{ fontSize: 10, fontWeight: '800', color: '#fff', textAlign: 'center' },

  emptyCard:  { borderRadius: 16, borderWidth: 1, padding: 32, alignItems: 'center', gap: 10 },
  emptyIcon:  { fontSize: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '800' },
  emptySub:   { fontSize: 12, textAlign: 'center', lineHeight: 18 },

  claimCard:     { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  claimTypeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  claimTitle:    { fontSize: 13, fontWeight: '700' },
  claimMeta:     { fontSize: 11 },
  chevron:       { fontSize: 22, fontWeight: '300' },

  tipCard:  { flexDirection: 'row', gap: 12, borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'flex-start' },
  tipIcon:  { fontSize: 20 },
  tipTitle: { fontSize: 13, fontWeight: '800' },
  tipText:  { fontSize: 12, lineHeight: 17 },
});

export default DashboardScreen;