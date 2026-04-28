// src/screens/claim/SignatureScreen.tsx
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import SignatureCanvas from 'react-native-signature-canvas';
import { ClaimStackParamList } from '../../types/navigation.types';
import { useClaimStore } from '../../store/claimStore';
import useTheme from '../../theme/useTheme';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';

type Nav = StackNavigationProp<ClaimStackParamList, 'Step3_Sign'>;

const SignatureScreen = () => {
  const { theme }  = useTheme();
  const navigation = useNavigation<Nav>();
  const { setSignature } = useClaimStore();

  const signatureRef = useRef<any>(null);
  const [signed, setSigned] = useState(false);

  const handleSignature = (signature: string) => {
    console.log('Signature received, length:', signature.length);
    setSignature(signature);
    setSigned(true);
  };

  const handleClear = () => {
    signatureRef.current?.clearSignature();
    setSignature(null);
    setSigned(false);
  };

  const handleConfirm = () => {
    if (!signed) {
      Alert.alert('Signature requise', 'Veuillez signer avant de continuer.');
      return;
    }
    signatureRef.current?.readSignature();
    setTimeout(() => {
      navigation.navigate('Step4_Review');
    }, 500);
  };

  const webStyle = `
    .m-signature-pad {
      border: none;
      box-shadow: none;
      margin: 0;
      width: 100% !important;
      height: 100% !important;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }
    .m-signature-pad--body {
      border: none;
      width: 100% !important;
      height: 100% !important;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }
    .m-signature-pad--footer {
      display: none !important;
    }
    body {
      background: rgb(255,255,255);
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
    }
    canvas {
      width: 100% !important;
      height: 100% !important;
    }
  `;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      <GradientHeader minHeight={140}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.stepBadge}>ETAPE 3 / 4</Text>
        <Text style={styles.headerTitle}>Signature</Text>
        <Text style={styles.headerSub}>Signez pour confirmer les informations</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '75%' }]} />
        </View>
      </GradientHeader>

      <View style={styles.body}>

        <Text style={[styles.instruction, { color: theme.text2 }]}>
          Dessinez votre signature dans le cadre ci-dessous
        </Text>

        <View
          style={[
            styles.canvasWrap,
            {
              borderColor: signed ? '#00E5A0' : theme.border,
              backgroundColor: '#FFFFFF',
            }
          ]}
        >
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
            backgroundColor="rgb(255,255,255)"
            penColor="rgb(0,0,0)"
            style={styles.canvas}
            scrollable={false}
            minWidth={2}
            maxWidth={4}
          />

          {!signed && (
            <View style={styles.placeholder} pointerEvents="none">
              <Text style={styles.placeholderText}>Signez ici...</Text>
            </View>
          )}

          {signed && (
            <View style={styles.signedBadge}>
              <Text style={styles.signedBadgeText}>✅ Signe</Text>
            </View>
          )}
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.clearBtn, {
              borderColor: '#FF4D6D',
              backgroundColor: 'rgba(255,77,109,0.08)',
            }]}
            onPress={handleClear}
            activeOpacity={0.7}>
            <Text style={[styles.btnText, { color: '#FF4D6D' }]}>Effacer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.readBtn, {
              borderColor: '#6C63FF',
              backgroundColor: 'rgba(108,99,255,0.10)',
            }]}
            onPress={() => signatureRef.current?.readSignature()}
            activeOpacity={0.7}>
            <Text style={[styles.btnText, { color: '#6C63FF' }]}>Valider</Text>
          </TouchableOpacity>
        </View>

        <PrimaryButton
          label="Continuer → Recapitulatif"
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

  body: {
    flex: 1,
    padding: 20,
  },

  instruction: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },

  canvasWrap: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  canvas: { flex: 1 },

  placeholder: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  placeholderText: {
    fontSize: 18,
    color: 'rgba(150,150,180,0.4)',
  },

  signedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,229,160,0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  signedBadgeText: {
    color: '#00E5A0',
    fontSize: 11,
    fontWeight: '800',
  },

  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  clearBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontSize: 14, fontWeight: '700' },

  hint: { fontSize: 11, textAlign: 'center', marginTop: 8 },
});

export default SignatureScreen;