import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';

// Import translation files
import en from  '../Assets/languages/en.json';
import ur from '../Assets/languages/ur.json';
import ar from '../Assets/languages/ar.json';
import hi from '../Assets/languages/hi.json'
import es from '../Assets/languages/es.json';
import fr from '../Assets/languages/fr.json';
import zh from '../Assets/languages/zh.json';
import bn from '../Assets/languages/bn.json';
import pt from '../Assets/languages/pt.json';
import tr from '../Assets/languages/tr.json';

const LANGUAGE_KEY = 'appLanguage';

const resources = {
  en: { translation: en },
  ur: { translation: ur },
  ar: { translation: ar },
  hi: { translation: hi },
  es: { translation: es },
  fr: { translation: fr },
  zh: { translation: zh },
  bn: { translation: bn },
  pt: { translation: pt },
  tr: { translation: tr },
};

// Get device language
const getDeviceLanguage = () => {
  const locales = RNLocalize.getLocales();
  if (locales && locales.length > 0) {
    const deviceLang = locales[0].languageCode;
    // Check if we support this language
    if (resources[deviceLang]) {
      return deviceLang;
    }
  }
  return 'en'; // Default to English
};

// Language detector
const languageDetector = {
  type: 'languageDetector',
  async: true,
  detect: async (callback) => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (savedLanguage) {
        callback(savedLanguage);
      } else {
        callback(getDeviceLanguage());
      }
    } catch (error) {
      console.log('Error detecting language:', error);
      callback('en');
    }
  },
  init: () => {},
  cacheUserLanguage: async (language) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      console.log('Error caching language:', error);
    }
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;