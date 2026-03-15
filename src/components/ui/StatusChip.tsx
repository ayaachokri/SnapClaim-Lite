import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import useTheme from '../../theme/useTheme';

type ChipVariant = 'draft' | 'signed' | 'shared' | 'pending';

interface StatusChipProps {
  variant: ChipVariant;
  style?:  ViewStyle;
}

const CONFIG: Record<ChipVariant, { label: string; icon: string; bg: string; color: string }> = {
  draft:   { label: 'Brouillon', icon: '✏️', bg: 'rgba(255,176,32,0.12)',  color: '#FFB020' },
  signed:  { label: 'Signé',     icon: '✅', bg: 'rgba(0,229,160,0.12)',   color: '#00E5A0' },
  shared:  { label: 'Partagé',   icon: '🔗', bg: 'rgba(108,99,255,0.12)',  color: '#A89FFF' },
  pending: { label: 'En cours',  icon: '⏳', bg: 'rgba(0,194,255,0.12)',   color: '#00C2FF' },
};

const StatusChip: React.FC<StatusChipProps> = ({ variant, style }) => {
  const cfg = CONFIG[variant];
  return (
    <View style={[styles.chip, { backgroundColor: cfg.bg }, style]}>
      <Text style={styles.icon}>{cfg.icon}</Text>
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             4,
    paddingHorizontal: 10,
    paddingVertical:   4,
    borderRadius:    20,
  },
  icon:  { fontSize: 10 },
  label: { fontSize: 10, fontWeight: '800' },
});

export default StatusChip;