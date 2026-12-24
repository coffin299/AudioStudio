import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { MessageKey } from '../i18n/messages'
import type { StudioPreset } from '../types/audio'

interface PresetSelectorProps {
  presets: StudioPreset[]
  activeId: string
  onSelect: (preset: StudioPreset) => void
  onSave: (name: string) => void
  onDelete: (id: string) => void
}

export function PresetSelector({
  presets,
  activeId,
  onSelect,
  onSave,
  onDelete,
}: PresetSelectorProps) {
  const { t } = useI18n()
  const [name, setName] = useState('')

  return (
    <section className="panel">
      <h2>{t('preset.title')}</h2>
      <div className="preset-row">
        {presets.map((preset) => (
          <div key={preset.id} className="preset-item">
            <button
              type="button"
              className={preset.id === activeId ? 'chip active' : 'chip'}
              aria-pressed={preset.id === activeId}
              onClick={() => onSelect(preset)}
            >
              {preset.custom
                ? preset.nameKey
                : t(preset.nameKey as MessageKey)}
            </button>
            {preset.custom && (
              <button
                type="button"
                className="text-btn"
                onClick={() => onDelete(preset.id)}
              >
                {t('preset.delete')}
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="save-row">
        <input
          type="text"
          value={name}
          placeholder={t('preset.name')}
          onChange={(event) => setName(event.target.value)}
        />
        <button
          type="button"
          className="primary"
          onClick={() => {
            onSave(name)
            setName('')
          }}
        >
          {t('preset.save')}
        </button>
      </div>
    </section>
  )
}
