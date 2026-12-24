/** 波形描画用にピークを間引く */
export function extractPeaks(buffer: AudioBuffer, buckets = 1200): Float32Array {
  const peaks = new Float32Array(buckets)
  const channelCount = buffer.numberOfChannels
  const length = buffer.length
  const samplesPerBucket = Math.max(1, Math.floor(length / buckets))

  for (let bucket = 0; bucket < buckets; bucket += 1) {
    const start = bucket * samplesPerBucket
    const end = Math.min(length, start + samplesPerBucket)
    let peak = 0
    for (let channel = 0; channel < channelCount; channel += 1) {
      const data = buffer.getChannelData(channel)
      for (let i = start; i < end; i += 1) {
        const value = Math.abs(data[i] ?? 0)
        if (value > peak) {
          peak = value
        }
      }
    }
    peaks[bucket] = peak
  }

  return peaks
}

/** 左右相関を計算する。1 に近いほど同相、-1 に近いほど逆相 */
export function computeCorrelation(buffer: AudioBuffer): number {
  if (buffer.numberOfChannels < 2) {
    return 1
  }

  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)
  const step = Math.max(1, Math.floor(left.length / 48000))
  let sumL = 0
  let sumR = 0
  let sumLR = 0
  let count = 0

  for (let i = 0; i < left.length; i += step) {
    const l = left[i] ?? 0
    const r = right[i] ?? 0
    sumL += l * l
    sumR += r * r
    sumLR += l * r
    count += 1
  }

  if (count === 0) {
    return 1
  }

  const denom = Math.sqrt(sumL * sumR)
  if (denom < 1e-9) {
    return 1
  }
  return sumLR / denom
}
