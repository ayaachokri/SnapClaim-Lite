import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation.types';
import useTheme from '../../theme/useTheme';
import { useAuth } from '../../hooks/useAuth';
import GradientHeader  from '../../components/layout/GradientHeader';
import PrimaryButton   from '../../components/ui/PrimaryButton';
import OutlineButton   from '../../components/ui/OutlineButton';
import TextInputField  from '../../components/ui/TextInputField';

type Nav = StackNavigationProp<AuthStackParamList, 'Register'>;

const RegisterScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<Nav>();
  const { signUp, isLoading, error } = useAuth();

  const [fullName,  setFullName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [showPass,  setShowPass]  = useState(false);
  const [errors,    setErrors]    = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!fullName.trim())      e.fullName = 'Nom requis';
    if (!email.includes('@'))  e.email    = 'Email invalide';
    if (password.length < 6)   e.password = 'Minimum 6 caractères';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Password strength helpers ──────────────────────────────────────────────
  const getStrengthColor = (pass: string) => {
    if (pass.length < 6)  return '#FF4D6D';   // red
    if (pass.length < 10) return '#FFB020';   // yellow
    return '#00E5A0';                          // green
  };

  const getStrengthText = (pass: string) => {
    if (pass.length < 6)  return 'Mot de passe faible';
    if (pass.length < 10) return 'Mot de passe moyen';
    return 'Mot de passe fort';
  };

  const handleRegister = async () => {
    if (!validate()) return;
    const ok = await signUp(email, password, fullName);
    if (ok) {
      navigation.navigate('VerifyOTP', { email });
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.bg }}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <StatusBar barStyle="light-content" />

        <GradientHeader minHeight={180}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerEmoji}>🚀</Text>
          <Text style={styles.headerTitle}>Créer un compte</Text>
          <Text style={styles.headerSub}>Gratuit et sans engagement</Text>
        </GradientHeader>

        <View style={[styles.form, { backgroundColor: theme.bg }]}>

          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: 'rgba(255,77,109,0.1)', borderColor: 'rgba(255,77,109,0.3)' }]}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <TextInputField
            label="Nom complet"
            placeholder="Jean Dupont"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            error={errors.fullName}
          />

          <TextInputField
            label="Email"
            placeholder="jean@exemple.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email}
          />

          <TextInputField
            label="Mot de passe"
            placeholder="Minimum 6 caractères"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
            error={errors.password}
          />

          {/* Password strength bar */}
          {password.length > 0 && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthBarRow}>
                <View style={[
                  styles.strengthBar,
                  { backgroundColor: password.length >= 1 ? getStrengthColor(password) : 'transparent' }
                ]} />
                <View style={[
                  styles.strengthBar,
                  { backgroundColor: password.length >= 6 ? getStrengthColor(password) : 'rgba(255,255,255,0.1)' }
                ]} />
                <View style={[
                  styles.strengthBar,
                  { backgroundColor: password.length >= 10 ? getStrengthColor(password) : 'rgba(255,255,255,0.1)' }
                ]} />
              </View>
              <Text style={[styles.strengthLabel, { color: getStrengthColor(password) }]}>
                {getStrengthText(password)}
              </Text>
            </View>
          )}

          <TouchableOpacity
            onPress={() => setShowPass(v => !v)}
            style={styles.showPass}
          >
            <Text style={[styles.showPassText, { color: theme.text3 }]}>
              {showPass ? '🙈 Masquer' : '👁 Afficher'} le mot de passe
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            label="Créer mon compte"
            onPress={handleRegister}
            loading={isLoading}
            disabled={!fullName || !email || !password}
          />

          <OutlineButton
            label="J'ai déjà un compte"
            onPress={() => navigation.navigate('Login')}
          />

          <Text style={[styles.terms, { color: theme.text3 }]}>
            En créant un compte vous acceptez nos conditions d'utilisation 🔒
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scroll:      { flexGrow: 1 },
  backBtn:     { marginBottom: 16 },
  backText:    { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600' },
  headerEmoji: { fontSize: 32, marginBottom: 6 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 4 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  form: {
    flex:    1,
    padding: 24,
    gap:     14,
  },
  errorBanner: {
    borderRadius: 12,
    borderWidth:  1,
    padding:      12,
  },
  errorText:    { color: '#FF4D6D', fontSize: 13, fontWeight: '600' },
  showPass:     { alignSelf: 'flex-start' },
  showPassText: { fontSize: 12, fontWeight: '600' },
  terms:        { fontSize: 11, textAlign: 'center', marginTop: 4 },

  // ── Strength bar ────────────────────────────────────────────────────────────
  
strengthContainer: { marginTop: -8 , marginBottom: 4},
strengthBarRow:    { flexDirection: 'row', marginBottom: 6 },
strengthBar:       { flex: 1, height: 4, borderRadius: 2, marginHorizontal: 3 },
strengthLabel:     { fontSize: 11, fontWeight: '600' },
});

export default RegisterScreen;