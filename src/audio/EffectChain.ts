import { clamp, dbToGain } from './defaults'
import { createImpulseResponse } from './impulse'
import type { StudioParams } from '../types/audio'
import { EQ_FREQUENCIES } from '../types/audio'

export interface EffectChainNodes {
  input: GainNode
  output: GainNode
  apply: (params: StudioParams, mono: boolean) => void
  dispose: () => void
}

interface StereoWidthNodes {
  input: GainNode
  output: GainNode
  splitter: ChannelSplitterNode
  merger: ChannelMergerNode
  midGainL: GainNode
  midGainR: GainNode
  sideGainL: GainNode
  sideGainR: GainNode
  midSum: GainNode
  sideSum: GainNode
  sideWidth: GainNode
  outL: GainNode
  outR: GainNode
  invertSide: GainNode
}

/** リアルタイム試聴と書き出しで同じグラフを組み立てる */
export async function createEffectChain(
  context: BaseAudioContext,
  workletReady: boolean,
): Promise<EffectChainNodes> {
  const input = context.createGain()
  const output = context.createGain()

  const preamp = context.createGain()
  const eqFilters = EQ_FREQUENCIES.map((frequency) => {
    const filter = context.createBiquadFilter()
    filter.type = 'peaking'
    filter.frequency.value = frequency
    filter.Q.value = 1.15
    filter.gain.value = 0
    return filter
  })

  const bassSub = context.createBiquadFilter()
  bassSub.type = 'peaking'
  bassSub.frequency.value = 40
  bassSub.Q.value = 0.9

  const bassMain = context.createBiquadFilter()
  bassMain.type = 'lowshelf'
  bassMain.frequency.value = 95
  bassMain.gain.value = 0

  const bassLowMid = context.createBiquadFilter()
  bassLowMid.type = 'peaking'
  bassLowMid.frequency.value = 250
  bassLowMid.Q.value = 0.85

  const bassMakeup = context.createGain()

  const width = createStereoWidth(context)
  const spatial = createSpatialDepth(context)
  const haas = createHaas(context)
  const reverb = createReverb(context)
  const compressor = context.createDynamicsCompressor()
  const compressorMakeup = context.createGain()
  const limiter = await createLimiter(context, workletReady)

  // 仕様どおりの直列接続
  input.connect(preamp)
  let cursor: AudioNode = preamp
  eqFilters.forEach((filter) => {
    cursor.connect(filter)
    cursor = filter
  })
  cursor.connect(bassSub)
  bassSub.connect(bassMain)
  bassMain.connect(bassLowMid)
  bassLowMid.connect(bassMakeup)
  bassMakeup.connect(width.input)
  width.output.connect(spatial.input)
  spatial.output.connect(haas.input)
  haas.output.connect(reverb.input)
  reverb.output.connect(compressor)
  compressor.connect(compressorMakeup)
  compressorMakeup.connect(limiter.input)
  limiter.output.connect(output)

  const apply = (params: StudioParams, mono: boolean) => {
    // Preamp
    preamp.gain.setTargetAtTime(
      params.preamp.enabled ? dbToGain(params.preamp.gainDb) : 1,
      context.currentTime,
      0.01,
    )

    // 10バンドEQ
    eqFilters.forEach((filter, index) => {
      const gain = params.equalizer.enabled
        ? (params.equalizer.bands[index] ?? 0)
        : 0
      filter.gain.setTargetAtTime(gain, context.currentTime, 0.01)
    })

    // Bass Boost。マスターゲインを各帯域へ配分する
    const bassOn = params.bassBoost.enabled
    const master = bassOn ? params.bassBoost.gainDb : 0
    bassSub.gain.setTargetAtTime(
      bassOn ? params.bassBoost.subBassDb + master : 0,
      context.currentTime,
      0.015,
    )
    bassMain.gain.setTargetAtTime(
      bassOn ? params.bassBoost.bassDb + master * 0.7 : 0,
      context.currentTime,
      0.015,
    )
    bassLowMid.gain.setTargetAtTime(
      bassOn ? params.bassBoost.lowMidDb + master * 0.35 : 0,
      context.currentTime,
      0.015,
    )
    // 低域を持ち上げた分だけ全体を少し下げ、クリップを抑える
    const bassLift = bassOn
      ? Math.max(
          0,
          params.bassBoost.subBassDb,
          params.bassBoost.bassDb,
          params.bassBoost.gainDb,
        )
      : 0
    bassMakeup.gain.setTargetAtTime(
      dbToGain(-bassLift * 0.18),
      context.currentTime,
      0.02,
    )

    // モノラルでは Side を広げない
    const widthValue =
      params.stereoWidth.enabled && !mono ? params.stereoWidth.width : 1
    width.sideWidth.gain.setTargetAtTime(widthValue, context.currentTime, 0.02)

    spatial.apply(params.spatialDepth.enabled ? params.spatialDepth.amount : 0)
    haas.apply(
      params.haas.enabled && !mono ? params.haas.delayMs : 0,
    )
    reverb.apply(params.reverb)

    // Compressor
    if (params.compressor.enabled) {
      compressor.threshold.setTargetAtTime(
        params.compressor.thresholdDb,
        context.currentTime,
        0.01,
      )
      compressor.ratio.setTargetAtTime(
        params.compressor.ratio,
        context.currentTime,
        0.01,
      )
      compressor.attack.setTargetAtTime(
        params.compressor.attack,
        context.currentTime,
        0.01,
      )
      compressor.release.setTargetAtTime(
        params.compressor.release,
        context.currentTime,
        0.01,
      )
      compressor.knee.setTargetAtTime(8, context.currentTime, 0.01)
      compressorMakeup.gain.setTargetAtTime(
        dbToGain(params.compressor.makeupDb),
        context.currentTime,
        0.01,
      )
    } else {
      compressor.threshold.setTargetAtTime(0, context.currentTime, 0.01)
      compressor.ratio.setTargetAtTime(1, context.currentTime, 0.01)
      compressorMakeup.gain.setTargetAtTime(1, context.currentTime, 0.01)
    }

    limiter.apply(params.limiter.enabled, params.limiter.ceilingDb)
  }

  const dispose = () => {
    input.disconnect()
    output.disconnect()
    width.dispose()
    spatial.dispose()
    haas.dispose()
    reverb.dispose()
    limiter.dispose()
  }

  return { input, output, apply, dispose }
}

