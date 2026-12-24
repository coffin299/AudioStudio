import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { I18nContext } from './context'
import {
  detectLocale,
  isLocale,
  MESSAGES,
  type Locale,
  type MessageKey,
} from './messages'

const STORAGE_KEY = '12d-phonk-studio-locale'

function readQueryLocale(): Locale | null {
  // 共有URLの ?lang= を最優先する
  const raw = new URLSearchParams(window.location.search).get('lang')
  if (isLocale(raw)) {
    return raw
  }
  return null
}

function writeQueryLocale(locale: Locale): void {
  // 言語切替後も同じページの共有URLを保つ
  const url = new URL(window.location.href)
  url.searchParams.set('lang', locale)
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

function readInitialLocale(): Locale {
  const fromQuery = readQueryLocale()
  if (fromQuery) {
    return fromQuery
  }
  const saved = localStorage.getItem(STORAGE_KEY)
  if (isLocale(saved)) {
    return saved
  }
  return detectLocale(
    navigator.languages?.length ? navigator.languages : [navigator.language],
  )
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale)

  useEffect(() => {
    // 初期表示でも html の lang をUI言語へ合わせる
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    localStorage.setItem(STORAGE_KEY, next)
    document.documentElement.lang = next
    writeQueryLocale(next)
  }, [])

  const t = useCallback(
    (key: MessageKey) => MESSAGES[locale][key] ?? MESSAGES.en[key],
    [locale],
  )

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
