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
            onChange={(event) => onSeek(Number(event.target.value))}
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
            onChange={(event) => onVolume(Number(event.target.value))}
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
