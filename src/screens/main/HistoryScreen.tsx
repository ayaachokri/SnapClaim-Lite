import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, RefreshControl, StatusBar, TextInput,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import useTheme from '../../theme/useTheme';
import { useClaims }    from '../../hooks/useClaims';
import StatusChip       from '../../components/ui/StatusChip';
import ClaimTypeIcon    from '../../components/ui/ClaimTypeIcon';
import { Claim }        from '../../services/claims.service';
import { CLAIM_TYPE_CONFIG, ClaimType, ClaimStatus } from '../../types/claim.types';

interface HistoryScreenProps {
  onSelectClaim: (claim: Claim) => void;
  initialSearch?: string;
}

const HistoryScreen = ({ onSelectClaim, initialSearch }: HistoryScreenProps) => {
  const { theme } = useTheme();
  const { t }     = useTranslation();
  const { claims, isLoading, loadClaims } = useClaims();

  const [search, setSearch] = useState<string>(initialSearch ?? '');
  const [filter, setFilter] = useState<ClaimStatus | 'all'>('all');

  useEffect(() => { loadClaims(); }, []);

  const STATUS_FILTERS: { label: string; value: ClaimStatus | 'all' }[] = [
    { label: t('history.all'),     value: 'all'     },
    { label: t('history.draft'),   value: 'draft'   },
    { label: t('history.signed'),  value: 'signed'  },
    { label: t('history.shared'),  value: 'shared'  },
    { label: t('history.pending'), value: 'pending' },
  ];

  const safeClaims = claims ?? [];

  const filtered = safeClaims.filter(c => {
    const matchFilter = filter === 'all' || c.status === filter;
    const matchSearch = !search
      || c.title.toLowerCase().includes(search.toLowerCase())
      || (c.address ?? '').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const renderItem = ({ item }: { item: Claim }) => {
    const cfg = CLAIM_TYPE_CONFIG[item.claim_type as ClaimType];
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
        onPress={() => onSelectClaim(item)}
        activeOpacity={0.8}
      >
        <View style={[styles.typeIcon, { backgroundColor: (cfg?.color ?? '#6C63FF') + '18' }]}>
          <ClaimTypeIcon type={item.claim_type as ClaimType} size={22} color={cfg?.color ?? '#6C63FF'} />
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={[styles.cardTitle, { color: theme.text1 }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.cardMeta, { color: theme.text3 }]}>
            {item.date} · {item.city || item.address || t('history.locationUnknown')}
          </Text>
          <StatusChip variant={item.status} />
        </View>
        <Text style={[styles.chevron, { color: theme.text3 }]}>›</Text>
      </TouchableOpacity>
    );
  };

  const claimCount = safeClaims.length;
  const claimLabel = claimCount > 1 ? t('history.claims') : t('history.claim');

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text1 }]}>{t('history.title')}</Text>
        <Text style={[styles.headerSub, { color: theme.text3 }]}>
          {claimCount} {claimLabel}
        </Text>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: theme.bg, borderColor: theme.border }]}>
          <Text style={{ fontSize: 14 }}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: theme.text1 }]}
            placeholder={t('history.search')}
            placeholderTextColor={theme.text3}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: theme.text3, fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter chips */}
        <View style={styles.filterRow}>
          {STATUS_FILTERS.map(f => (
            <TouchableOpacity
              key={f.value}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === f.value ? '#6C63FF' : theme.bg,
                  borderColor:     filter === f.value ? '#6C63FF' : theme.border,
                },
              ]}
              onPress={() => setFilter(f.value)}
            >
              <Text style={[
                styles.filterLabel,
                { color: filter === f.value ? '#fff' : theme.text2 },
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadClaims}
            tintColor="#6C63FF"
            colors={['#6C63FF']}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={[styles.emptyTitle, { color: theme.text1 }]}>
              {search ? t('history.noResult') : t('history.noClaim')}
            </Text>
            <Text style={[styles.emptySub, { color: theme.text3 }]}>
              {search
                ? t('history.noResultSub', { search })
                : t('history.noClaimSub')}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root:        { flex: 1 },
  header:      { padding: 20, paddingTop: 52, gap: 12, borderBottomWidth: 1 },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub:   { fontSize: 12, marginTop: -8 },
  searchBar:   { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '500' },
  filterRow:   { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterChip:  { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  filterLabel: { fontSize: 11, fontWeight: '700' },
  list:        { padding: 16, gap: 10, paddingBottom: 100 },
  card:        { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  typeIcon:    { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle:   { fontSize: 14, fontWeight: '700' },
  cardMeta:    { fontSize: 12 },
  chevron:     { fontSize: 22, fontWeight: '300' },
  empty:       { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyIcon:   { fontSize: 48 },
  emptyTitle:  { fontSize: 18, fontWeight: '800' },
  emptySub:    { fontSize: 13, textAlign: 'center', lineHeight: 20, maxWidth: 260 },
});

export default HistoryScreen;