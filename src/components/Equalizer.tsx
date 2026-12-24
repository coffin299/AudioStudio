import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import { readCanvasPalette, THEME_EVENT } from '../theme'
import type { EqualizerParams } from '../types/audio'
import { EQ_FREQUENCIES } from '../types/audio'

interface EqualizerProps {
  value: EqualizerParams
  onChange: (next: EqualizerParams) => void
}

export function Equalizer({ value, onChange }: EqualizerProps) {
  const { t } = useI18n()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [themeTick, setThemeTick] = useState(0)

  useEffect(() => {
    const onTheme = () => setThemeTick((tick) => tick + 1)
    window.addEventListener(THEME_EVENT, onTheme)
    return () => window.removeEventListener(THEME_EVENT, onTheme)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    const palette = readCanvasPalette()
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.floor(width * ratio)
    canvas.height = Math.floor(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, height)
    context.fillStyle = palette.background
    context.fillRect(0, 0, width, height)

    context.strokeStyle = palette.line
    context.beginPath()
    context.moveTo(0, height / 2)
    context.lineTo(width, height / 2)
    context.stroke()

    context.strokeStyle = value.enabled ? palette.accent : palette.idle
    context.lineWidth = 2
    context.beginPath()
    value.bands.forEach((gain, index) => {
      const x = ((index + 0.5) / value.bands.length) * width
      const y = height / 2 - (gain / 12) * (height * 0.42)
      if (index === 0) {
        context.moveTo(x, y)
      } else {
        context.lineTo(x, y)
      }
    })
    context.stroke()
  }, [value, themeTick])

  return (
    <div className="effect-block">
      <div className="effect-head">
        <h3>{t('eq.title')}</h3>
        <label className="toggle">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(event) =>
              onChange({ ...value, enabled: event.target.checked })
            }
          />
          {value.enabled ? t('effects.on') : t('effects.off')}
        </label>
      </div>
      <canvas ref={canvasRef} className="eq-curve" />
      <div className="eq-bands">
        {EQ_FREQUENCIES.map((frequency, index) => (
          <label key={frequency} className="eq-band">
            <span>{frequency >= 1000 ? `${frequency / 1000}k` : frequency}</span>
            <input
              type="range"
              min={-12}
              max={12}
              step={0.1}
              value={value.bands[index] ?? 0}
              disabled={!value.enabled}
              onChange={(event) => {
                const bands = [...value.bands]
                bands[index] = Number(event.target.value)
                onChange({ ...value, bands })
              }}
            />
            <strong>{(value.bands[index] ?? 0).toFixed(1)}</strong>
          </label>
        ))}
      </div>
    </div>
  )
}
