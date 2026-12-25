import type { KeyboardEvent } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { CompareMode, PlaybackState } from '../types/audio'
import { formatTime } from '../utils/format'
import { ABCompare } from './ABCompare'
import { Waveform } from './Waveform'

interface AudioPlayerProps {
  peaks: Float32Array | null
  playback: PlaybackState
  compareMode: CompareMode
  disabled: boolean
  onToggle: () => void
  onSeek: (time: number) => void
  onVolume: (volume: number) => void
  onCompare: (mode: CompareMode) => void
}

const SEEK_KEY_STEP = 1
const VOLUME_KEY_STEP = 0.05

export function AudioPlayer({
  peaks,
  playback,
  compareMode,
  disabled,
  onToggle,
  onSeek,
  onVolume,
  onCompare,
}: AudioPlayerProps) {
  const { t } = useI18n()
  const progress =
    playback.duration > 0 ? playback.currentTime / playback.duration : 0

  const onSliderSpace = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.code !== 'Space') {
      return false
    }
    // スライダー上の Space でページがスクロールしないようにする
    event.preventDefault()
    if (!event.repeat) {
      // 長押し中は再生状態を往復させない
      onToggle()
    }
    return true
  }

  const onSeekKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (onSliderSpace(event)) {
      return
    }
    if (event.key === 'Home') {
      // 先頭へ一気に戻す
      event.preventDefault()
      onSeek(0)
      return
    }
    if (event.key === 'End') {
      // 終端へ一気に進める
      event.preventDefault()
      onSeek(playback.duration)
      return
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return
    }
    // ネイティブの 0.01 秒ステップを止め、1 秒単位で動かす
    event.preventDefault()
    const delta = event.key === 'ArrowRight' ? SEEK_KEY_STEP : -SEEK_KEY_STEP
    const next = Math.min(
      playback.duration,
      Math.max(0, playback.currentTime + delta),
    )
    onSeek(next)
  }

  const onVolumeKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (onSliderSpace(event)) {
      return
    }
    const increase = event.key === 'ArrowRight' || event.key === 'ArrowUp'
    const decrease = event.key === 'ArrowLeft' || event.key === 'ArrowDown'
    if (!increase && !decrease) {
      return
    }
    // ネイティブの 0.01 ステップを止め、0.05 単位で動かす
    event.preventDefault()
    const delta = increase ? VOLUME_KEY_STEP : -VOLUME_KEY_STEP
    const next = Math.min(1, Math.max(0, playback.volume + delta))
    onVolume(next)
  }

  return (
    <section className="panel">
      <h2>{t('player.title')}</h2>
      <Waveform
        peaks={peaks}
        progress={progress}
        onSeek={(ratio) => onSeek(ratio * playback.duration)}
      />
      <div className="player-row">
        <button
          type="button"
          className="primary"
          disabled={disabled}
          onClick={onToggle}
        >
          {playback.playing ? t('player.pause') : t('player.play')}
        </button>
        <span className="time">
          {formatTime(playback.currentTime)} / {formatTime(playback.duration)}
        </span>
        <label className="slider-inline">
          {t('player.seek')}
          <input
            type="range"
            min={0}
            max={playback.duration || 0}
            step={0.01}
            value={playback.currentTime}
            disabled={disabled}
            aria-valuemin={0}
            aria-valuemax={playback.duration || 0}
            aria-valuenow={playback.currentTime}
            onChange={(event) => onSeek(Number(event.target.value))}
            onKeyDown={onSeekKeyDown}
          />
        </label>
        <label className="slider-inline">
          {t('player.volume')}
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={playback.volume}
            disabled={disabled}
            onChange={(event) => onVolume(Number(event.target.value))}
            onKeyDown={onVolumeKeyDown}
          />
        </label>
      </div>
      <ABCompare
        mode={compareMode}
        disabled={disabled}
        onChange={onCompare}
      />
    </section>
  )
}
