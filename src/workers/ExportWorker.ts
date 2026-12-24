import { Mp3Encoder } from '@breezystack/lamejs'
import { encodeWav } from '../audio/wavEncoder'

export type ExportWorkerRequest = {
  format: 'wav16' | 'wav24' | 'mp3'
  sampleRate: number
  bitrate: number
  channels: Float32Array[]
}

export type ExportWorkerResponse =
  | { type: 'progress'; value: number }
  | { type: 'done'; mime: string; buffer: ArrayBuffer }
  | { type: 'error'; message: string }

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<ExportWorkerRequest>) => void) | null
  postMessage: (message: ExportWorkerResponse, transfer?: Transferable[]) => void
}

workerScope.onmessage = (event) => {
  try {
    const { format, sampleRate, bitrate, channels } = event.data
    if (format === 'wav16' || format === 'wav24') {
      workerScope.postMessage({ type: 'progress', value: 0.35 })
      const buffer = encodeWav(
        channels,
        sampleRate,
        format === 'wav16' ? 16 : 24,
      )
      workerScope.postMessage({ type: 'progress', value: 1 })
      workerScope.postMessage(
        { type: 'done', mime: 'audio/wav', buffer },
        [buffer],
      )
      return
    }

    const mp3 = encodeMp3(channels, sampleRate, bitrate, (value) => {
      workerScope.postMessage({ type: 'progress', value })
    })
    const copy = new Uint8Array(mp3.byteLength)
    copy.set(mp3)
    const buffer = copy.buffer
    workerScope.postMessage(
      { type: 'done', mime: 'audio/mpeg', buffer },
      [buffer],
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : 'EXPORT_FAILED'
    workerScope.postMessage({ type: 'error', message })
  }
}

/** Float32 PCM を MP3 へ変換する */
function encodeMp3(
  channels: Float32Array[],
  sampleRate: number,
  bitrate: number,
  onProgress: (value: number) => void,
): Uint8Array {
  const channelCount = Math.min(2, channels.length)
  const encoder = new Mp3Encoder(channelCount, sampleRate, bitrate)
  const left = floatTo16(channels[0] ?? new Float32Array())
  const right = floatTo16(channels[1] ?? channels[0] ?? new Float32Array())
  const block = 1152
  const parts: Uint8Array[] = []

  for (let i = 0; i < left.length; i += block) {
    const leftChunk = left.subarray(i, i + block)
    const rightChunk = right.subarray(i, i + block)
    const encoded =
      channelCount === 1
        ? encoder.encodeBuffer(leftChunk)
        : encoder.encodeBuffer(leftChunk, rightChunk)
    if (encoded.length > 0) {
      parts.push(encoded)
    }
    if (i % (block * 24) === 0) {
      onProgress(Math.min(0.98, i / left.length))
    }
  }

  const flushed = encoder.flush()
  if (flushed.length > 0) {
    parts.push(flushed)
  }
  onProgress(1)

  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const output = new Uint8Array(total)
  let offset = 0
  parts.forEach((part) => {
    output.set(part, offset)
    offset += part.length
  })
  return output
}

function floatTo16(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length)
  for (let i = 0; i < input.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, input[i] ?? 0))
    output[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff
  }
  return output
}
