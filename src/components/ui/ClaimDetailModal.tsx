import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  ActivityIndicator,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { Claim } from '../../services/claims.service';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import StatusChip      from './StatusChip';
import PrimaryButton   from './PrimaryButton';
import OutlineButton   from './OutlineButton';
import PDFViewerScreen from '../../screens/claim/PDFViewerScreen';
import { usePDF }      from '../../hooks/usePDF';
import { useAuthStore } from '../../store/authStore';
import { showToast } from '../ui/Toast';

const { height: SH } = Dimensions.get('window');

interface Props {
  claim:    Claim | null;
  visible:  boolean;
  onClose:  () => void;
  onDelete: (id: string) => void;
  onShare:  (claim: Claim) => void;
}

const ClaimDetailModal: React.FC<Props> = ({
  claim, visible, onClose, onDelete, onShare,
}) => {
  const { theme }                     = useTheme();
  const { user }                      = useAuthStore();
  const { isGenerating, generatePDF } = usePDF();
  const [pdfHtml,  setPdfHtml]        = useState<string | null>(null);
  const [showPDF,  setShowPDF]        = useState(false);

  if (!claim) return null;

  const cfg = CLAIM_TYPE_CONFIG[claim.claim_type as ClaimType];

  const handleViewPDF = async () => {
    if (!claim || !user) return;
    const { supabase } = require('../../lib/supabase');
    const { data } = await supabase.functions.invoke('generate-pdf', {
      body: { claimId: claim.id, userId: user.id },
    });
    if (data?.html) {
      setPdfHtml(data.html);
      setShowPDF(true);
    }
  };

  if (showPDF && pdfHtml) {
    return (
      <PDFViewerScreen
        html={pdfHtml}
        title={claim.title}
        onClose={() => setShowPDF(false)}
        onShare={() => {
          setShowPDF(false);
          onShare(claim);
        }}
      />
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.root, { backgroundColor: theme.bg }]}>

        {/* Handle bar */}
        <View style={styles.handleWrap}>
          <View style={[styles.handle, { backgroundColor: theme.border }]} />
        </View>

        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
          <View style={styles.headerTop}>
            <View style={[styles.typeIcon, { backgroundColor: (cfg?.color ?? '#6C63FF') + '20' }]}>
              <Text style={{ fontSize: 28 }}>{cfg?.icon ?? '📋'}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.title, { color: theme.text1 }]} numberOfLines={2}>
                {claim.title}
              </Text>
              <StatusChip variant={claim.status} />
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={[styles.closeBtnText, { color: theme.text2 }]}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >

          {/* Info rows */}
          <View style={[styles.infoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <InfoRow icon="📅" label="Date"    value={`${claim.date} à ${claim.time ?? '--:--'}`} theme={theme} />
            <InfoRow icon="💥" label="Type"    value={cfg?.label ?? claim.claim_type}              theme={theme} />
            <InfoRow icon="📍" label="Adresse" value={claim.address || 'Non renseignée'}           theme={theme} />
            {claim.city ? (
              <InfoRow icon="🏙️" label="Ville" value={claim.city} theme={theme} />
            ) : null}
            {claim.latitude && claim.longitude ? (
              <InfoRow
                icon="🌐"
                label="Coordonnées"
                value={`${claim.latitude.toFixed(4)}, ${claim.longitude.toFixed(4)}`}
                theme={theme}
              />
            ) : null}
          </View>

          {/* Description */}
          {claim.description ? (
            <View style={[styles.infoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionLabel, { color: theme.text3 }]}>DESCRIPTION</Text>
              <Text style={[styles.description, { color: theme.text2 }]}>
                {claim.description}
              </Text>
            </View>
          ) : null}

          {/* Photos */}
          {claim.photos && claim.photos.length > 0 ? (
            <View style={styles.photosSection}>
              <Text style={[styles.sectionLabel, { color: theme.text3 }]}>
                PHOTOS ({claim.photos.length})
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosRow}>
                {claim.photos.map((photo, i) => (
                  <Image
                    key={i}
                    source={{ uri: photo.photo_url }}
                    style={styles.photoThumb}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Metadata */}
          <View style={[styles.infoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionLabel, { color: theme.text3 }]}>INFORMATIONS</Text>
            <InfoRow icon="🆔" label="ID"      value={claim.id.slice(0, 8) + '...'}                           theme={theme} />
            <InfoRow icon="📅" label="Créé le" value={new Date(claim.created_at).toLocaleDateString('fr-FR')} theme={theme} />
            <InfoRow icon="🔄" label="Modifié" value={new Date(claim.updated_at).toLocaleDateString('fr-FR')} theme={theme} />
          </View>

          {/* Actions */}
          <PrimaryButton
            label={isGenerating ? 'Génération...' : '📄 Voir le constat PDF'}
            onPress={handleViewPDF}
            loading={isGenerating}
          />
          <PrimaryButton
            label="📤 Partager ce constat"
            onPress={() => onShare(claim)}
          />
          <OutlineButton
            label="🗑️ Supprimer"
            onPress={() => {
              onDelete(claim.id);
              onClose();
              showToast.success('Supprimé 🗑️', 'Constat supprimé avec succès');
            }}
          />

        </ScrollView>
      </View>
    </Modal>
  );
};

const InfoRow = ({
  icon, label, value, theme,
}: {
  icon: string; label: string; value: string; theme: any;
}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoIcon}>{icon}</Text>
    <Text style={[styles.infoLabel, { color: theme.text3 }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: theme.text1 }]} numberOfLines={2}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  root:       { flex: 1 },
  handleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  handle:     { width: 36, height: 4, borderRadius: 2 },

  header:    { padding: 16, paddingBottom: 16, borderBottomWidth: 1 },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  typeIcon:  { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  title:     { fontSize: 16, fontWeight: '800', lineHeight: 22, flex: 1 },
  closeBtn:  { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  closeBtnText: { fontSize: 16, fontWeight: '600' },

  body:         { padding: 16, gap: 14, paddingBottom: 60 },
  sectionLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 },

  infoCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  infoRow:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoIcon: { fontSize: 14, width: 20, textAlign: 'center' },
  infoLabel:{ fontSize: 11, fontWeight: '700', width: 80, flexShrink: 0 },
  infoValue:{ fontSize: 12, flex: 1 },

  description: { fontSize: 13, lineHeight: 20 },

  photosSection: { gap: 8 },
  photosRow:     { gap: 8 },
  photoThumb:    { width: 100, height: 100, borderRadius: 10, marginRight: 8 },
});

export default ClaimDetailModal;