import { useContext } from 'react'
import { I18nContext, type I18nContextValue } from './context'

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('I18nProvider が必要です')
  }
  return context
}
