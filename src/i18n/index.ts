import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from '../locales/fr.json';
import ar from '../locales/ar.json';
import en from '../locales/en.json';

export const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'ar', label: 'العربية',  flag: '🇹🇳' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
];

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    lng: 'fr',
    fallbackLng: 'fr',
    resources: {
      fr: { translation: fr },
      ar: { translation: ar },
      en: { translation: en },
    },
    interpolation: { escapeValue: false },
  });

export default i18n;