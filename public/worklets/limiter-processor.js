class StudioLimiterProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    // 目標天井。初期値は -1 dBFS
    this.ceiling = 0.8912509381337456
    this.enabled = true
    this.gain = 1
    this.port.onmessage = (event) => {
      const data = event.data || {}
      if (typeof data.ceiling === 'number') {
        this.ceiling = data.ceiling
      }
      if (typeof data.enabled === 'boolean') {
        this.enabled = data.enabled
      }
    }
  }

  process(inputs, outputs) {
    const input = inputs[0]
    const output = outputs[0]
    if (!input || input.length === 0 || !output || output.length === 0) {
      return true
    }

    const frames = output[0].length
    let peak = 0

    // ブロック内のピークと簡易トゥルーピークを拾う
    for (let channel = 0; channel < input.length; channel += 1) {
      const samples = input[channel]
      if (!samples) {
        continue
      }
      for (let i = 0; i < samples.length; i += 1) {
        const current = Math.abs(samples[i])
        if (current > peak) {
          peak = current
        }
        if (i > 0) {
          const prev = samples[i - 1]
          const mid = Math.abs((prev + samples[i]) * 0.5)
          const quarter = Math.abs(prev * 0.75 + samples[i] * 0.25)
          if (mid > peak) {
            peak = mid
          }
          if (quarter > peak) {
            peak = quarter
          }
        }
      }
    }

    let target = 1
    if (this.enabled && peak > this.ceiling && peak > 0) {
      target = this.ceiling / peak
    }

    // アタックは速く、リリースは緩やかにする
    if (target < this.gain) {
      this.gain = target
    } else {
      this.gain += (target - this.gain) * 0.08
    }

    for (let channel = 0; channel < output.length; channel += 1) {
      const source = input[channel] || input[0]
      const dest = output[channel]
      if (!source || !dest) {
        continue
      }
      for (let i = 0; i < frames; i += 1) {
        dest[i] = source[i] * this.gain
      }
    }

    return true
  }
}

registerProcessor('studio-limiter', StudioLimiterProcessor)
