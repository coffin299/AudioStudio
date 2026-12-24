import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { MessageKey } from '../i18n/messages'
import type { ExportFormat } from '../types/audio'

const FORMATS: { id: ExportFormat; label: MessageKey }[] = [
  { id: 'wav16', label: 'export.wav16' },
  { id: 'wav24', label: 'export.wav24' },
  { id: 'mp3-320', label: 'export.mp3320' },
  { id: 'mp3-256', label: 'export.mp3256' },
  { id: 'mp3-192', label: 'export.mp3192' },
]

interface ExportPanelProps {
  disabled: boolean
  progress: number | null
  onExport: (format: ExportFormat) => void
}

export function ExportPanel({
  disabled,
  progress,
  onExport,
}: ExportPanelProps) {
  const { t } = useI18n()
  const [format, setFormat] = useState<ExportFormat>('wav16')
  const working = progress !== null

  return (
    <section className="panel">
      <h2>{t('export.title')}</h2>
      <div className="export-row">
        <select
          value={format}
          disabled={disabled || working}
          onChange={(event) => setFormat(event.target.value as ExportFormat)}
        >
          {FORMATS.map((item) => (
            <option key={item.id} value={item.id}>
              {t(item.label)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="primary"
          disabled={disabled || working}
          onClick={() => onExport(format)}
        >
          {working ? t('export.working') : t('export.start')}
        </button>
      </div>
      {working && (
        <div className="progress">
          <span>
            {t('export.progress')} {Math.round((progress ?? 0) * 100)}%
          </span>
          <div className="progress-bar">
            <div style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} />
          </div>
        </div>
      )}
    </section>
  )
}
