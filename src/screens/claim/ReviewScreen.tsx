import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import useTheme from '../../theme/useTheme';
import { ClaimFormData, CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import { CapturedPhoto, ANGLE_GUIDES } from '../../services/camera.service';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';
import GradientHeader from '../../components/layout/GradientHeader';
import { showToast } from '../../components/ui/Toast';
interface Props {
  form:       ClaimFormData;
  photos:     CapturedPhoto[];
  onSubmit:   () => Promise<void>;
  onBack:     () => void;
  isLoading:  boolean;
}

const ReviewScreen: React.FC<Props> = ({
  form, photos, onSubmit, onBack, isLoading,
}) => {
  const { theme } = useTheme();
  const cfg = CLAIM_TYPE_CONFIG[form.claimType as ClaimType];

  const handleSubmit = async () => {
  Alert.alert(
    'Soumettre le constat',
    'Confirmez-vous la création de ce constat ? Il sera enregistré comme brouillon.',
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Confirmer',
        onPress: async () => {
          await onSubmit();
          showToast.success('Constat soumis ✅', 'Votre constat a été enregistré');
        },
      },
    ]
  );
};

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ETAPE 4 / 4</Text>
        <Text style={styles.headerTitle}>Récapitulatif</Text>
        <Text style={styles.headerSub}>Vérifiez avant de soumettre</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '100%' }]} />
        </View>
      </GradientHeader>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >

        {/* Claim type banner */}
        <View style={[
          styles.typeBanner,
          {
            backgroundColor: (cfg?.color ?? '#6C63FF') + '15',
            borderColor:     (cfg?.color ?? '#6C63FF') + '40',
          },
        ]}>
          <Text style={styles.typeBannerIcon}>{cfg?.icon ?? '📋'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.typeBannerTitle, { color: theme.text1 }]}>
              {form.title}
            </Text>
            <Text style={[styles.typeBannerSub, { color: theme.text2 }]}>
              {cfg?.label ?? form.claimType} · {form.date} à {form.time}
            </Text>
          </View>
        </View>

        {/* Section — Informations */}
        <SectionCard title="Informations générales" icon="📋" theme={theme}>
          <InfoRow label="Titre"       value={form.title}             theme={theme} />
          <InfoRow label="Type"        value={cfg?.label ?? '—'}      theme={theme} />
          <InfoRow label="Date"        value={form.date}              theme={theme} />
          <InfoRow label="Heure"       value={form.time || '—'}       theme={theme} />
          {form.description ? (
            <InfoRow label="Description" value={form.description}     theme={theme} />
          ) : null}
        </SectionCard>

        {/* Section — Localisation */}
        <SectionCard title="Localisation" icon="📍" theme={theme}>
          <InfoRow
            label="Adresse"
            value={form.address || 'Non renseignée'}
            theme={theme}
          />
          {form.city ? (
            <InfoRow label="Ville" value={form.city} theme={theme} />
          ) : null}
          {form.latitude && form.longitude ? (
            <InfoRow
              label="GPS"
              value={`${form.latitude.toFixed(4)}, ${form.longitude.toFixed(4)}`}
              theme={theme}
            />
          ) : null}
        </SectionCard>

        {/* Section — Photos */}
        <SectionCard title={`Photos (${photos.length})`} icon="📸" theme={theme}>
          {photos.length === 0 ? (
            <Text style={[styles.noPhotos, { color: theme.text3 }]}>
              Aucune photo ajoutée
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.photoRow}
            >
              {photos.map((photo, i) => (
                <View key={i} style={styles.photoWrap}>
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.photoThumb}
                    resizeMode="cover"
                  />
                  <View style={styles.photoAngleBadge}>
                    <Text style={styles.photoAngleText}>
                      {ANGLE_GUIDES[photo.angle].icon}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </SectionCard>

        {/* Section — Autres parties */}
        {(form.otherDriver || form.otherPlate || form.otherInsurer) ? (
          <SectionCard title="Autres parties" icon="👤" theme={theme}>
            {form.otherDriver  ? <InfoRow label="Conducteur"  value={form.otherDriver}  theme={theme} /> : null}
            {form.otherPlate   ? <InfoRow label="Plaque"      value={form.otherPlate}   theme={theme} /> : null}
            {form.otherInsurer ? <InfoRow label="Assureur"    value={form.otherInsurer} theme={theme} /> : null}
            {form.witnesses    ? <InfoRow label="Témoins"     value={form.witnesses}    theme={theme} /> : null}
          </SectionCard>
        ) : null}

        {/* Summary badge */}
        <View style={[styles.summaryBadge, { backgroundColor: 'rgba(0,229,160,.08)', borderColor: 'rgba(0,229,160,.2)' }]}>
          <Text style={styles.summaryIcon}>✅</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.summaryTitle, { color: theme.text1 }]}>
              Prêt à soumettre
            </Text>
            <Text style={[styles.summarySub, { color: theme.text2 }]}>
              {photos.length} photo{photos.length > 1 ? 's' : ''} · Statut : Brouillon
            </Text>
          </View>
        </View>

        {/* Actions */}
        {isLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#6C63FF" size="large" />
            <Text style={[styles.loadingText, { color: theme.text2 }]}>
              Création du constat...
            </Text>
          </View>
        ) : (
          <>
            <PrimaryButton
              label="✅ Soumettre le constat"
              onPress={handleSubmit}
            />
            <OutlineButton
              label="← Modifier"
              onPress={onBack}
            />
          </>
        )}

      </ScrollView>
    </View>
  );
};

