import { useState } from 'react'
import { LOCALES, type Locale } from '../i18n/messages'
import { useI18n } from '../i18n/useI18n'
import { applyTheme, readTheme, type Theme } from '../theme'

const GITHUB_URL = 'https://github.com/coffin299/AudioStudio'

interface HeaderProps {
  page: 'home' | 'docs'
  onNavigate: (page: 'home' | 'docs') => void
}

export function Header({ page, onNavigate }: HeaderProps) {
  const { t, locale, setLocale } = useI18n()
  const [theme, setTheme] = useState<Theme>(readTheme)

  const changeTheme = (next: Theme) => {
    applyTheme(next)
    setTheme(next)
  }

  return (
    <header className="site-header">
      <button
        type="button"
        className="brand"
        onClick={() => onNavigate('home')}
      >
        {t('app.name')}
      </button>
      <nav className="nav">
        <button
          type="button"
          className={page === 'home' ? 'nav-link active' : 'nav-link'}
          onClick={() => onNavigate('home')}
        >
          {t('nav.home')}
        </button>
        <button
          type="button"
          className={page === 'docs' ? 'nav-link active' : 'nav-link'}
          onClick={() => onNavigate('docs')}
        >
          {t('nav.docs')}
        </button>
        <a className="nav-link" href={GITHUB_URL} target="_blank" rel="noreferrer">
          {t('nav.github')}
        </a>
        <div className="theme-switch" role="group" aria-label={t('nav.theme')}>
          <button
            type="button"
            className={theme === 'light' ? 'nav-link active' : 'nav-link'}
            onClick={() => changeTheme('light')}
          >
            {t('theme.light')}
          </button>
          <button
            type="button"
            className={theme === 'dark' ? 'nav-link active' : 'nav-link'}
            onClick={() => changeTheme('dark')}
          >
            {t('theme.dark')}
          </button>
        </div>
        <label className="lang-select">
          <span>{t('nav.language')}</span>
          <select
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
          >
            {LOCALES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </nav>
    </header>
  )
}
