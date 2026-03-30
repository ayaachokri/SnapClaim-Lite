// src/screens/claim/Step3_SignScreen.tsx
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import SignatureCanvas from 'react-native-signature-canvas';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step3_Sign'>;

const Step3_SignScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { setSignature } = useClaimStore();

  const signatureRef = useRef<any>(null);
  const [signed,    setSigned]    = useState(false);
  const [loading,   setLoading]   = useState(false);

  // ── Called when user finishes signing ─────────────────────────────────────
  const handleSignature = (signature: string) => {
    setSignature(signature);
    setSigned(true);
  };

  // ── Clear the canvas ──────────────────────────────────────────────────────
  const handleClear = () => {
    signatureRef.current?.clearSignature();
    setSignature(null);
    setSigned(false);
  };

  // ── Confirm and go to review ──────────────────────────────────────────────
  const handleConfirm = () => {
    if (!signed) {
      Alert.alert('Signature requise', 'Veuillez signer avant de continuer.');
      return;
    }
    signatureRef.current?.readSignature();
    navigation.navigate('Step4_Review');
  };

  const webStyle = `
    .m-signature-pad {
      border: none;
      box-shadow: none;
    }
    .m-signature-pad--body {
      border: none;
    }
    .m-signature-pad--footer {
      display: none;
    }
    body {
      background: ${theme.surface};
    }
  `;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ÉTAPE 3 / 4</Text>
        <Text style={styles.headerTitle}>✍️ Signature</Text>
        <Text style={styles.headerSub}>Signez pour confirmer les informations</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '75%' }]} />
        </View>
      </GradientHeader>

      <View style={styles.body}>

        {/* ── Instruction ── */}
        <Text style={[styles.instruction, { color: theme.text2 }]}>
          Dessinez votre signature dans le cadre ci-dessous
        </Text>

        {/* ── Signature canvas ── */}
        <View style={[
          styles.canvasWrap,
          { backgroundColor: theme.surface, borderColor: signed ? '#00E5A0' : theme.border }
        ]}>
          <SignatureCanvas
            ref={signatureRef}
            onOK={handleSignature}
            onEmpty={() => setSigned(false)}
            descriptionText=""
            clearText="Effacer"
            confirmText="Confirmer"
            webStyle={webStyle}
            autoClear={false}
            imageType="image/png"
            backgroundColor={theme.surface}
            penColor={theme.text1}
            style={styles.canvas}
          />

          {/* Placeholder text when empty */}
          {!signed && (
            <View style={styles.placeholder} pointerEvents="none">
              <Text style={styles.placeholderText}>✍️ Signez ici...</Text>
            </View>
          )}

          {/* Signed indicator */}
          {signed && (
            <View style={styles.signedBadge}>
              <Text style={styles.signedBadgeText}>✅ Signé</Text>
            </View>
          )}
        </View>

        {/* ── Actions ── */}
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.clearBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
            onPress={handleClear}
            activeOpacity={0.7}>
            <Text style={[styles.clearBtnText, { color: '#FF4D6D' }]}>🗑️ Effacer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.readBtn, { borderColor: '#6C63FF', backgroundColor: 'rgba(108,99,255,0.1)' }]}
            onPress={() => signatureRef.current?.readSignature()}
            activeOpacity={0.7}>
            <Text style={[styles.clearBtnText, { color: '#6C63FF' }]}>✓ Valider</Text>
          </TouchableOpacity>
        </View>

        {/* ── Next ── */}
        <PrimaryButton
          label="Continuer → Récapitulatif"
          onPress={handleConfirm}
          disabled={!signed}
          style={{ marginTop: 8 }}
        />

        {!signed && (
          <Text style={[styles.hint, { color: theme.text3 }]}>
            Signez puis appuyez sur "Valider" avant de continuer
          </Text>
        )}

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root:    { flex: 1 },
  backBtn: { marginBottom: 8, alignSelf: 'flex-start' },
  backText:{ color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  stepBadge:    { fontSize: 10, fontWeight: '800', letterSpacing: 2, color: 'rgba(255,255,255,.5)', marginBottom: 4, textTransform: 'uppercase' },
  headerTitle:  { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 2 },
  headerSub:    { fontSize: 12, color: 'rgba(255,255,255,.7)', marginBottom: 12 },
  progressBar:  { height: 3, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 2 },
  progressFill: { height: 3, backgroundColor: '#00E5A0', borderRadius: 2 },

  body: { flex: 1, padding: 20 },

  instruction: { fontSize: 13, textAlign: 'center', marginBottom: 16, lineHeight: 20 },

  canvasWrap: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 16,
  },
  canvas: { flex: 1 },

  placeholder: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontSize: 18, color: 'rgba(150,150,180,0.4)' },

  signedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,229,160,0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  signedBadgeText: { color: '#00E5A0', fontSize: 11, fontWeight: '800' },

  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  clearBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: { fontSize: 14, fontWeight: '700' },

  hint: { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default Step3_SignScreen;