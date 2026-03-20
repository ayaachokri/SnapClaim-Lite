import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Image,
} from 'react-native';
import { supabase } from '../../lib/supabase';
import { CLAIM_TYPE_CONFIG, ClaimType } from '../../types/claim.types';

interface Props {
  shareToken: string;
  onClose:    () => void;
}

const SharedClaimScreen: React.FC<Props> = ({ shareToken, onClose }) => {
  const [claim,    setClaim]    = useState<any>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  useEffect(() => {
    fetchSharedClaim();
  }, [shareToken]);

  const fetchSharedClaim = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('claims')
        .select('*, photos:claim_photos(*), signatures(*)')
        .eq('share_token', shareToken)
        .single();

      if (error || !data) {
        setError('Constat introuvable ou lien expiré');
        return;
      }
      setClaim(data);
    } catch {
      setError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: '#0D0B1E' }]}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Chargement du constat...</Text>
      </View>
    );
  }

  if (error || !claim) {
    return (
      <View style={[styles.center, { backgroundColor: '#0D0B1E' }]}>
        <Text style={styles.errorIcon}>🔗</Text>
        <Text style={styles.errorTitle}>Lien invalide</Text>
        <Text style={styles.errorSub}>{error}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={onClose}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cfg = CLAIM_TYPE_CONFIG[claim.claim_type as ClaimType];

  return (
    <View style={[styles.root, { backgroundColor: '#0D0B1E' }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerBg} />
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeTxt}>← Fermer</Text>
          </TouchableOpacity>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>CONSTAT PARTAGÉ</Text>
          </View>
          <Text style={styles.headerTitle}>{claim.title}</Text>
          <Text style={styles.headerMeta}>
            {claim.date} · {claim.city ?? claim.address ?? ''}
          </Text>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {cfg?.icon} {cfg?.label ?? claim.claim_type}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >

        {/* Info section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>INFORMATIONS</Text>
          <InfoRow label="Type"    value={cfg?.label ?? claim.claim_type} />
          <InfoRow label="Date"    value={claim.date} />
          <InfoRow label="Heure"   value={claim.time ?? '—'} />
          <InfoRow label="Adresse" value={claim.address || 'Non renseignée'} />
          {claim.city ? <InfoRow label="Ville" value={claim.city} /> : null}
          {claim.description ? <InfoRow label="Description" value={claim.description} /> : null}
        </View>

        {/* Photos */}
        {claim.photos && claim.photos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PHOTOS ({claim.photos.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {claim.photos.map((photo: any, i: number) => (
                <Image
                  key={i}
                  source={{ uri: photo.photo_url }}
                  style={styles.photoThumb}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Signature */}
        {claim.signatures && claim.signatures.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>SIGNATURE</Text>
            <View style={styles.signedBadge}>
              <Text style={styles.signedText}>
                ✅ Signé le {new Date(claim.signatures[0].signed_at).toLocaleDateString('fr-FR')}
              </Text>
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Constat généré par SnapClaim Lite
          </Text>
          <Text style={styles.footerSub}>
            Référence : {claim.id.slice(0, 8)}...
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  root:   { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },

  loadingText: { color: '#8E89C0', fontSize: 13, fontWeight: '600', marginTop: 8 },
  errorIcon:   { fontSize: 48 },
  errorTitle:  { fontSize: 20, fontWeight: '800', color: '#F0EEFF' },
  errorSub:    { fontSize: 13, color: '#8E89C0', textAlign: 'center' },
  backBtn:     { backgroundColor: '#6C63FF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 8 },
  backBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  header:        { position: 'relative', overflow: 'hidden', paddingBottom: 20 },
  headerBg:      { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#1A0A3E' },
  headerContent: { padding: 20, paddingTop: 52, gap: 6, position: 'relative', zIndex: 1 },
  closeBtn:      { marginBottom: 8 },
  closeTxt:      { color: 'rgba(255,255,255,.6)', fontSize: 13, fontWeight: '600' },
  headerBadge:   { alignSelf: 'flex-start', backgroundColor: 'rgba(108,99,255,.3)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  headerBadgeText: { color: '#A89FFF', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  headerTitle:   { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerMeta:    { fontSize: 12, color: 'rgba(255,255,255,.6)' },
  typeBadge:     { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,.1)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, marginTop: 4 },
  typeBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  body: { padding: 20, gap: 20, paddingBottom: 60 },

  section:      { gap: 10 },
  sectionTitle: { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: '#4A4672', textTransform: 'uppercase' },

  infoRow:   { flexDirection: 'row', gap: 12, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(108,99,255,.1)' },
  infoLabel: { fontSize: 11, fontWeight: '700', color: '#4A4672', width: 80 },
  infoValue: { fontSize: 12, color: '#F0EEFF', flex: 1 },

  photoThumb:  { width: 100, height: 100, borderRadius: 10, marginRight: 10 },

  signedBadge: { backgroundColor: 'rgba(0,229,160,.1)', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: 'rgba(0,229,160,.2)' },
  signedText:  { color: '#00E5A0', fontSize: 13, fontWeight: '700' },

  footer:    { alignItems: 'center', gap: 4, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(108,99,255,.1)' },
  footerText:{ fontSize: 11, color: '#4A4672' },
  footerSub: { fontSize: 10, color: '#2E2B52' },
});

export default SharedClaimScreen;