import { useI18n } from '../i18n/useI18n'

/** 指定どおりの Moe Counter 画像URL */
const COUNTER_SRC =
  'https://count.getloli.com/@12DPhonkStudio?theme=green&padding=7&offset=0&align=center&scale=1&pixelated=1&darkmode=0'

export function MoeCounter() {
  const { t } = useI18n()

  return (
    <footer className="site-footer">
      {/* ページ表示ごとに getloli の閲覧数画像を読み込む */}
      <img
        className="moe-counter"
        src={COUNTER_SRC}
        alt={t('footer.counter')}
      />
    </footer>
  )
}
