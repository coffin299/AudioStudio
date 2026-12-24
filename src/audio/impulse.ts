/** 残響用インパルス応答を生成する */
export function createImpulseResponse(
  context: BaseAudioContext,
  durationSec: number,
  decay: number,
  roomSize: number,
  earlyOnly: boolean,
): AudioBuffer {
  const sampleRate = context.sampleRate
  const length = Math.max(1, Math.floor(sampleRate * durationSec))
  const impulse = context.createBuffer(2, length, sampleRate)
  const size = Math.min(1, Math.max(0.05, roomSize))
  const decayShape = Math.min(4, Math.max(0.4, decay * 3))

  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i += 1) {
      const t = i / length
      const envelope = (1 - t) ** decayShape
      // 後半のノイズを抑え、音像をぼかしすぎない
      const noise = (Math.random() * 2 - 1) * envelope * size
      data[i] = earlyOnly ? noise * 0.35 : noise
    }

    // 初期反射を数点だけ足して奥行きを出す
    const taps = earlyOnly
      ? [0.009, 0.016, 0.023, 0.031]
      : [0.012, 0.021, 0.034, 0.048, 0.067]
    taps.forEach((seconds, index) => {
      const position = Math.min(
        length - 1,
        Math.floor(seconds * sampleRate * (0.75 + size)),
      )
      const polarity = channel === 0 ? 1 : -0.86
      data[position] += polarity * (0.42 - index * 0.06) * size
    })
  }

  return impulse
}
