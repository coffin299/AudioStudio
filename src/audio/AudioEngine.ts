import { createDefaultParams } from './defaults'
import {
  createEffectChain,
  loadLimiterWorklet,
  type EffectChainNodes,
} from './EffectChain'
import type {
  CompareMode,
  LoadedAudio,
  PlaybackState,
  StudioParams,
} from '../types/audio'
import { computeCorrelation, extractPeaks } from '../utils/waveform'

const MAX_FILE_BYTES = 180 * 1024 * 1024

export class AudioEngine {
  private context: AudioContext | null = null
  private loaded: LoadedAudio | null = null
  private chain: EffectChainNodes | null = null
  private source: AudioBufferSourceNode | null = null
  private dryGain: GainNode | null = null
  private wetGain: GainNode | null = null
  private masterGain: GainNode | null = null
  private params: StudioParams = createDefaultParams()
  private compareMode: CompareMode = 'processed'
  private playing = false
  private offset = 0
  private startedAt = 0
  private volume = 0.9
  private workletReady = false
  private rafId = 0
  private onTick: ((state: PlaybackState) => void) | null = null

  /** UI へ再生位置を通知するコールバックを登録する */
  setTickHandler(handler: ((state: PlaybackState) => void) | null): void {
    this.onTick = handler
  }

  getLoaded(): LoadedAudio | null {
    return this.loaded
  }

  getParams(): StudioParams {
    return this.params
  }

  /** ファイルを端末内でデコードする。外部へは送らない */
  async loadFile(file: File): Promise<LoadedAudio> {
    if (file.size > MAX_FILE_BYTES) {
      throw new Error('FILE_TOO_LARGE')
    }

    const context = await this.ensureContext()
    const arrayBuffer = await file.arrayBuffer()

    let decoded: AudioBuffer
    try {
      decoded = await context.decodeAudioData(arrayBuffer.slice(0))
    } catch {
      throw new Error('DECODE_FAILED')
    }

    this.stopSource()
    this.loaded = {
      buffer: decoded,
      metadata: {
        fileName: file.name,
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
        fileSize: file.size,
      },
      peaks: extractPeaks(decoded),
      correlation: computeCorrelation(decoded),
    }
    this.offset = 0
    this.playing = false
    this.emitTick()
    return this.loaded
  }

  /** パラメーターを再生を止めずに反映する */
  setParams(params: StudioParams): void {
    this.params = params
    if (this.chain && this.loaded) {
      this.chain.apply(params, this.loaded.buffer.numberOfChannels < 2)
    }
  }

