import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import km from './locales/km.json'
import tr from './locales/tr.json'
import ar from './locales/ar.json'
import ru from './locales/ru.json'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      km: { translation: km },
      tr: { translation: tr },
      ar: { translation: ar },
      ru: { translation: ru },
    },
    lng: localStorage.getItem('ata_lang') || 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('ata_lang', lng)
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = lng
})

// Apply dir on initial load
const initLang = localStorage.getItem('ata_lang') || 'en'
document.documentElement.dir  = initLang === 'ar' ? 'rtl' : 'ltr'
document.documentElement.lang = initLang

export default i18n
