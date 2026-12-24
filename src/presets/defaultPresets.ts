import { cloneParams, createDefaultParams } from '../audio/defaults'
import type { StudioParams, StudioPreset } from '../types/audio'

/** 既定パラメーターをベースに差分を載せる */
function withOverrides(
  mutate: (params: StudioParams) => void,
): StudioParams {
  const params = createDefaultParams()
  mutate(params)
  return params
}

/** 標準プリセット。Rotation は実装せず、定位は固定する */
export const DEFAULT_PRESETS: StudioPreset[] = [
  {
    id: '8d-style',
    nameKey: 'preset.8d',
    params: withOverrides((params) => {
      // 8D Style: Bass 控えめ、Width 115%、Depth 20%、Reverb 控えめ
      params.bassBoost.subBassDb = 1.5
      params.bassBoost.bassDb = 2
      params.bassBoost.lowMidDb = 0.4
      params.stereoWidth.width = 1.15
      params.spatialDepth.amount = 0.2
      params.reverb.enabled = true
      params.reverb.wet = 0.12
      params.reverb.roomSize = 0.24
      params.reverb.decay = 0.28
      params.haas.enabled = false
    }),
  },
  {
    id: '12d-bass-boost',
    nameKey: 'preset.12d',
    params: withOverrides((params) => {
      // 12D Bass Boost: Sub/Bass 強調、Width 125%、Depth 35%、Compressor ON
      params.bassBoost.subBassDb = 6.5
      params.bassBoost.bassDb = 5.5
      params.bassBoost.lowMidDb = 1.2
      params.bassBoost.gainDb = 1
      params.stereoWidth.width = 1.25
      params.spatialDepth.amount = 0.35
      params.compressor.enabled = true
      params.compressor.thresholdDb = -16
      params.compressor.ratio = 3.5
      params.limiter.enabled = true
      params.haas.enabled = false
    }),
  },
  {
    id: 'ultra-bass',
    nameKey: 'preset.ultraBass',
    params: withOverrides((params) => {
      // Ultra Bass: 低域強調、Low Mid を整理、Limiter ON
      params.bassBoost.subBassDb = 8
      params.bassBoost.bassDb = 6.5
      params.bassBoost.lowMidDb = -1.5
      params.bassBoost.gainDb = 1.5
      params.equalizer.bands[0] = 3
      params.equalizer.bands[1] = 2.5
      params.equalizer.bands[3] = -1.5
      params.compressor.enabled = true
      params.compressor.thresholdDb = -14
      params.limiter.enabled = true
      params.limiter.ceilingDb = -1
    }),
  },
  {
    id: 'wide-stereo',
    nameKey: 'preset.wide',
    params: withOverrides((params) => {
      // Wide Stereo: Width 150%、Depth 控えめ、Reverb 控えめ
      params.stereoWidth.width = 1.5
      params.spatialDepth.amount = 0.16
      params.reverb.enabled = true
      params.reverb.wet = 0.1
      params.bassBoost.subBassDb = 1.5
      params.bassBoost.bassDb = 1.8
    }),
  },
  {
    id: 'vocal-enhancement',
    nameKey: 'preset.vocal',
    params: withOverrides((params) => {
      // Vocal Enhancement: Low Mid 整理、Presence と高域を適度に強調
      params.bassBoost.subBassDb = 0.5
      params.bassBoost.bassDb = 0.8
      params.bassBoost.lowMidDb = -2.5
      params.equalizer.bands[3] = -2
      params.equalizer.bands[4] = -1
      params.equalizer.bands[6] = 2.2
      params.equalizer.bands[7] = 2.8
      params.equalizer.bands[8] = 1.6
      params.spatialDepth.amount = 0.1
      params.stereoWidth.width = 1.05
      params.compressor.thresholdDb = -20
      params.compressor.ratio = 2.6
    }),
  },
]

/** カスタムプリセットの初期値 */
export function createCustomPreset(
  name: string,
  params: StudioParams,
): StudioPreset {
  return {
    id: `custom-${Date.now()}`,
    nameKey: name,
    params: cloneParams(params),
    custom: true,
  }
}
