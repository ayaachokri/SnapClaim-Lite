import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation.types';
import useTheme from '../../theme/useTheme';
import { authService } from '../../services/auth.service';
import GradientHeader from '../../components/layout/GradientHeader';
import TextInputField from '../../components/ui/TextInputField';
import PrimaryButton  from '../../components/ui/PrimaryButton';

type Nav = StackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

const ForgotPasswordScreen = () => {
  const { theme }    = useTheme();
  const navigation   = useNavigation<Nav>();

  const [email,     setEmail]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const [sent,      setSent]      = useState(false);

  const handleReset = async () => {
    if (!email.includes('@')) {
      Alert.alert('Email invalide', 'Entrez une adresse email valide.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Impossible d\'envoyer le lien.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

      <View style={[styles.root, { backgroundColor: theme.bg }]}>

        <GradientHeader minHeight={180}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerEmoji}>🔐</Text>
          <Text style={styles.headerTitle}>Mot de passe oublié</Text>
          <Text style={styles.headerSub}>
            Entrez votre email pour recevoir un lien de réinitialisation
          </Text>
        </GradientHeader>

        <View style={[styles.body, { backgroundColor: theme.bg }]}>

          {!sent ? (
            <>
              <TextInputField
                label="Email"
                placeholder="jean@exemple.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <PrimaryButton
                label="Envoyer le lien"
                onPress={handleReset}
                loading={loading}
                disabled={!email || loading}
              />

              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                style={styles.backToLogin}>
                <Text style={[styles.backToLoginText, { color: theme.text3 }]}>
                  Retour à la connexion
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            // ── Success state ──────────────────────────────────────────────
            <View style={styles.successBox}>
              <Text style={styles.successEmoji}>📬</Text>
              <Text style={[styles.successTitle, { color: theme.text1 }]}>
                Email envoyé !
              </Text>
              <Text style={[styles.successSub, { color: theme.text3 }]}>
                Vérifiez votre boîte mail{'\n'}
                <Text style={{ color: '#A89FFF', fontWeight: '700' }}>{email}</Text>
                {'\n\n'}Cliquez sur le lien dans l'email pour réinitialiser votre mot de passe.
              </Text>

              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                style={[styles.loginBtn, { borderColor: theme.border }]}>
                <Text style={[styles.loginBtnText, { color: theme.text2 }]}>
                  Retour à la connexion
                </Text>
              </TouchableOpacity>
            </View>
          )}

        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root:        { flex: 1 },
  backBtn:     { marginBottom: 16 },
  backText:    { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600' },
  headerEmoji: { fontSize: 32, marginBottom: 6 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 4 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 18 },

  body: {
    flex:    1,
    padding: 24,
    gap:     16,
  },

  backToLogin: { alignItems: 'center', marginTop: 8 },
  backToLoginText: { fontSize: 13, fontWeight: '600' },

  // Success state
  successBox: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            16,
  },
  successEmoji: { fontSize: 56 },
  successTitle: { fontSize: 22, fontWeight: '800' },
  successSub:   { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  loginBtn: {
    marginTop:    8,
    borderWidth:  1,
    borderRadius: 12,
    paddingVertical:   12,
    paddingHorizontal: 32,
  },
  loginBtnText: { fontSize: 14, fontWeight: '700' },
});

export default ForgotPasswordScreen;