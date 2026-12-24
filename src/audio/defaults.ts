import type { StudioParams } from '../types/audio'
import { EQ_BAND_COUNT } from '../types/audio'

/** 初期状態。過度に歪まない控えめな値にする */
export function createDefaultParams(): StudioParams {
  return {
    preamp: {
      enabled: true,
      gainDb: 0,
    },
    equalizer: {
      enabled: true,
      bands: Array.from({ length: EQ_BAND_COUNT }, () => 0),
    },
    bassBoost: {
      enabled: true,
      subBassDb: 2.5,
      bassDb: 3,
      lowMidDb: 0.5,
      gainDb: 0,
    },
    stereoWidth: {
      enabled: true,
      width: 1,
    },
    spatialDepth: {
      enabled: true,
      amount: 0.18,
    },
    haas: {
      enabled: false,
      delayMs: 0,
    },
    reverb: {
      enabled: false,
      roomSize: 0.28,
      decay: 0.32,
      wet: 0.16,
      preDelayMs: 12,
    },
    compressor: {
      enabled: true,
      thresholdDb: -18,
      ratio: 3,
      attack: 0.012,
      release: 0.18,
      makeupDb: 1.5,
    },
    limiter: {
      enabled: true,
      ceilingDb: -1,
    },
  }
}

/** パラメーターを複製する。プリセット適用時に参照共有を防ぐ */
export function cloneParams(params: StudioParams): StudioParams {
  return {
    preamp: { ...params.preamp },
    equalizer: {
      enabled: params.equalizer.enabled,
      bands: [...params.equalizer.bands],
    },
    bassBoost: { ...params.bassBoost },
    stereoWidth: { ...params.stereoWidth },
    spatialDepth: { ...params.spatialDepth },
    haas: { ...params.haas },
    reverb: { ...params.reverb },
    compressor: { ...params.compressor },
    limiter: { ...params.limiter },
  }
}

/** dB を線形ゲインへ変換する */
export function dbToGain(db: number): number {
  return 10 ** (db / 20)
}

/** 値を範囲内に収める */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
