import React, {
  createContext, useContext, useState,
  useEffect, useCallback, useMemo,
} from 'react';
import { I18nManager, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNRestart from 'react-native-restart';
import i18n from './index';

const LANG_KEY = '@snapclaim_language';

interface LanguageContextType {
  language:       string;
  isRTL:          boolean;
  changeLanguage: (lang: string) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType>({
  language:       'fr',
  isRTL:          false,
  changeLanguage: async () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState(i18n.language || 'fr');

  // ✅ Écouter les changements de langue
  useEffect(() => {
    const handleLanguageChange = (lang: string) => {
      setLanguage(lang);
    };
    i18n.on('languageChanged', handleLanguageChange);
    return () => { i18n.off('languageChanged', handleLanguageChange); };
  }, []);

  // Load saved language on mount
  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then(saved => {
      if (saved) {
        i18n.changeLanguage(saved);
        const shouldBeRTL = saved === 'ar';
        if (I18nManager.isRTL !== shouldBeRTL) {
          I18nManager.forceRTL(shouldBeRTL);
        }
      }
    });
  }, []);

  const changeLanguage = useCallback(async (lang: string) => {
    await AsyncStorage.setItem(LANG_KEY, lang);
    await i18n.changeLanguage(lang);
    setLanguage(lang);

    const shouldBeRTL = lang === 'ar';

    if (I18nManager.isRTL !== shouldBeRTL) {
      // RTL change nécessite un redémarrage
      I18nManager.forceRTL(shouldBeRTL);
      Alert.alert(
        lang === 'ar' ? 'إعادة التشغيل مطلوبة' : 'Redémarrage requis',
        lang === 'ar'
          ? 'سيتم إعادة تشغيل التطبيق لتطبيق اللغة العربية.'
          : 'L\'application va redémarrer pour appliquer la langue.',
        [
          {
            text: lang === 'ar' ? 'حسناً' : 'OK',
            onPress: () => RNRestart.restart(),
          },
        ],
        { cancelable: false }
      );
    }
  }, []);

  const value = useMemo(() => ({
    language,
    isRTL: language === 'ar',
    changeLanguage,
  }), [language, changeLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);