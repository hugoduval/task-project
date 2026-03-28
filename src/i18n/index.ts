import { ref, computed } from 'vue'
import { fr } from './fr'
import { en } from './en'
import { setStoredLocale, getStoredLocale, type Locale } from './locales'

export type Translations = typeof fr

const translations: Record<Locale, Translations> = { fr, en }

const currentLocale = ref<Locale>(getStoredLocale())

const t = computed(() => translations[currentLocale.value])

export function useI18n() {
  function setLocale(locale: Locale) {
    currentLocale.value = locale
    setStoredLocale(locale)
  }

  function getLocale(): Locale {
    return currentLocale.value
  }

  function translate(key: string, params?: Record<string, string | number>): string {
    const keys = key.split('.')
    let value: any = t.value

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return key
      }
    }

    if (typeof value !== 'string') return key

    if (params) {
      return value.replace(/\{(\w+)\}/g, (_, name) => {
        return String(params[name] ?? `{${name}}`)
      })
    }

    return value
  }

  function tc(key: string, params?: Record<string, string | number>): string {
    return translate(key, params)
  }

  return {
    locale: currentLocale,
    t,
    setLocale,
    getLocale,
    translate,
    tc,
  }
}

export { fr, en }
export type { Locale } from './locales'