// ── Sub-components ──

const SectionCard = ({
  title, icon, theme, children,
}: {
  title: string; icon: string; theme: any; children: React.ReactNode;
}) => (
  <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionIcon}>{icon}</Text>
      <Text style={[styles.sectionTitle, { color: theme.text1 }]}>{title}</Text>
    </View>
    <View style={styles.sectionBody}>{children}</View>
  </View>
);

const InfoRow = ({
  label, value, theme,
}: {
  label: string; value: string; theme: any;
}) => (
  <View style={styles.infoRow}>
    <Text style={[styles.infoLabel, { color: theme.text3 }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: theme.text1 }]} numberOfLines={3}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  root:    { flex: 1 },
  backBtn: { marginBottom: 8 },
  backText:{ color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:   { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 12 },
  progressBar: { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill:{ height: 3, backgroundColor: '#00E5A0', borderRadius: 2 },

  body: { padding: 20, gap: 14, paddingBottom: 40 },

  typeBanner:      { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 16 },
  typeBannerIcon:  { fontSize: 32 },
  typeBannerTitle: { fontSize: 15, fontWeight: '800' },
  typeBannerSub:   { fontSize: 12, marginTop: 2 },

  sectionCard:   { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, paddingBottom: 10 },
  sectionIcon:   { fontSize: 16 },
  sectionTitle:  { fontSize: 13, fontWeight: '800' },
  sectionBody:   { paddingHorizontal: 14, paddingBottom: 14, gap: 10 },

  infoRow:   { flexDirection: 'row', gap: 10 },
  infoLabel: { fontSize: 11, fontWeight: '700', width: 90, flexShrink: 0, paddingTop: 1 },
  infoValue: { fontSize: 12, flex: 1, lineHeight: 18 },

  photoRow:        { gap: 8 },
  photoWrap:       { marginRight: 10, position: 'relative' },
  photoThumb:      { width: 90, height: 90, borderRadius: 10 },
  photoAngleBadge: { position: 'absolute', bottom: 4, right: 4, backgroundColor: 'rgba(0,0,0,.5)', borderRadius: 10, padding: 3 },
  photoAngleText:  { fontSize: 12 },
  noPhotos:        { fontSize: 12, fontStyle: 'italic' },

  summaryBadge: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 16 },
  summaryIcon:  { fontSize: 24 },
  summaryTitle: { fontSize: 14, fontWeight: '800' },
  summarySub:   { fontSize: 12, marginTop: 2 },

  loadingRow:  { alignItems: 'center', gap: 12, paddingVertical: 20 },
  loadingText: { fontSize: 13, fontWeight: '600' },
});

export default ReviewScreen;