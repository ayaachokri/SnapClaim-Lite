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
import GradientHeader   from '../../components/layout/GradientHeader';
import PrimaryButton    from '../../components/ui/PrimaryButton';
import OutlineButton    from '../../components/ui/OutlineButton';
import TextInputField   from '../../components/ui/TextInputField';

type Nav = StackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreen = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<Nav>();
  const { signIn, isLoading, error } = useAuth();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    const ok = await signIn(email, password);
    // RootNavigator auto-redirects to Main on session change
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
          <Text style={styles.headerEmoji}>👋</Text>
          <Text style={styles.headerTitle}>Bon retour !</Text>
          <Text style={styles.headerSub}>Connectez-vous à votre compte</Text>
        </GradientHeader>

        <View style={[styles.form, { backgroundColor: theme.bg }]}>

          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: 'rgba(255,77,109,0.1)', borderColor: 'rgba(255,77,109,0.3)' }]}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <TextInputField
            label="Email"
            placeholder="jean@exemple.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInputField
            label="Mot de passe"
            placeholder="8+ caractères"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
          />

          <TouchableOpacity
            onPress={() => setShowPass(v => !v)}
            style={styles.showPass}
          >
            <Text style={[styles.showPassText, { color: theme.text3 }]}>
              {showPass ? '🙈 Masquer' : '👁 Afficher'} le mot de passe
            </Text>
          </TouchableOpacity>

          {/* ── Forgot password ── */}
          <TouchableOpacity
            style={styles.forgotRow}
            onPress={() => navigation.navigate('ForgotPassword')}
            activeOpacity={0.7}>
            <Text style={[styles.forgotText, { color: theme.brand.violet }]}>
              Mot de passe oublié ?
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            label="Se connecter"
            onPress={handleLogin}
            loading={isLoading}
            disabled={!email || !password}
          />

          <OutlineButton
            label="Créer un compte"
            onPress={() => navigation.navigate('Register')}
          />

          <Text style={[styles.terms, { color: theme.text3 }]}>
            Données sécurisées · Chiffrement SSL 🔒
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
  forgotRow:    { alignSelf: 'flex-end', marginTop: -4 },
  forgotText:   { fontSize: 12, fontWeight: '700' },
  terms:        { fontSize: 11, textAlign: 'center', marginTop: 4 },
});

export default LoginScreen;