/** Mid/Side 方式のステレオ幅 */
function createStereoWidth(context: BaseAudioContext): StereoWidthNodes & {
  dispose: () => void
} {
  const input = context.createGain()
  const output = context.createGain()
  const splitter = context.createChannelSplitter(2)
  const merger = context.createChannelMerger(2)

  const midGainL = context.createGain()
  const midGainR = context.createGain()
  midGainL.gain.value = 0.5
  midGainR.gain.value = 0.5

  const sideGainL = context.createGain()
  const sideGainR = context.createGain()
  sideGainL.gain.value = 0.5
  sideGainR.gain.value = -0.5

  const midSum = context.createGain()
  const sideSum = context.createGain()
  const sideWidth = context.createGain()
  sideWidth.gain.value = 1

  const outL = context.createGain()
  const outR = context.createGain()
  const invertSide = context.createGain()
  invertSide.gain.value = -1

  input.connect(splitter)
  splitter.connect(midGainL, 0)
  splitter.connect(midGainR, 1)
  midGainL.connect(midSum)
  midGainR.connect(midSum)

  splitter.connect(sideGainL, 0)
  splitter.connect(sideGainR, 1)
  sideGainL.connect(sideSum)
  sideGainR.connect(sideSum)
  sideSum.connect(sideWidth)

  midSum.connect(outL)
  sideWidth.connect(outL)
  midSum.connect(outR)
  sideWidth.connect(invertSide)
  invertSide.connect(outR)

  outL.connect(merger, 0, 0)
  outR.connect(merger, 0, 1)
  merger.connect(output)

  return {
    input,
    output,
    splitter,
    merger,
    midGainL,
    midGainR,
    sideGainL,
    sideGainR,
    midSum,
    sideSum,
    sideWidth,
    outL,
    outR,
    invertSide,
    dispose: () => {
      input.disconnect()
      output.disconnect()
    },
  }
}

/** 奥行き用の短い空間処理。定位は回転させない */
function createSpatialDepth(context: BaseAudioContext): {
  input: GainNode
  output: GainNode
  apply: (amount: number) => void
  dispose: () => void
} {
  const input = context.createGain()
  const output = context.createGain()
  const dry = context.createGain()
  const wet = context.createGain()
  const preDelay = context.createDelay(0.2)
  const convolver = context.createConvolver()
  const highShelf = context.createBiquadFilter()
  highShelf.type = 'highshelf'
  highShelf.frequency.value = 4200
  highShelf.gain.value = -2.5
  const width = context.createGain()

  convolver.buffer = createImpulseResponse(context, 0.28, 0.45, 0.35, true)
  preDelay.delayTime.value = 0.012
  dry.gain.value = 1
  wet.gain.value = 0
  width.gain.value = 1

  input.connect(dry)
  dry.connect(output)
  input.connect(preDelay)
  preDelay.connect(convolver)
  convolver.connect(highShelf)
  highShelf.connect(width)
  width.connect(wet)
  wet.connect(output)

  return {
    input,
    output,
    apply: (amount: number) => {
      const depth = clamp(amount, 0, 1)
      dry.gain.setTargetAtTime(1 - depth * 0.22, context.currentTime, 0.03)
      wet.gain.setTargetAtTime(depth * 0.34, context.currentTime, 0.03)
      highShelf.gain.setTargetAtTime(-1.2 - depth * 3.2, context.currentTime, 0.03)
      // ごく弱いステレオ強調。定位の回転はしない
      width.gain.setTargetAtTime(1 + depth * 0.12, context.currentTime, 0.03)
    },
    dispose: () => {
      input.disconnect()
      output.disconnect()
    },
  }
}

