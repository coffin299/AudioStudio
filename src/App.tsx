import { useEffect, useState } from 'react'
import { AudioPlayer } from './components/AudioPlayer'
import { AudioUploader } from './components/AudioUploader'
import { Documentation } from './components/Documentation'
import { EffectPanel } from './components/EffectPanel'
import { ExportPanel } from './components/ExportPanel'
import { Header } from './components/Header'
import { HeroCopy } from './components/HeroCopy'
import { MoeCounter } from './components/MoeCounter'
import { PresetSelector } from './components/PresetSelector'
import { useAudioStudio } from './hooks/useAudioStudio'
import { I18nProvider } from './i18n/I18nProvider'
import { useI18n } from './i18n/useI18n'
import type { MessageKey } from './i18n/messages'
import { applySeo, appPath, type SeoPage } from './seo'
import './styles/app.css'

function readPage(): SeoPage {
  // 末尾スラッシュを除いて /docs を判定する
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path.endsWith('/docs')) {
    return 'docs'
  }
  // 旧ハッシュURLもドキュメントとして扱う
  if (window.location.hash === '#docs') {
    return 'docs'
  }
  return 'home'
}

function StudioApp() {
  const { t, locale } = useI18n()
  const studio = useAudioStudio()
  const [page, setPage] = useState<SeoPage>(readPage)

  useEffect(() => {
    // 旧 #docs を正規の /docs へ寄せる
    if (window.location.hash === '#docs') {
      window.history.replaceState(
        {},
        '',
        `${appPath('docs')}${window.location.search}`,
      )
      setPage('docs')
    }

    const onPop = () => setPage(readPage())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    // ページと言語が変わるたびに検索向けメタデータを揃える
    applySeo({
      page,
      locale,
      title: t(page === 'docs' ? 'seo.docsTitle' : 'seo.homeTitle'),
      description: t(
        page === 'docs' ? 'seo.docsDescription' : 'seo.homeDescription',
      ),
    })
  }, [locale, page, t])

  const navigate = (next: SeoPage) => {
    // 言語クエリを残したままパスだけ切り替える
    window.history.pushState({}, '', `${appPath(next)}${window.location.search}`)
    setPage(next)
  }

  useEffect(() => {
    if (page !== 'home') {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return
      }
      const target = event.target
      // 入力欄・スライダー・ボタン上では既存操作を優先する
      if (target instanceof HTMLElement) {
        if (
          target.closest(
            'input, textarea, select, button, [contenteditable="true"], [role="button"]',
          )
        ) {
          return
        }
      }
      if (event.code === 'Space') {
        // 長押しのリピートで再生状態が往復しないようにする
        if (event.repeat) {
          return
        }
        // ページスクロールを止め、再生と一時停止を切り替える
        event.preventDefault()
        void studio.togglePlay()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        void studio.seek(studio.playback.currentTime - 5)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        void studio.seek(studio.playback.currentTime + 5)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [page, studio])

  return (
    <div className="app-shell">
      <Header page={page} onNavigate={navigate} />
      {page === 'docs' ? (
        <Documentation />
      ) : (
        <main className="layout">
          <HeroCopy />
          {studio.errorKey && (
            <p className="error">{t(studio.errorKey as MessageKey)}</p>
          )}
          <AudioUploader
            metadata={studio.loaded?.metadata ?? null}
            onFile={(file) => void studio.loadFile(file)}
          />
          <AudioPlayer
            peaks={studio.loaded?.peaks ?? null}
            playback={studio.playback}
            compareMode={studio.compareMode}
            disabled={!studio.loaded}
            onToggle={() => void studio.togglePlay()}
            onSeek={(time) => void studio.seek(time)}
            onVolume={studio.setVolume}
            onCompare={studio.changeCompare}
          />
          <PresetSelector
            presets={studio.presets}
            activeId={studio.activePresetId}
            onSelect={studio.selectPreset}
            onSave={studio.savePreset}
            onDelete={studio.deletePreset}
          />
          <EffectPanel
            params={studio.params}
            mono={(studio.loaded?.metadata.channels ?? 2) < 2}
            phaseWarning={studio.phaseWarning}
            onChange={(next) => studio.applyParams(next)}
          />
          <ExportPanel
            disabled={!studio.loaded}
            progress={studio.exportProgress}
            onExport={(format) => void studio.exportAudio(format)}
          />
        </main>
      )}
      {/* ホームとドキュメントの両方で最下部中央に置く */}
      <MoeCounter />
    </div>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <StudioApp />
    </I18nProvider>
  )
}
