/** 対応する読み込み形式。デコード可否はブラウザ依存。 */
export const ACCEPTED_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.flac',
  '.ogg',
  '.m4a',
  '.aac',
] as const

/** ファイル選択の accept 属性 */
export const ACCEPTED_MIME =
  'audio/mpeg,audio/wav,audio/wave,audio/x-wav,audio/flac,audio/ogg,audio/mp4,audio/aac,audio/x-m4a,.mp3,.wav,.flac,.ogg,.m4a,.aac'

/** 10バンドEQの中心周波数 */
export const EQ_FREQUENCIES = [
  31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
] as const

/** EQバンド数 */
export const EQ_BAND_COUNT = EQ_FREQUENCIES.length

/** 書き出し形式 */
export type ExportFormat = 'wav16' | 'wav24' | 'mp3-320' | 'mp3-256' | 'mp3-192'

/** A/B比較の対象 */
export type CompareMode = 'original' | 'processed'

/** 読み込み済み音源のメタデータ */
export interface AudioMetadata {
  fileName: string
  duration: number
  sampleRate: number
  channels: number
  fileSize: number
}

/** Preamp 設定 */
export interface PreampParams {
  enabled: boolean
  gainDb: number
}

/** 10バンドEQ設定 */
export interface EqualizerParams {
  enabled: boolean
  bands: number[]
}

/** Bass Boost 設定 */
export interface BassBoostParams {
  enabled: boolean
  subBassDb: number
  bassDb: number
  lowMidDb: number
  gainDb: number
}

/** Stereo Width 設定。width は 0〜2（100% = 1） */
export interface StereoWidthParams {
  enabled: boolean
  width: number
}

/** Spatial Depth 設定。amount は 0〜1 */
export interface SpatialDepthParams {
  enabled: boolean
  amount: number
}

/** Haas Effect 設定 */
export interface HaasParams {
  enabled: boolean
  delayMs: number
}

/** Reverb 設定 */
export interface ReverbParams {
  enabled: boolean
  roomSize: number
  decay: number
  wet: number
  preDelayMs: number
}

/** Compressor 設定 */
export interface CompressorParams {
  enabled: boolean
  thresholdDb: number
  ratio: number
  attack: number
  release: number
  makeupDb: number
}

/** Limiter 設定 */
export interface LimiterParams {
  enabled: boolean
  ceilingDb: number
}

/** スタジオ全体のパラメーター */
export interface StudioParams {
  preamp: PreampParams
  equalizer: EqualizerParams
  bassBoost: BassBoostParams
  stereoWidth: StereoWidthParams
  spatialDepth: SpatialDepthParams
  haas: HaasParams
  reverb: ReverbParams
  compressor: CompressorParams
  limiter: LimiterParams
}

/** プリセット定義 */
export interface StudioPreset {
  id: string
  nameKey: string
  params: StudioParams
  custom?: boolean
}

/** デコード済み音源 */
export interface LoadedAudio {
  buffer: AudioBuffer
  metadata: AudioMetadata
  peaks: Float32Array
  correlation: number
}

/** エンジンからUIへ渡す再生状態 */
export interface PlaybackState {
  playing: boolean
  currentTime: number
  duration: number
  volume: number
}