  setCompareMode(mode: CompareMode): void {
    this.compareMode = mode
    this.applyCompareGains()
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume))
    if (this.masterGain && this.context) {
      this.masterGain.gain.setTargetAtTime(
        this.volume,
        this.context.currentTime,
        0.01,
      )
    }
    this.emitTick()
  }

  async play(): Promise<void> {
    if (!this.loaded) {
      return
    }
    const context = await this.ensureContext()
    if (context.state === 'suspended') {
      await context.resume()
    }
    if (this.playing) {
      return
    }
    // 手動シークでも自然終了でも、終端なら先頭から再開する
    if (this.offset >= this.loaded.buffer.duration) {
      this.offset = 0
    }
    this.startSource(this.offset)
    this.playing = true
    this.startTicker()
  }

  pause(): void {
    if (!this.playing || !this.context) {
      return
    }
    this.offset = this.getCurrentTime()
    this.stopSource()
    this.playing = false
    this.emitTick()
  }

  async toggle(): Promise<void> {
    if (this.playing) {
      this.pause()
      return
    }
    await this.play()
  }

  /** 再生位置を維持したままシークする */
  async seek(time: number): Promise<void> {
    if (!this.loaded) {
      return
    }
    const duration = this.loaded.buffer.duration
    // シーク先は 0 以上 duration 以下へ収める
    const next = Math.min(duration, Math.max(0, time))
    const wasPlaying = this.playing
    this.stopSource()
    this.stopTicker()
    this.playing = false
    // 終端へのシークは停止位置として残し、次の再生で先頭へ戻す
    if (next >= duration) {
      this.offset = duration
      this.emitTick()
      return
    }
    this.offset = next
    if (wasPlaying) {
      await this.play()
      return
    }
    this.emitTick()
  }

  getCurrentTime(): number {
    if (!this.loaded) {
      return 0
    }
    if (!this.playing || !this.context) {
      return this.offset
    }
    const elapsed = this.context.currentTime - this.startedAt
    return Math.min(this.loaded.buffer.duration, this.offset + elapsed)
  }

  getPlaybackState(): PlaybackState {
    return {
      playing: this.playing,
      currentTime: this.getCurrentTime(),
      duration: this.loaded?.buffer.duration ?? 0,
      volume: this.volume,
    }
  }

  /** 同じチェーンでオフラインレンダリングする */
  async renderProcessed(): Promise<AudioBuffer> {
    if (!this.loaded) {
      throw new Error('NO_AUDIO')
    }

    const sourceBuffer = this.loaded.buffer
    const channels = Math.max(2, sourceBuffer.numberOfChannels)
    const offline = new OfflineAudioContext(
      channels,
      sourceBuffer.length,
      sourceBuffer.sampleRate,
    )
    const workletReady = await loadLimiterWorklet(offline)
    const chain = await createEffectChain(offline, workletReady)
    chain.apply(this.params, sourceBuffer.numberOfChannels < 2)

    const renderBuffer = this.toStereoBuffer(offline, sourceBuffer)
    const source = offline.createBufferSource()
    source.buffer = renderBuffer
    source.connect(chain.input)
    chain.output.connect(offline.destination)
    source.start(0)
    const rendered = await offline.startRendering()
    chain.dispose()
    return rendered
  }

  dispose(): void {
    this.stopTicker()
    this.stopSource()
    this.chain?.dispose()
    this.chain = null
    this.loaded = null
    if (this.context) {
      void this.context.close()
      this.context = null
    }
  }

  private async ensureContext(): Promise<AudioContext> {
    if (!this.context) {
      this.context = new AudioContext()
      this.workletReady = await loadLimiterWorklet(this.context)
      this.masterGain = this.context.createGain()
      this.masterGain.gain.value = this.volume
      this.masterGain.connect(this.context.destination)
      this.dryGain = this.context.createGain()
      this.wetGain = this.context.createGain()
      this.chain = await createEffectChain(this.context, this.workletReady)
      this.dryGain.connect(this.masterGain)
      this.chain.output.connect(this.wetGain)
      this.wetGain.connect(this.masterGain)
      this.applyCompareGains()
      this.chain.apply(
        this.params,
        (this.loaded?.buffer.numberOfChannels ?? 2) < 2,
      )
    }
    return this.context
  }

  private startSource(offset: number): void {
    if (!this.context || !this.loaded || !this.dryGain || !this.chain) {
      return
    }
    this.stopSource()
    const duration = this.loaded.buffer.duration
    // duration ちょうどの start は即終了や例外になりうるので直前へ収める
    const startOffset = Math.min(
      Math.max(0, offset),
      Math.max(0, duration - 1e-4),
    )
    const source = this.context.createBufferSource()
    source.buffer = this.toStereoBuffer(this.context, this.loaded.buffer)
    source.connect(this.dryGain)
    source.connect(this.chain.input)
    source.onended = () => {
      // 差し替え済みソースの遅延 ended で再生状態を壊さない
      if (this.source !== source) {
        return
      }
      this.playing = false
      this.offset = duration
      this.source = null
      this.emitTick()
    }
    source.start(0, startOffset)
    this.source = source
    this.startedAt = this.context.currentTime
    this.offset = startOffset
  }

  private stopSource(): void {
    if (!this.source) {
      return
    }
    const current = this.source
    // 先に参照を外し、遅延 ended が現行ソースと一致しないようにする
    this.source = null
    try {
      current.stop()
    } catch {
      // 既に停止済みなら無視する
    }
    current.disconnect()
  }

  private applyCompareGains(): void {
    if (!this.context || !this.dryGain || !this.wetGain) {
      return
    }
    const original = this.compareMode === 'original'
    this.dryGain.gain.setTargetAtTime(
      original ? 1 : 0,
      this.context.currentTime,
      0.01,
    )
    this.wetGain.gain.setTargetAtTime(
      original ? 0 : 1,
      this.context.currentTime,
      0.01,
    )
  }

  /** モノラルは左右同一のステレオへ揃える。Width 処理は mono フラグで抑制する */
  private toStereoBuffer(
    context: BaseAudioContext,
    buffer: AudioBuffer,
  ): AudioBuffer {
    if (buffer.numberOfChannels >= 2) {
      return buffer
    }
    const stereo = context.createBuffer(2, buffer.length, buffer.sampleRate)
    stereo.copyToChannel(buffer.getChannelData(0), 0)
    stereo.copyToChannel(buffer.getChannelData(0), 1)
    return stereo
  }

  private startTicker(): void {
    this.stopTicker()
    const tick = () => {
      this.emitTick()
      if (this.playing) {
        this.rafId = requestAnimationFrame(tick)
      }
    }
    this.rafId = requestAnimationFrame(tick)
  }

  private stopTicker(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = 0
    }
  }

  private emitTick(): void {
    this.onTick?.(this.getPlaybackState())
  }
}
