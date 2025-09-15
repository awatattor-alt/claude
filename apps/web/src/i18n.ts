import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

const resources = {
  en: {
    translation: {
      appName: 'Doctor Directory',
      language: {
        english: 'English',
        arabic: 'Arabic',
        kurdish: 'Kurdish (Sorani)'
      },
      nav: {
        browse: 'Browse Doctors',
        login: 'Login',
        signup: 'Sign up'
      }
    }
  },
  ar: {
    translation: {
      appName: 'دليل الأطباء',
      language: {
        english: 'الإنجليزية',
        arabic: 'العربية',
        kurdish: 'الكردية (سوراني)'
      },
      nav: {
        browse: 'تصفح الأطباء',
        login: 'تسجيل الدخول',
        signup: 'إنشاء حساب'
      }
    }
  },
  ckb: {
    translation: {
      appName: 'ڕێبەری پزیشکان',
      language: {
        english: 'ئینگلیزی',
        arabic: 'عەرەبی',
        kurdish: 'کوردی (سۆرانی)'
      },
      nav: {
        browse: 'گەڕان بۆ پزیشکان',
        login: 'چوونەژوورەوە',
        signup: 'خۆتۆمارکردن'
      }
    }
  }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      caches: ['localStorage']
    }
  })

export default i18n

