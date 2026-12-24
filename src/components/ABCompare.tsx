import { useI18n } from '../i18n/useI18n'
import type { CompareMode } from '../types/audio'

interface ABCompareProps {
  mode: CompareMode
  disabled: boolean
  onChange: (mode: CompareMode) => void
}

export function ABCompare({ mode, disabled, onChange }: ABCompareProps) {
  const { t } = useI18n()

  return (
    <div className="ab-compare">
      <span>{t('ab.label')}</span>
      <button
        type="button"
        className={mode === 'original' ? 'chip active' : 'chip'}
        disabled={disabled}
        onClick={() => onChange('original')}
      >
        A · {t('ab.original')}
      </button>
      <button
        type="button"
        className={mode === 'processed' ? 'chip active' : 'chip'}
        disabled={disabled}
        onClick={() => onChange('processed')}
      >
        B · {t('ab.processed')}
      </button>
    </div>
  )
}
