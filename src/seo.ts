import type { Locale } from './i18n/messages'

/** 公開サイトの正規URL。ハッシュなしで検索エンジンへ渡す */
export const SITE_URL = 'https://coffin299.github.io/AudioStudio'

export type SeoPage = 'home' | 'docs'

const HREFLANGS: { id: string; lang: Locale | null }[] = [
  { id: 'x-default', lang: null },
  { id: 'ja', lang: 'ja' },
  { id: 'en', lang: 'en' },
  { id: 'ko', lang: 'ko' },
  { id: 'zh-TW', lang: 'zh-TW' },
  { id: 'zh-CN', lang: 'zh-CN' },
]

const OG_LOCALES: Record<Locale, string> = {
  ja: 'ja_JP',
  en: 'en_US',
  ko: 'ko_KR',
  'zh-TW': 'zh_TW',
  'zh-CN': 'zh_CN',
}

/** ページと任意の言語クエリから公開URLを組み立てる */
export function publicPageUrl(page: SeoPage, locale?: Locale | null): string {
  // ドキュメントはハッシュではなく /docs を正規URLにする
  const path = page === 'docs' ? `${SITE_URL}/docs` : `${SITE_URL}/`
  // 言語指定があるときだけクエリを付ける
  if (locale) {
    return `${path}?lang=${locale}`
  }
  return path
}

/** アプリ内遷移用のパス。Vite の base を含める */
export function appPath(page: SeoPage): string {
  const base = import.meta.env.BASE_URL
  // 本番は /AudioStudio/、開発は /
  if (page === 'docs') {
    return `${base}docs`
  }
  return base
}

function upsertMeta(selector: string, attributes: Record<string, string>): void {
  // 既存タグがあれば更新し、なければ head へ足す
  let node = document.head.querySelector(selector)
  if (!node) {
    node = document.createElement('meta')
    document.head.appendChild(node)
  }
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, value)
  }
}

function upsertLink(selector: string, attributes: Record<string, string>): void {
  // canonical や alternate をページ遷移後も揃える
  let node = document.head.querySelector(selector)
  if (!node) {
    node = document.createElement('link')
    document.head.appendChild(node)
  }
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, value)
  }
}

interface ApplySeoInput {
  page: SeoPage
  locale: Locale
  title: string
  description: string
}

/** 言語・ページに合わせて title / meta / canonical / hreflang を更新する */
export function applySeo({ page, locale, title, description }: ApplySeoInput): void {
  // 支援技術と検索エンジン向けに html の言語を合わせる
  document.documentElement.lang = locale
  document.title = title

  const canonical = publicPageUrl(page, locale)
  const markdownHref = page === 'docs' ? `${import.meta.env.BASE_URL}docs.md` : `${import.meta.env.BASE_URL}index.md`

  upsertMeta('meta[name="description"]', {
    name: 'description',
    content: description,
  })
  upsertMeta('meta[property="og:title"]', {
    property: 'og:title',
    content: title,
  })
  upsertMeta('meta[property="og:description"]', {
    property: 'og:description',
    content: description,
  })
  upsertMeta('meta[property="og:url"]', {
    property: 'og:url',
    content: canonical,
  })
  upsertMeta('meta[property="og:locale"]', {
    property: 'og:locale',
    content: OG_LOCALES[locale],
  })
  upsertMeta('meta[name="twitter:title"]', {
    name: 'twitter:title',
    content: title,
  })
  upsertMeta('meta[name="twitter:description"]', {
    name: 'twitter:description',
    content: description,
  })

  upsertLink('link[rel="canonical"]', {
    rel: 'canonical',
    href: canonical,
  })
  upsertLink('link[rel="alternate"][type="text/markdown"]', {
    rel: 'alternate',
    type: 'text/markdown',
    title: 'Markdown',
    href: markdownHref,
  })

  for (const item of HREFLANGS) {
    // 各言語版が互いを指すよう hreflang を同期する
    upsertLink(`link[rel="alternate"][hreflang="${item.id}"]`, {
      rel: 'alternate',
      hreflang: item.id,
      href: publicPageUrl(page, item.lang),
    })
  }
}