/** 右チャンネルだけ遅らせる Haas。初期状態は 0ms */
function createHaas(context: BaseAudioContext): {
  input: GainNode
  output: GainNode
  apply: (delayMs: number) => void
  dispose: () => void
} {
  const input = context.createGain()
  const output = context.createGain()
  const splitter = context.createChannelSplitter(2)
  const merger = context.createChannelMerger(2)
  const delay = context.createDelay(0.05)
  delay.delayTime.value = 0

  input.connect(splitter)
  splitter.connect(merger, 0, 0)
  splitter.connect(delay, 1)
  delay.connect(merger, 0, 1)
  merger.connect(output)

  return {
    input,
    output,
    apply: (delayMs: number) => {
      const seconds = clamp(delayMs, 0, 30) / 1000
      delay.delayTime.setTargetAtTime(seconds, context.currentTime, 0.01)
    },
    dispose: () => {
      input.disconnect()
      output.disconnect()
    },
  }
}

/** 独立した Reverb */
function createReverb(context: BaseAudioContext): {
  input: GainNode
  output: GainNode
  apply: (params: StudioParams['reverb']) => void
  dispose: () => void
} {
  const input = context.createGain()
  const output = context.createGain()
  const dry = context.createGain()
  const wet = context.createGain()
  const preDelay = context.createDelay(0.25)
  const convolver = context.createConvolver()
  let lastKey = ''

  dry.gain.value = 1
  wet.gain.value = 0
  convolver.buffer = createImpulseResponse(context, 0.8, 0.4, 0.3, false)

  input.connect(dry)
  dry.connect(output)
  input.connect(preDelay)
  preDelay.connect(convolver)
  convolver.connect(wet)
  wet.connect(output)

  return {
    input,
    output,
    apply: (params) => {
      const enabled = params.enabled
      const wetAmount = enabled ? clamp(params.wet, 0, 1) : 0
      dry.gain.setTargetAtTime(1 - wetAmount * 0.55, context.currentTime, 0.03)
      wet.gain.setTargetAtTime(wetAmount, context.currentTime, 0.03)
      preDelay.delayTime.setTargetAtTime(
        clamp(params.preDelayMs, 0, 120) / 1000,
        context.currentTime,
        0.02,
      )

      const key = `${params.roomSize.toFixed(2)}:${params.decay.toFixed(2)}`
      if (key !== lastKey) {
        lastKey = key
        const duration = 0.35 + clamp(params.decay, 0.05, 1) * 1.8
        convolver.buffer = createImpulseResponse(
          context,
          duration,
          params.decay,
          params.roomSize,
          false,
        )
      }
    },
    dispose: () => {
      input.disconnect()
      output.disconnect()
    },
  }
}

/** Worklet が使えればピークリミッター、使えなければコンプレッサーで代用する */
async function createLimiter(
  context: BaseAudioContext,
  workletReady: boolean,
): Promise<{
  input: GainNode
  output: GainNode
  apply: (enabled: boolean, ceilingDb: number) => void
  dispose: () => void
}> {
  const input = context.createGain()
  const output = context.createGain()

  if (workletReady) {
    try {
      const node = new AudioWorkletNode(context, 'studio-limiter', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      })
      input.connect(node)
      node.connect(output)
      return {
        input,
        output,
        apply: (enabled, ceilingDb) => {
          node.port.postMessage({
            enabled,
            ceiling: dbToGain(ceilingDb),
          })
        },
        dispose: () => {
          input.disconnect()
          output.disconnect()
          node.disconnect()
        },
      }
    } catch {
      // Worklet 生成に失敗したらフォールバックへ進む
    }
  }

  const fallback = context.createDynamicsCompressor()
  fallback.threshold.value = -1
  fallback.knee.value = 0
  fallback.ratio.value = 20
  fallback.attack.value = 0.002
  fallback.release.value = 0.08
  input.connect(fallback)
  fallback.connect(output)

  return {
    input,
    output,
    apply: (enabled, ceilingDb) => {
      fallback.threshold.setTargetAtTime(
        enabled ? ceilingDb : 0,
        context.currentTime,
        0.01,
      )
      fallback.ratio.setTargetAtTime(enabled ? 20 : 1, context.currentTime, 0.01)
    },
    dispose: () => {
      input.disconnect()
      output.disconnect()
    },
  }
}

/** Worklet モジュールを読み込む。失敗時は false */
export async function loadLimiterWorklet(
  context: BaseAudioContext,
): Promise<boolean> {
  if (!('audioWorklet' in context) || !context.audioWorklet) {
    return false
  }
  try {
    const url = `${import.meta.env.BASE_URL}worklets/limiter-processor.js`
    await context.audioWorklet.addModule(url)
    return true
  } catch {
    return false
  }
}
