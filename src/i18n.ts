export type Lang = 'zh' | 'en'
export interface Localized {
  zh: string
  en: string
}
export const local = (zh: string, en: string): Localized => ({ zh, en })
