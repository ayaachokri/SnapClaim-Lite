import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation.types';
import useTheme from '../../theme/useTheme';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';
import GradientHeader from '../../components/layout/GradientHeader';
import PrimaryButton  from '../../components/ui/PrimaryButton';

type Nav = StackNavigationProp<AuthStackParamList, 'VerifyOTP'>;

const VerifyOTPScreen = () => {
  const { theme }    = useTheme();
  const navigation   = useNavigation<Nav>();
  const route        = useRoute<any>();
  const { email }    = route.params as { email: string };
  const { setUser, setSession } = useAuthStore();

  const [code,      setCode]      = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [error,     setError]     = useState<string | null>(null);

  const inputs = useRef<TextInput[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (value: string, index: number) => {
    // Only allow digits
    const digit = value.replace(/[^0-9]/g, '').slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);

    // Auto focus next input
    if (digit && index < 5) {
      inputs.current[index + 1]?.focus();
    }

    // Auto submit when all 6 digits filled
    if (digit && index === 5) {
      const fullCode = [...newCode].join('');
      if (fullCode.length === 6) handleVerify(fullCode);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (fullCode?: string) => {
    const token = fullCode ?? code.join('');
    if (token.length !== 6) {
      setError('Entrez les 6 chiffres du code');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await authService.verifyOTP(email, token);
      setSession(data.session);
      setUser(data.user);
      // RootNavigator auto-redirects to Main ✅
    } catch (e: any) {
      setError('Code incorrect ou expiré. Réessayez.');
      // Clear code on error
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResending(true);
    try {
      await authService.resendOTP(email);
      setCountdown(60);
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
      Alert.alert('Code envoyé', `Un nouveau code a été envoyé à ${email}`);
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.root, { backgroundColor: theme.bg }]}>

        <GradientHeader minHeight={180}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerEmoji}>📧</Text>
          <Text style={styles.headerTitle}>Vérification email</Text>
          <Text style={styles.headerSub}>
            Code envoyé à{'\n'}
            <Text style={{ color: '#FFB020', fontWeight: '800' }}>{email}</Text>
          </Text>
        </GradientHeader>

        <View style={styles.body}>

          <Text style={[styles.instruction, { color: theme.text2 }]}>
            Entrez le code à 6 chiffres reçu par email
          </Text>

          {/* OTP Input boxes */}
          <View style={styles.otpRow}>
            {code.map((digit, i) => (
              <TextInput
                key={i}
                ref={ref => { if (ref) inputs.current[i] = ref; }}
                style={[
                  styles.otpBox,
                  {
                    backgroundColor: theme.surface,
                    borderColor:     digit ? '#6C63FF' : theme.border,
                    color:           theme.text1,
                  },
                ]}
                value={digit}
                onChangeText={v => handleChange(v, i)}
                onKeyPress={e => handleKeyPress(e, i)}
                keyboardType="numeric"
                maxLength={1}
                textAlign="center"
                selectTextOnFocus
              />
            ))}
          </View>

          {/* Error */}
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: 'rgba(255,77,109,.08)', borderColor: 'rgba(255,77,109,.2)' }]}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {/* Verify button */}
          <PrimaryButton
            label={isLoading ? 'Vérification...' : 'Vérifier le code'}
            onPress={() => handleVerify()}
            loading={isLoading}
            disabled={code.join('').length !== 6 || isLoading}
          />

          {/* Resend */}
          <View style={styles.resendRow}>
            <Text style={[styles.resendText, { color: theme.text3 }]}>
              Vous n'avez pas reçu le code ?
            </Text>
            <TouchableOpacity
              onPress={handleResend}
              disabled={countdown > 0 || resending}
            >
              {resending ? (
                <ActivityIndicator size="small" color="#6C63FF" />
              ) : (
                <Text style={[
                  styles.resendBtn,
                  { color: countdown > 0 ? theme.text3 : '#6C63FF' },
                ]}>
                  {countdown > 0 ? `Renvoyer (${countdown}s)` : 'Renvoyer le code'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <Text style={[styles.spam, { color: theme.text3 }]}>
            💡 Vérifiez vos spams si vous ne trouvez pas l'email
          </Text>

        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root:        { flex: 1 },
  backBtn:     { marginBottom: 16 },
  backText:    { color: 'rgba(255,255,255,.7)', fontSize: 13, fontWeight: '600' },
  headerEmoji: { fontSize: 32, marginBottom: 6 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 4 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,.6)', textAlign: 'center', lineHeight: 20 },

  body:        { flex: 1, padding: 24, gap: 20, paddingTop: 32 },
  instruction: { fontSize: 14, textAlign: 'center', lineHeight: 20 },

  otpRow:  { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  otpBox:  {
    width:        46,
    height:       56,
    borderRadius: 12,
    borderWidth:  2,
    fontSize:     24,
    fontWeight:   '800',
  },

  errorBox:  { borderRadius: 10, borderWidth: 1, padding: 12 },
  errorText: { color: '#FF4D6D', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  resendRow: { alignItems: 'center', gap: 6 },
  resendText:{ fontSize: 12 },
  resendBtn: { fontSize: 13, fontWeight: '800' },

  spam: { fontSize: 11, textAlign: 'center' },
});

export default VerifyOTPScreen;