import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import useTheme from '../../theme/useTheme';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth.service';
import Avatar from '../../components/ui/Avatar';
import Toggle from '../../components/ui/Toggle';
import { showToast } from '../../components/ui/Toast';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGES } from '../../i18n';

const SettingsScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, clearAuth }            = useAuthStore();
  const { t }                          = useTranslation();
  const { language, changeLanguage }   = useLanguage();

  const fullName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Utilisateur';
  const email    = user?.email ?? '';

  const handleSignOut = () => {
    Alert.alert(
      t('alerts.signOutTitle'),
      t('alerts.signOutMessage'),
      [
        { text: t('alerts.cancel'), style: 'cancel' },
        {
          text: t('alerts.confirm'),
          style: 'destructive',
          onPress: async () => {
            await authService.signOut();
            clearAuth();
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t('alerts.deleteTitle'),
      t('alerts.deleteMessage'),
      [
        { text: t('alerts.cancel'), style: 'cancel' },
        {
          text: t('alerts.delete'),
          style: 'destructive',
          onPress: () => Alert.alert('Info', t('alerts.deleteInfo')),
        },
      ]
    );
  };

  const handleLanguageSelect = (lang: string) => {
    if (lang === language) return;
    changeLanguage(lang);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text1 }]}>{t('settings.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* Profile card */}
        <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Avatar name={fullName} size={56} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[styles.profileName, { color: theme.text1 }]}>{fullName}</Text>
            <Text style={[styles.profileEmail, { color: theme.text3 }]}>{email}</Text>
            <View style={[styles.planBadge, { backgroundColor: 'rgba(108,99,255,.12)' }]}>
              <Text style={[styles.planText, { color: '#A89FFF' }]}>✨ {t('settings.plan')}</Text>
            </View>
          </View>
        </View>

        {/* Language */}
        <SettingSection title={t('settings.language')} theme={theme}>
          <View style={styles.langContainer}>
            {LANGUAGES.map(lang => {
              const isSelected = language === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.langBtn,
                    {
                      backgroundColor: isSelected ? 'rgba(79,70,229,0.15)' : theme.surface,
                      borderColor:     isSelected ? '#4F46E5' : theme.border,
                    },
                  ]}
                  onPress={() => handleLanguageSelect(lang.code)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.langFlag}>{lang.flag}</Text>
                  <Text style={[
                    styles.langLabel,
                    { color: isSelected ? '#4F46E5' : theme.text1 },
                  ]}>
                    {lang.label}
                  </Text>
                  {isSelected && (
                    <View style={styles.langCheck}>
                      <Text style={{ color: '#4F46E5', fontSize: 14, fontWeight: '800' }}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </SettingSection>

        {/* Appearance */}
        <SettingSection title={t('settings.appearance')} theme={theme}>
          <SettingRow
            icon="🌙"
            label={t('settings.darkMode')}
            theme={theme}
            right={<Toggle value={isDark} onToggle={toggleTheme} />}
          />
        </SettingSection>

        {/* Notifications */}
        <SettingSection title={t('settings.notifications')} theme={theme}>
          <SettingRow
            icon="🔔"
            label={t('settings.pushNotifications')}
            theme={theme}
            right={<Toggle value={true} onToggle={() => {}} />}
          />
          <SettingRow
            icon="📧"
            label={t('settings.emailNotifications')}
            theme={theme}
            right={<Toggle value={false} onToggle={() => {}} />}
          />
        </SettingSection>

        {/* About */}
        <SettingSection title={t('settings.about')} theme={theme}>
          <SettingRow
            icon="📱"
            label={t('settings.version')}
            theme={theme}
            right={<Text style={[styles.settingValue, { color: theme.text3 }]}>1.0.0</Text>}
          />
          <SettingRow
            icon="📋"
            label={t('settings.terms')}
            theme={theme}
            onPress={() => Alert.alert(t('alerts.termsTitle'), t('alerts.termsMessage'))}
            showArrow
          />
          <SettingRow
            icon="🔒"
            label={t('settings.privacy')}
            theme={theme}
            onPress={() => Alert.alert(t('alerts.privacyTitle'), t('alerts.privacyMessage'))}
            showArrow
          />
          <SettingRow
            icon="💬"
            label={t('settings.support')}
            theme={theme}
            onPress={() => Alert.alert(t('alerts.supportTitle'), t('alerts.supportMessage'))}
            showArrow
          />
        </SettingSection>

        {/* Storage */}
        <SettingSection title={t('settings.storage')} theme={theme}>
          <SettingRow
            icon="🗄️"
            label={t('settings.clearCache')}
            theme={theme}
            onPress={() => showToast.info(t('alerts.cacheCleared'), t('alerts.cacheClearedMsg'))}
            showArrow
          />
        </SettingSection>

        {/* Account */}
        <SettingSection title={t('settings.account')} theme={theme}>
          <TouchableOpacity
            style={[styles.signOutBtn, { backgroundColor: 'rgba(255,77,109,.08)', borderColor: 'rgba(255,77,109,.2)' }]}
            onPress={handleSignOut}
            activeOpacity={0.75}
          >
            <Text style={styles.signOutIcon}>🚪</Text>
            <Text style={[styles.signOutText, { color: '#FF4D6D' }]}>{t('settings.signOut')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
            <Text style={[styles.deleteText, { color: theme.text3 }]}>
              {t('settings.deleteAccount')}
            </Text>
          </TouchableOpacity>
        </SettingSection>

        {/* Footer */}
        <Text style={[styles.footer, { color: theme.text3 }]}>
          {t('settings.footer')}
        </Text>

      </ScrollView>
    </View>
  );
};

// ── Sub-components ──

const SettingSection = ({ title, theme, children }: {
  title: string; theme: any; children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <Text style={[styles.sectionTitle, { color: theme.text3 }]}>{title.toUpperCase()}</Text>
    <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {children}
    </View>
  </View>
);

const SettingRow = ({ icon, label, theme, right, onPress, showArrow }: {
  icon: string; label: string; theme: any;
  right?: React.ReactNode; onPress?: () => void; showArrow?: boolean;
}) => (
  <TouchableOpacity
    style={[styles.settingRow, { borderBottomColor: theme.border }]}
    onPress={onPress}
    disabled={!onPress && !showArrow}
    activeOpacity={0.7}
  >
    <Text style={styles.settingIcon}>{icon}</Text>
    <Text style={[styles.settingLabel, { color: theme.text1 }]}>{label}</Text>
    <View style={styles.settingRight}>
      {right}
      {showArrow && <Text style={[styles.arrow, { color: theme.text3 }]}>›</Text>}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  root:   { flex: 1 },
  header: { padding: 20, paddingTop: 52, borderBottomWidth: 1 },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  body: { padding: 16, gap: 20, paddingBottom: 100 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center',
    gap: 14, borderRadius: 16, borderWidth: 1, padding: 16,
  },
  profileName:  { fontSize: 16, fontWeight: '800' },
  profileEmail: { fontSize: 12 },
  planBadge:    { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, marginTop: 4 },
  planText:     { fontSize: 11, fontWeight: '700' },

  // Language selector
  langContainer: { flexDirection: 'row', gap: 10, padding: 12 },
  langBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    gap: 6, borderRadius: 12, borderWidth: 1.5,
    padding: 10, justifyContent: 'center',
  },
  langFlag:  { fontSize: 20 },
  langLabel: { fontSize: 13, fontWeight: '700' },
  langCheck: { marginLeft: 2 },

  section:      { gap: 8 },
  sectionTitle: { fontSize: 10, fontWeight: '800', letterSpacing: 2, paddingLeft: 4 },
  sectionCard:  { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },

  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, padding: 14, borderBottomWidth: 1,
  },
  settingIcon:  { fontSize: 18, width: 24, textAlign: 'center' },
  settingLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingValue: { fontSize: 13 },
  arrow:        { fontSize: 20 },

  signOutBtn: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, borderRadius: 12, borderWidth: 1, padding: 14, margin: 4,
  },
  signOutIcon: { fontSize: 18 },
  signOutText: { fontSize: 14, fontWeight: '800' },
  deleteBtn:   { alignItems: 'center', paddingVertical: 12 },
  deleteText:  { fontSize: 12, textDecorationLine: 'underline' },
  footer:      { fontSize: 11, textAlign: 'center', lineHeight: 18, marginTop: 8 },
});

export default SettingsScreen;