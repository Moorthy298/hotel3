import { enTranslations } from './en'
import { taTranslations } from './ta'
import type { CustomerWelcomeTranslations } from './types'

export type { CustomerWelcomeTranslations } from './types'

export const CUSTOMER_TRANSLATIONS: Record<string, CustomerWelcomeTranslations> = {
  en: enTranslations,
  ta: taTranslations,
}

export function getCustomerTranslations(languageCode: string): CustomerWelcomeTranslations {
  return CUSTOMER_TRANSLATIONS[languageCode] ?? enTranslations
}
