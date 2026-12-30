import type { SupportedLanguage } from '../types'

export const supportedLanguages: SupportedLanguage[] = [
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    regionLabel: 'தமிழ் (Tamil)',
    direction: 'ltr',
    flagBadge: 'த',
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    regionLabel: 'English',
    direction: 'ltr',
    flagBadge: 'EN',
    isDefault: true,
  },
]
