import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation.types';
import useTheme from '../../theme/useTheme';
import { useAuth } from '../../hooks/useAuth';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';
import OutlineButton  from '../../components/ui/OutlineButton';
import TextInputField from '../../components/ui/TextInputField';

type Nav = StackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreen = () => {
  const { theme }  = useTheme();
  const { t }      = useTranslation();
  const navigation = useNavigation<Nav>();
  const { signIn, isLoading, error } = useAuth();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    await signIn(email, password);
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
            <Text style={styles.backText}>{t('auth.back')}</Text>
          </TouchableOpacity>
          <Text style={styles.headerEmoji}>👋</Text>
          <Text style={styles.headerTitle}>{t('auth.welcomeBack')}</Text>
          <Text style={styles.headerSub}>{t('auth.loginSub')}</Text>
        </GradientHeader>

        <View style={[styles.form, { backgroundColor: theme.bg }]}>

          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: 'rgba(255,77,109,0.1)', borderColor: 'rgba(255,77,109,0.3)' }]}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <TextInputField
            label={t('auth.email')}
            placeholder={t('auth.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInputField
            label={t('auth.password')}
            placeholder={t('auth.passwordPlaceholder')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
          />

          <TouchableOpacity onPress={() => setShowPass(v => !v)} style={styles.showPass}>
            <Text style={[styles.showPassText, { color: theme.text3 }]}>
              {showPass ? t('auth.hidePassword') : t('auth.showPassword')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.forgotRow}
            onPress={() => navigation.navigate('ForgotPassword')}
            activeOpacity={0.7}
          >
            <Text style={[styles.forgotText, { color: theme.brand.violet }]}>
              {t('auth.forgotPassword')}
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            label={t('auth.login')}
            onPress={handleLogin}
            loading={isLoading}
            disabled={!email || !password}
          />

          <OutlineButton
            label={t('auth.register')}
            onPress={() => navigation.navigate('Register')}
          />

          <Text style={[styles.terms, { color: theme.text3 }]}>
            {t('auth.security')}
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
  form:        { flex: 1, padding: 24, gap: 14 },
  errorBanner: { borderRadius: 12, borderWidth: 1, padding: 12 },
  errorText:   { color: '#FF4D6D', fontSize: 13, fontWeight: '600' },
  showPass:    { alignSelf: 'flex-start' },
  showPassText:{ fontSize: 12, fontWeight: '600' },
  forgotRow:   { alignSelf: 'flex-end', marginTop: -4 },
  forgotText:  { fontSize: 12, fontWeight: '700' },
  terms:       { fontSize: 11, textAlign: 'center', marginTop: 4 },
});

export default LoginScreen;