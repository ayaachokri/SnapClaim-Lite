// src/screens/claim/Step4_ReviewScreen.tsx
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import { ANGLE_GUIDES } from '../../services/camera.service';
import { claimsService } from '../../services/claims.service';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';
import { supabase } from '../../lib/supabase';
import { pdfService } from '../../lib/pdf';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step4_Review'>;

const Step4_ReviewScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { form, photos, signatureUri, resetClaim } = useClaimStore();
  const [loading,  setLoading]  = useState(false);
  const [claimId,  setClaimId]  = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const cfg = form.claimType ? CLAIM_TYPE_CONFIG[form.claimType as ClaimType] : null;

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (submitted) return;
    Alert.alert(
      'Soumettre le constat',
      'Confirmez-vous la création de ce constat ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Confirmer', onPress: doSubmit },
      ]
    );
  };

  const doSubmit = async () => {
    setLoading(true);
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        Alert.alert('Erreur', 'Utilisateur non connecté.');
        return;
      }
      const claim = await claimsService.createClaim(form, currentUser.id);
      setClaimId(claim.id);
      setSubmitted(true);
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Impossible de créer le constat.');
    } finally {
      setLoading(false);
    }
  };

  // ── Generate PDF ──────────────────────────────────────────────────────────
  const handleGeneratePDF = async () => {
    if (!claimId) {
      Alert.alert('Info', 'Soumettez d\'abord le constat.');
      return;
    }
    setLoading(true);
    try {
      const url = await pdfService.generatePDF(claimId);
      if (url) {
        Alert.alert(
          '✅ PDF Généré!',
          'Votre PDF a été généré avec succès.',
          [{
            text: 'OK',
            onPress: () => {
              resetClaim();
              navigation.navigate('Step1_Photo');
            }
          }]
        );
      }
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Impossible de générer le PDF.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ÉTAPE 4 / 4</Text>
        <Text style={styles.headerTitle}>👀 Récapitulatif</Text>
        <Text style={styles.headerSub}>Vérifiez avant de soumettre</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '100%' }]} />
        </View>
      </GradientHeader>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}>

        {/* ── Submitted banner ── */}
        {submitted && (
          <View style={[styles.submittedBanner, { backgroundColor: 'rgba(0,229,160,.08)', borderColor: 'rgba(0,229,160,.2)' }]}>
            <Text style={styles.submittedIcon}>✅</Text>
            <Text style={[styles.submittedText, { color: '#00E5A0' }]}>
              Constat soumis ! Générez maintenant le PDF.
            </Text>
          </View>
        )}

        {/* ── Type banner ── */}
        {cfg && (
          <View style={[
            styles.typeBanner,
            { backgroundColor: cfg.color + '15', borderColor: cfg.color + '40' }
          ]}>
            <Text style={styles.typeBannerIcon}>{cfg.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.typeBannerTitle, { color: theme.text1 }]}>{form.title}</Text>
              <Text style={[styles.typeBannerSub, { color: theme.text2 }]}>
                {cfg.label} · {form.date} à {form.time}
              </Text>
            </View>
          </View>
        )}

        {/* ── Informations ── */}
        <SectionCard title="Informations" icon="📋" theme={theme}>
          <InfoRow label="Titre"       value={form.title || '—'}  theme={theme} />
          <InfoRow label="Type"        value={cfg?.label || '—'}  theme={theme} />
          <InfoRow label="Date"        value={form.date || '—'}   theme={theme} />
          <InfoRow label="Heure"       value={form.time || '—'}   theme={theme} />
          {form.description ? <InfoRow label="Description" value={form.description} theme={theme} /> : null}
        </SectionCard>

        {/* ── Localisation ── */}
        <SectionCard title="Localisation" icon="📍" theme={theme}>
          <InfoRow label="Adresse" value={form.address || 'Non renseignée'} theme={theme} />
          {form.city ? <InfoRow label="Ville" value={form.city} theme={theme} /> : null}
        </SectionCard>

        {/* ── Photos ── */}
        <SectionCard title={`Photos (${photos.length})`} icon="📸" theme={theme}>
          {photos.length === 0 ? (
            <Text style={[styles.empty, { color: theme.text3 }]}>Aucune photo</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {photos.map((photo, i) => (
                <View key={i} style={styles.photoWrap}>
                  <Image source={{ uri: photo.uri }} style={styles.photoThumb} resizeMode="cover" />
                  <View style={styles.photoBadge}>
                    <Text style={{ fontSize: 10 }}>{ANGLE_GUIDES[photo.angle].icon}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </SectionCard>

        {/* ── Signature ── */}
        <SectionCard title="Signature" icon="✍️" theme={theme}>
          {signatureUri ? (
            <View style={styles.signatureWrap}>
              <Image source={{ uri: signatureUri }} style={styles.signatureImg} resizeMode="contain" />
              <Text style={[styles.signedText, { color: '#00E5A0' }]}>✅ Signé</Text>
            </View>
          ) : (
            <Text style={[styles.empty, { color: '#FF4D6D' }]}>⚠️ Signature manquante</Text>
          )}
        </SectionCard>

        {/* ── Autres parties ── */}
        {(form.otherDriver || form.otherPlate || form.otherInsurer) ? (
          <SectionCard title="Autres parties" icon="👤" theme={theme}>
            {form.otherDriver  ? <InfoRow label="Conducteur" value={form.otherDriver}  theme={theme} /> : null}
            {form.otherPlate   ? <InfoRow label="Plaque"     value={form.otherPlate}   theme={theme} /> : null}
            {form.otherInsurer ? <InfoRow label="Assureur"   value={form.otherInsurer} theme={theme} /> : null}
            {form.witnesses    ? <InfoRow label="Témoins"    value={form.witnesses}    theme={theme} /> : null}
          </SectionCard>
        ) : null}

        {/* ── Buttons ── */}
        <PrimaryButton
          label={submitted ? '✅ Constat soumis' : '✅ Soumettre le constat'}
          onPress={handleSubmit}
          loading={loading && !submitted}
          disabled={loading || submitted}
        />

        <TouchableOpacity
          style={[
            styles.pdfBtn,
            {
              borderColor:     submitted ? '#6C63FF' : theme.border,
              backgroundColor: submitted ? 'rgba(108,99,255,0.1)' : theme.surface,
              opacity:         submitted ? 1 : 0.4,
            }
          ]}
          onPress={handleGeneratePDF}
          disabled={!submitted || loading}
          activeOpacity={0.85}>
          <Text style={[styles.pdfBtnText, { color: submitted ? '#6C63FF' : theme.text3 }]}>
            📄 Générer le PDF
          </Text>
        </TouchableOpacity>

        <OutlineButton
          label="← Modifier"
          onPress={() => navigation.goBack()}
        />

      </ScrollView>
    </View>
  );
};

// ── Sub-components ────────────────────────────────────────────────────────────
const SectionCard = ({ title, icon, theme, children }: {
  title: string; icon: string; theme: any; children: React.ReactNode;
}) => (
  <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardIcon}>{icon}</Text>
      <Text style={[styles.cardTitle, { color: theme.text1 }]}>{title}</Text>
    </View>
    <View style={styles.cardBody}>{children}</View>
  </View>
);

const InfoRow = ({ label, value, theme }: { label: string; value: string; theme: any }) => (
  <View style={styles.infoRow}>
    <Text style={[styles.infoLabel, { color: theme.text3 }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: theme.text1 }]} numberOfLines={3}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  root:    { flex: 1 },
  backBtn: { marginBottom: 8 },
  backText:{ color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:    { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4 },
  headerTitle:  { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:    { fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 12 },
  progressBar:  { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill: { height: 3, backgroundColor: '#00E5A0', borderRadius: 2 },

  body: { padding: 20, paddingBottom: 40 },

  submittedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  submittedIcon: { fontSize: 20 },
  submittedText: { fontSize: 13, fontWeight: '700', flex: 1 },

  typeBanner:      { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 14 },
  typeBannerIcon:  { fontSize: 32 },
  typeBannerTitle: { fontSize: 15, fontWeight: '800' },
  typeBannerSub:   { fontSize: 12, marginTop: 2 },

  card:       { borderRadius: 14, borderWidth: 1, overflow: 'hidden', marginBottom: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, paddingBottom: 10 },
  cardIcon:   { fontSize: 16 },
  cardTitle:  { fontSize: 13, fontWeight: '800' },
  cardBody:   { paddingHorizontal: 14, paddingBottom: 14, gap: 10 },

  infoRow:   { flexDirection: 'row', gap: 10 },
  infoLabel: { fontSize: 11, fontWeight: '700', width: 90, flexShrink: 0 },
  infoValue: { fontSize: 12, flex: 1, lineHeight: 18 },

  photoWrap:  { marginRight: 10, position: 'relative' },
  photoThumb: { width: 80, height: 80, borderRadius: 10 },
  photoBadge: { position: 'absolute', bottom: 4, left: 4, backgroundColor: 'rgba(0,0,0,.6)', borderRadius: 8, padding: 3 },

  signatureWrap: { alignItems: 'center', gap: 8 },
  signatureImg:  { width: '100%', height: 100, borderRadius: 8 },
  signedText:    { fontSize: 12, fontWeight: '700' },

  empty: { fontSize: 12, fontStyle: 'italic' },

  pdfBtn: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    marginTop: 12,
  },
  pdfBtnText: { fontSize: 15, fontWeight: '700' },
});

export default Step4_ReviewScreen;