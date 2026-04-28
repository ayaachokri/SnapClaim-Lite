import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Image, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore }       from '../../store/claimStore';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';
import { ANGLE_GUIDES }        from '../../services/camera.service';
import { claimsService }       from '../../services/claims.service';
import { photosService }       from '../../services/photos.service';
import useTheme                from '../../theme/useTheme';
import GradientHeader          from '../../components/layout/GradientHeader';
import PrimaryButton           from '../../components/ui/PrimaryButton';
import OutlineButton           from '../../components/ui/OutlineButton';
import { supabase }            from '../../lib/supabase';
import { pdfService }          from '../../lib/pdf';
import { showToast }           from '../../components/ui/Toast';
import { useTranslation }      from 'react-i18next';
import { decode }              from 'base64-arraybuffer';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step4_Review'>;

const Step4_ReviewScreen = () => {
  const { theme }   = useTheme();
  const { t }       = useTranslation();
  const navigation  = useNavigation<Nav>();
  const { form, photos, signatureUri, resetClaim } = useClaimStore();

  const [loading,    setLoading]    = useState(false);
  const [claimId,    setClaimId]    = useState<string | null>(null);
  const [submitted,  setSubmitted]  = useState(false);
  const [pdfUrl,     setPdfUrl]     = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  const cfg = form.claimType
    ? CLAIM_TYPE_CONFIG[form.claimType as ClaimType]
    : null;

  const handleSubmit = () => {
    if (submitted) return;
    Alert.alert(
      'Soumettre le constat',
      'Confirmez-vous la creation de ce constat ?',
      [
        { text: 'Annuler',   style: 'cancel' },
        { text: 'Confirmer', onPress: doSubmit },
      ]
    );
  };

  const doSubmit = async () => {
    setLoading(true);
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) { showToast.error('Utilisateur non connecte.'); return; }

      console.log('=== SUBMIT START ===');
      console.log('Photos:', photos.length);
      console.log('Signature:', signatureUri ? 'EXISTS length:' + signatureUri.length : 'NULL');

      // ── Step 1 : Create claim ──────────────────────────────────────────
      const claim = await claimsService.createClaim(form, currentUser.id);
      console.log('Claim created:', claim.id);
      setClaimId(claim.id);

      // ── Step 2 : Upload photos ─────────────────────────────────────────
      if (photos.length > 0) {
        console.log('Uploading photos...');
        try {
          showToast.info(`Upload de ${photos.length} photo(s)...`);
          const uploadedPhotos = await photosService.uploadMultiple(
            photos, claim.id, currentUser.id,
          );
          console.log('Photos uploaded:', uploadedPhotos.length);
          await claimsService.savePhotos(claim.id, currentUser.id, uploadedPhotos);
          console.log('Photos saved!');
        } catch (photoErr: any) {
          console.error('PHOTO ERROR:', photoErr?.message);
        }
      } else {
        console.log('No photos to upload');
      }

      // ── Step 3 : Upload signature ──────────────────────────────────────
      if (signatureUri) {
        console.log('Uploading signature...');
        try {
          const base64Data = signatureUri.replace(/^data:image\/png;base64,/, '');
          console.log('Base64 length:', base64Data.length);
          const sigPath = `${currentUser.id}/${claim.id}/signature.png`;

          const { error: sigUploadErr } = await supabase.storage
            .from('signatures')
            .upload(sigPath, decode(base64Data), {
              contentType: 'image/png',
              upsert:      true,
            });

          if (sigUploadErr) {
            console.error('SIG UPLOAD ERROR:', sigUploadErr.message);
          } else {
            console.log('Signature uploaded!');
            const { data: sigUrlData } = supabase.storage
              .from('signatures')
              .getPublicUrl(sigPath);

            const { error: insertErr } = await supabase.from('signatures').insert({
              claim_id:      claim.id,
              user_id:       currentUser.id,
              signature_url: sigUrlData.publicUrl,
              signed_at:     new Date().toISOString(),
            });

            if (insertErr) {
              console.error('SIG INSERT ERROR:', insertErr.message);
            } else {
              console.log('Signature saved to DB!');
              await claimsService.updateClaim(claim.id, { status: 'signed' });
              console.log('Status updated to signed!');
            }
          }
        } catch (sigErr: any) {
          console.error('SIG CATCH ERROR:', sigErr?.message);
        }
      } else {
        console.log('No signature to upload');
      }

      setSubmitted(true);
      showToast.success('Constat enregistre !', '✅ Soumis');

    } catch (err: any) {
      console.error('SUBMIT ERROR:', err?.message);
      showToast.error(err?.message ?? 'Impossible de creer le constat.');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePDF = async () => {
    if (!claimId) { showToast.info('Soumettez d\'abord le constat.'); return; }
    setPdfLoading(true);
    try {
      const url = await pdfService.generatePDF(claimId);
      if (url) {
        setPdfUrl(url);
        showToast.success('PDF genere avec succes !', '✅ PDF Pret');
      }
    } catch (err: any) {
      showToast.error(err?.message ?? 'Impossible de generer le PDF.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleOpenPDF = async () => {
    if (!pdfUrl) return;
    try {
      await pdfService.openPDF(pdfUrl);
    } catch {
      showToast.error('Impossible d\'ouvrir le PDF.');
    }
  };

  const handleDownloadPDF = async () => {
    if (!pdfUrl) return;
    try {
      await pdfService.downloadPDF(pdfUrl, form.title || 'constat');
      showToast.success('PDF sauvegarde dans Telechargements', '⬇️ Telecharge');
    } catch {
      showToast.error('Impossible de telecharger le PDF.');
    }
  };

  const handleSendEmail = () => {
    if (!pdfUrl || !claimId) return;
    Alert.prompt(
      'Envoyer par email',
      'Entrez l\'adresse email du destinataire :',
      async (email) => {
        if (!email || !email.includes('@')) {
          showToast.error('Email invalide.');
          return;
        }
        try {
          const { error } = await supabase.functions.invoke('send-email', {
            body: { claimId, recipientEmail: email, pdfUrl },
          });
          if (error) throw error;
          showToast.success(`PDF envoye a ${email}`, '📧 Email envoye');
        } catch {
          showToast.error('Impossible d\'envoyer l\'email.');
        }
      },
      'plain-text',
    );
  };

  const handleFinish = () => {
    Alert.alert(
      'Terminer',
      'Voulez-vous terminer et revenir au tableau de bord ?',
      [
        { text: 'Rester',   style: 'cancel' },
        { text: 'Terminer', onPress: () => {
          resetClaim();
          navigation.navigate('Step1_Photo');
        }},
      ]
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ETAPE 4 / 4</Text>
        <Text style={styles.headerTitle}>Recapitulatif</Text>
        <Text style={styles.headerSub}>Verifiez les elements avant soumission</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '100%' }]} />
        </View>
      </GradientHeader>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {submitted && !pdfUrl && (
          <View style={[styles.banner, { backgroundColor: 'rgba(0,229,160,.08)', borderColor: 'rgba(0,229,160,.25)' }]}>
            <Text style={styles.bannerIcon}>✅</Text>
            <Text style={[styles.bannerText, { color: '#00E5A0' }]}>
              Constat soumis ! Generez maintenant le PDF officiel.
            </Text>
          </View>
        )}

        {pdfUrl && (
          <View style={[styles.banner, { backgroundColor: 'rgba(79,70,229,.08)', borderColor: 'rgba(79,70,229,.25)' }]}>
            <Text style={styles.bannerIcon}>📄</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerText, { color: '#4F46E5' }]}>PDF officiel pret !</Text>
              <Text style={[styles.bannerSub, { color: theme.text3 }]}>
                Utilisez les boutons ci-dessous pour le consulter ou le partager.
              </Text>
            </View>
          </View>
        )}

        {cfg && (
          <View style={[styles.typeBanner, {
            backgroundColor: cfg.color + '15',
            borderColor:     cfg.color + '40',
          }]}>
            <Text style={styles.typeBannerIcon}>{cfg.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.typeBannerTitle, { color: theme.text1 }]}>{form.title}</Text>
              <Text style={[styles.typeBannerSub, { color: theme.text2 }]}>
                {cfg.label} · {form.date} a {form.time}
              </Text>
            </View>
          </View>
        )}

        <SectionCard title="Informations" icon="📋" theme={theme}>
          <InfoRow label="Titre"       value={form.title   || '—'} theme={theme} />
          <InfoRow label="Type"        value={cfg?.label   || '—'} theme={theme} />
          <InfoRow label="Date"        value={form.date    || '—'} theme={theme} />
          <InfoRow label="Heure"       value={form.time    || '—'} theme={theme} />
          {form.description ? <InfoRow label="Description" value={form.description} theme={theme} /> : null}
        </SectionCard>

        <SectionCard title="Localisation" icon="📍" theme={theme}>
          <InfoRow label="Adresse" value={form.address || 'Non renseignee'} theme={theme} />
          {form.city ? <InfoRow label="Ville" value={form.city} theme={theme} /> : null}
          {form.latitude ? (
            <InfoRow label="GPS" value={`${form.latitude?.toFixed(4)}, ${form.longitude?.toFixed(4)}`} theme={theme} />
          ) : null}
        </SectionCard>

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

        <SectionCard title="Signature" icon="✍️" theme={theme}>
          {signatureUri ? (
            <View style={styles.signatureWrap}>
              <Image source={{ uri: signatureUri }} style={styles.signatureImg} resizeMode="contain" />
              <Text style={[styles.signedText, { color: '#00E5A0' }]}>✅ Signe</Text>
            </View>
          ) : (
            <Text style={[styles.empty, { color: '#FF4D6D' }]}>Signature manquante</Text>
          )}
        </SectionCard>

        {(form.otherDriver || form.otherPlate || form.otherInsurer) ? (
          <SectionCard title="Autres parties" icon="👤" theme={theme}>
            {form.otherDriver  ? <InfoRow label="Conducteur" value={form.otherDriver}  theme={theme} /> : null}
            {form.otherPlate   ? <InfoRow label="Plaque"     value={form.otherPlate}   theme={theme} /> : null}
            {form.otherInsurer ? <InfoRow label="Assureur"   value={form.otherInsurer} theme={theme} /> : null}
            {form.witnesses    ? <InfoRow label="Temoins"    value={form.witnesses}    theme={theme} /> : null}
          </SectionCard>
        ) : null}

        {!submitted && (
          <PrimaryButton
            label="Soumettre le constat"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
          />
        )}

        {submitted && !pdfUrl && (
          <TouchableOpacity
            style={[styles.generateBtn, {
              borderColor:     '#4F46E5',
              backgroundColor: 'rgba(79,70,229,0.10)',
            }]}
            onPress={handleGeneratePDF}
            disabled={pdfLoading}
            activeOpacity={0.85}
          >
            {pdfLoading ? (
              <View style={styles.pdfLoadingRow}>
                <ActivityIndicator size="small" color="#4F46E5" />
                <Text style={[styles.generateBtnText, { color: '#4F46E5' }]}>
                  Generation en cours...
                </Text>
              </View>
            ) : (
              <Text style={[styles.generateBtnText, { color: '#4F46E5' }]}>
                Generer le PDF officiel
              </Text>
            )}
          </TouchableOpacity>
        )}

        {pdfUrl && (
          <View style={styles.pdfActionsContainer}>
            <Text style={[styles.pdfActionsTitle, { color: theme.text1 }]}>
              PDF Officiel Pret
            </Text>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: 'rgba(79,70,229,0.10)', borderColor: '#4F46E5' }]}
              onPress={handleOpenPDF}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnIcon}>👁️</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionBtnTitle, { color: '#4F46E5' }]}>Voir le PDF</Text>
                <Text style={[styles.actionBtnSub, { color: theme.text3 }]}>Ouvrir avec le lecteur PDF</Text>
              </View>
              <Text style={[styles.actionArrow, { color: '#4F46E5' }]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: 'rgba(16,185,129,0.10)', borderColor: '#10B981' }]}
              onPress={handleDownloadPDF}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnIcon}>⬇️</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionBtnTitle, { color: '#10B981' }]}>Telecharger</Text>
                <Text style={[styles.actionBtnSub, { color: theme.text3 }]}>Sauvegarder dans Telechargements</Text>
              </View>
              <Text style={[styles.actionArrow, { color: '#10B981' }]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: 'rgba(99,102,241,0.10)', borderColor: '#6366F1' }]}
              onPress={handleSendEmail}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnIcon}>📧</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionBtnTitle, { color: '#6366F1' }]}>Envoyer par email</Text>
                <Text style={[styles.actionBtnSub, { color: theme.text3 }]}>Transmettre a votre assureur</Text>
              </View>
              <Text style={[styles.actionArrow, { color: '#6366F1' }]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: 'rgba(245,158,11,0.10)', borderColor: '#F59E0B' }]}
              onPress={handleFinish}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnIcon}>🏠</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionBtnTitle, { color: '#F59E0B' }]}>Terminer</Text>
                <Text style={[styles.actionBtnSub, { color: theme.text3 }]}>Retourner au tableau de bord</Text>
              </View>
              <Text style={[styles.actionArrow, { color: '#F59E0B' }]}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        {!pdfUrl && (
          <OutlineButton label="Modifier" onPress={() => navigation.goBack()} />
        )}

      </ScrollView>
    </View>
  );
};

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
  backBtn: { marginBottom: 8, alignSelf: 'flex-start' },
  backText:{ color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:    { fontSize: 10, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4, textTransform: 'uppercase' },
  headerTitle:  { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:    { fontSize: 12, color: 'rgba(255,255,255,.7)', marginBottom: 12 },
  progressBar:  { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill: { height: 3, backgroundColor: '#00E5A0', borderRadius: 2 },
  body: { padding: 20, paddingBottom: 60 },

  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 14,
  },
  bannerIcon: { fontSize: 22 },
  bannerText: { fontSize: 13, fontWeight: '700', flex: 1 },
  bannerSub:  { fontSize: 11, marginTop: 2 },

  typeBanner:      { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 14 },
  typeBannerIcon:  { fontSize: 32 },
  typeBannerTitle: { fontSize: 15, fontWeight: '800' },
  typeBannerSub:   { fontSize: 12, marginTop: 2 },

  card:       { borderRadius: 14, borderWidth: 1, overflow: 'hidden', marginBottom: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, paddingBottom: 10 },
  cardIcon:   { fontSize: 16 },
  cardTitle:  { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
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

  generateBtn: {
    height: 54, borderRadius: 14, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  generateBtnText: { fontSize: 15, fontWeight: '800' },
  pdfLoadingRow:   { flexDirection: 'row', alignItems: 'center', gap: 10 },

  pdfActionsContainer: { gap: 10, marginBottom: 16 },
  pdfActionsTitle: {
    fontSize: 13, fontWeight: '800',
    textTransform: 'uppercase', letterSpacing: 1.2,
    marginBottom: 4,
  },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 14, borderWidth: 1.5, padding: 14,
  },
  actionBtnIcon:  { fontSize: 22 },
  actionBtnTitle: { fontSize: 14, fontWeight: '700' },
  actionBtnSub:   { fontSize: 11, marginTop: 2 },
  actionArrow:    { fontSize: 22 },
});

export default Step4_ReviewScreen;