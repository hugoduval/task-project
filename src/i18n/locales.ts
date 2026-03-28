export type Locale = 'fr' | 'en'

export interface LocaleOption {
  code: Locale
  label: string
  flag: string
}

export const LOCALES: LocaleOption[] = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
]

export function getStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem('taskflow:locale')
    if (stored === 'fr' || stored === 'en') return stored
  } catch {}
  return 'fr'
}

export function setStoredLocale(locale: Locale): void {
  localStorage.setItem('taskflow:locale', locale)
}
