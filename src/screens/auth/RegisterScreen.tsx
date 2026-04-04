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

type Nav = StackNavigationProp<AuthStackParamList, 'Register'>;

const RegisterScreen = () => {
  const { theme } = useTheme();
  const { t }     = useTranslation();
  const navigation = useNavigation<Nav>();
  const { signUp, isLoading, error } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!fullName.trim())     e.fullName = t('auth.errorName');
    if (!email.includes('@')) e.email    = t('auth.errorEmail');
    if (password.length < 6)  e.password = t('auth.errorPassword');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const getStrengthColor = (pass: string) => {
    if (pass.length < 6)  return '#FF4D6D';
    if (pass.length < 10) return '#FFB020';
    return '#00E5A0';
  };

  const getStrengthText = (pass: string) => {
    if (pass.length < 6)  return t('auth.strengthWeak');
    if (pass.length < 10) return t('auth.strengthMedium');
    return t('auth.strengthStrong');
  };

  const handleRegister = async () => {
    if (!validate()) return;
    const ok = await signUp(email, password, fullName);
    if (ok) navigation.navigate('VerifyOTP', { email });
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
          <Text style={styles.headerEmoji}>🚀</Text>
          <Text style={styles.headerTitle}>{t('auth.registerTitle')}</Text>
          <Text style={styles.headerSub}>{t('auth.registerSub2')}</Text>
        </GradientHeader>

        <View style={[styles.form, { backgroundColor: theme.bg }]}>

          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: 'rgba(255,77,109,0.1)', borderColor: 'rgba(255,77,109,0.3)' }]}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <TextInputField
            label={t('auth.fullName')}
            placeholder={t('auth.fullNamePlaceholder')}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            error={errors.fullName}
          />

          <TextInputField
            label={t('auth.email')}
            placeholder={t('auth.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.email}
          />

          <TextInputField
            label={t('auth.password')}
            placeholder={t('auth.passwordMinPlaceholder')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
            error={errors.password}
          />

          {/* Password strength bar */}
          {password.length > 0 && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthBarRow}>
                <View style={[styles.strengthBar, { backgroundColor: password.length >= 1  ? getStrengthColor(password) : 'transparent' }]} />
                <View style={[styles.strengthBar, { backgroundColor: password.length >= 6  ? getStrengthColor(password) : 'rgba(255,255,255,0.1)' }]} />
                <View style={[styles.strengthBar, { backgroundColor: password.length >= 10 ? getStrengthColor(password) : 'rgba(255,255,255,0.1)' }]} />
              </View>
              <Text style={[styles.strengthLabel, { color: getStrengthColor(password) }]}>
                {getStrengthText(password)}
              </Text>
            </View>
          )}

          <TouchableOpacity onPress={() => setShowPass(v => !v)} style={styles.showPass}>
            <Text style={[styles.showPassText, { color: theme.text3 }]}>
              {showPass ? t('auth.hidePassword') : t('auth.showPassword')}
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            label={t('auth.createAccount')}
            onPress={handleRegister}
            loading={isLoading}
            disabled={!fullName || !email || !password}
          />

          <OutlineButton
            label={t('auth.alreadyAccount2')}
            onPress={() => navigation.navigate('Login')}
          />

          <Text style={[styles.terms, { color: theme.text3 }]}>
            {t('auth.terms2')}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scroll:            { flexGrow: 1 },
  backBtn:           { marginBottom: 16 },
  backText:          { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600' },
  headerEmoji:       { fontSize: 32, marginBottom: 6 },
  headerTitle:       { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 4 },
  headerSub:         { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  form:              { flex: 1, padding: 24, gap: 14 },
  errorBanner:       { borderRadius: 12, borderWidth: 1, padding: 12 },
  errorText:         { color: '#FF4D6D', fontSize: 13, fontWeight: '600' },
  showPass:          { alignSelf: 'flex-start' },
  showPassText:      { fontSize: 12, fontWeight: '600' },
  terms:             { fontSize: 11, textAlign: 'center', marginTop: 4 },
  strengthContainer: { marginTop: -8, marginBottom: 4 },
  strengthBarRow:    { flexDirection: 'row', marginBottom: 6 },
  strengthBar:       { flex: 1, height: 4, borderRadius: 2, marginHorizontal: 3 },
  strengthLabel:     { fontSize: 11, fontWeight: '600' },
});

export default RegisterScreen;