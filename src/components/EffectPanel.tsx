import type { ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { StudioParams } from '../types/audio'
import { Equalizer } from './Equalizer'

interface EffectPanelProps {
  params: StudioParams
  mono: boolean
  phaseWarning: boolean
  onChange: (next: StudioParams) => void
}

export function EffectPanel({
  params,
  mono,
  phaseWarning,
  onChange,
}: EffectPanelProps) {
  const { t } = useI18n()

  const patch = <K extends keyof StudioParams>(
    key: K,
    value: StudioParams[K],
  ) => {
    onChange({ ...params, [key]: value })
  }

  return (
    <section className="panel">
      <h2>{t('effects.title')}</h2>
      {mono && <p className="warn">{t('width.mono')}</p>}
      {phaseWarning && <p className="warn">{t('width.phase')}</p>}

      <EffectCard
        title={t('preamp.title')}
        enabled={params.preamp.enabled}
        onToggle={(enabled) => patch('preamp', { ...params.preamp, enabled })}
      >
        <Slider
          label={t('preamp.gain')}
          min={-12}
          max={12}
          step={0.1}
          value={params.preamp.gainDb}
          unit="dB"
          disabled={!params.preamp.enabled}
          onChange={(gainDb) => patch('preamp', { ...params.preamp, gainDb })}
        />
      </EffectCard>

      <Equalizer
        value={params.equalizer}
        onChange={(equalizer) => patch('equalizer', equalizer)}
      />

      <EffectCard
        title={t('bass.title')}
        enabled={params.bassBoost.enabled}
        onToggle={(enabled) =>
          patch('bassBoost', { ...params.bassBoost, enabled })
        }
      >
        <Slider
          label={t('bass.sub')}
          min={-12}
          max={12}
          step={0.1}
          value={params.bassBoost.subBassDb}
          unit="dB"
          disabled={!params.bassBoost.enabled}
          onChange={(subBassDb) =>
            patch('bassBoost', { ...params.bassBoost, subBassDb })
          }
        />
        <Slider
          label={t('bass.bass')}
          min={-12}
          max={12}
          step={0.1}
          value={params.bassBoost.bassDb}
          unit="dB"
          disabled={!params.bassBoost.enabled}
          onChange={(bassDb) =>
            patch('bassBoost', { ...params.bassBoost, bassDb })
          }
        />
        <Slider
          label={t('bass.lowMid')}
          min={-12}
          max={12}
          step={0.1}
          value={params.bassBoost.lowMidDb}
          unit="dB"
          disabled={!params.bassBoost.enabled}
          onChange={(lowMidDb) =>
            patch('bassBoost', { ...params.bassBoost, lowMidDb })
          }
        />
        <Slider
          label={t('bass.gain')}
          min={-12}
          max={12}
          step={0.1}
          value={params.bassBoost.gainDb}
          unit="dB"
          disabled={!params.bassBoost.enabled}
          onChange={(gainDb) =>
            patch('bassBoost', { ...params.bassBoost, gainDb })
          }
        />
      </EffectCard>

      <EffectCard
        title={t('width.title')}
        enabled={params.stereoWidth.enabled}
        onToggle={(enabled) =>
          patch('stereoWidth', { ...params.stereoWidth, enabled })
        }
      >
        <Slider
          label={t('width.amount')}
          min={0}
          max={200}
          step={1}
          value={Math.round(params.stereoWidth.width * 100)}
          unit="%"
          disabled={!params.stereoWidth.enabled || mono}
          onChange={(width) =>
            patch('stereoWidth', { ...params.stereoWidth, width: width / 100 })
          }
        />
      </EffectCard>

      <EffectCard
        title={t('spatial.title')}
        enabled={params.spatialDepth.enabled}
        onToggle={(enabled) =>
          patch('spatialDepth', { ...params.spatialDepth, enabled })
        }
      >
        <Slider
          label={t('spatial.amount')}
          min={0}
          max={100}
          step={1}
          value={Math.round(params.spatialDepth.amount * 100)}
          unit="%"
          disabled={!params.spatialDepth.enabled}
          onChange={(amount) =>
            patch('spatialDepth', {
              ...params.spatialDepth,
              amount: amount / 100,
            })
          }
        />
      </EffectCard>

      <EffectCard
        title={t('haas.title')}
        enabled={params.haas.enabled}
        onToggle={(enabled) => patch('haas', { ...params.haas, enabled })}
      >
        <p className="muted">{t('haas.note')}</p>
        <Slider
          label={t('haas.delay')}
          min={0}
          max={30}
          step={0.1}
          value={params.haas.delayMs}
          unit="ms"
          disabled={!params.haas.enabled || mono}
          onChange={(delayMs) => patch('haas', { ...params.haas, delayMs })}
        />
      </EffectCard>

      <EffectCard
        title={t('reverb.title')}
        enabled={params.reverb.enabled}
        onToggle={(enabled) => patch('reverb', { ...params.reverb, enabled })}
      >
        <Slider
          label={t('reverb.room')}
          min={0}
          max={1}
          step={0.01}
          value={params.reverb.roomSize}
          disabled={!params.reverb.enabled}
          onChange={(roomSize) =>
            patch('reverb', { ...params.reverb, roomSize })
          }
        />
        <Slider
          label={t('reverb.decay')}
          min={0.05}
          max={1}
          step={0.01}
          value={params.reverb.decay}
          disabled={!params.reverb.enabled}
          onChange={(decay) => patch('reverb', { ...params.reverb, decay })}
        />
        <Slider
          label={t('reverb.wet')}
          min={0}
          max={1}
          step={0.01}
          value={params.reverb.wet}
          disabled={!params.reverb.enabled}
          onChange={(wet) => patch('reverb', { ...params.reverb, wet })}
        />
        <Slider
          label={t('reverb.pre')}
          min={0}
          max={120}
          step={1}
          value={params.reverb.preDelayMs}
          unit="ms"
          disabled={!params.reverb.enabled}
          onChange={(preDelayMs) =>
            patch('reverb', { ...params.reverb, preDelayMs })
          }
        />
      </EffectCard>

      <EffectCard
        title={t('comp.title')}
        enabled={params.compressor.enabled}
        onToggle={(enabled) =>
          patch('compressor', { ...params.compressor, enabled })
        }
      >
        <Slider
          label={t('comp.threshold')}
          min={-48}
          max={0}
          step={0.5}
          value={params.compressor.thresholdDb}
          unit="dB"
          disabled={!params.compressor.enabled}
          onChange={(thresholdDb) =>
            patch('compressor', { ...params.compressor, thresholdDb })
          }
        />
        <Slider
          label={t('comp.ratio')}
          min={1}
          max={12}
          step={0.1}
          value={params.compressor.ratio}
          disabled={!params.compressor.enabled}
          onChange={(ratio) =>
            patch('compressor', { ...params.compressor, ratio })
          }
        />
        <Slider
          label={t('comp.attack')}
          min={0.001}
          max={0.2}
          step={0.001}
          value={params.compressor.attack}
          unit="s"
          disabled={!params.compressor.enabled}
          onChange={(attack) =>
            patch('compressor', { ...params.compressor, attack })
          }
        />
        <Slider
          label={t('comp.release')}
          min={0.02}
          max={0.8}
          step={0.01}
          value={params.compressor.release}
          unit="s"
          disabled={!params.compressor.enabled}
          onChange={(release) =>
            patch('compressor', { ...params.compressor, release })
          }
        />
        <Slider
          label={t('comp.makeup')}
          min={0}
          max={12}
          step={0.1}
          value={params.compressor.makeupDb}
          unit="dB"
          disabled={!params.compressor.enabled}
          onChange={(makeupDb) =>
            patch('compressor', { ...params.compressor, makeupDb })
          }
        />
      </EffectCard>

      <EffectCard
        title={t('limiter.title')}
        enabled={params.limiter.enabled}
        onToggle={(enabled) => patch('limiter', { ...params.limiter, enabled })}
      >
        <Slider
          label={t('limiter.ceiling')}
          min={-6}
          max={-0.1}
          step={0.1}
          value={params.limiter.ceilingDb}
          unit="dBFS"
          disabled={!params.limiter.enabled}
          onChange={(ceilingDb) =>
            patch('limiter', { ...params.limiter, ceilingDb })
          }
        />
      </EffectCard>
    </section>
  )
}

function EffectCard({
  title,
  enabled,
  onToggle,
  children,
}: {
  title: string
  enabled: boolean
  onToggle: (enabled: boolean) => void
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="effect-block">
      <div className="effect-head">
        <h3>{title}</h3>
        <label className="toggle">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => onToggle(event.target.checked)}
          />
          {enabled ? t('effects.on') : t('effects.off')}
        </label>
      </div>
      {children}
    </div>
  )
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  unit,
  disabled,
  onChange,
}: {
  label: string
  min: number
  max: number
  step: number
  value: number
  unit?: string
  disabled?: boolean
  onChange: (value: number) => void
}) {
  return (
    <label className="slider">
      <span>
        {label}
        <strong>
          {value.toFixed(step < 1 ? 1 : 0)}
          {unit ? ` ${unit}` : ''}
        </strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}
