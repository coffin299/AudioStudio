export type Theme = 'light' | 'dark'

const STORAGE_KEY = '12d-phonk-studio-theme'
export const THEME_EVENT = 'phonk-theme'

/** 保存済みテーマ。未設定ならダーク */
export function readTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') {
    return saved
  }
  return 'dark'
}

/** html の data-theme を更新し、波形描画へ通知する */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  localStorage.setItem(STORAGE_KEY, theme)
  window.dispatchEvent(new Event(THEME_EVENT))
}

/** CSS 変数から Canvas 用の色を読む */
export function readCanvasPalette(): {
  background: string
  line: string
  accent: string
  idle: string
} {
  const styles = getComputedStyle(document.documentElement)
  return {
    background: styles.getPropertyValue('--canvas').trim() || '#1c1814',
    line: styles.getPropertyValue('--line').trim() || '#3d342c',
    accent: styles.getPropertyValue('--accent').trim() || '#d4844a',
    idle: styles.getPropertyValue('--wave-idle').trim() || '#5a4e44',
  }
}
