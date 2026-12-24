import type { ExportFormat } from '../types/audio'
import type {
  ExportWorkerRequest,
  ExportWorkerResponse,
} from '../workers/ExportWorker'

export interface ExportResult {
  blob: Blob
  fileName: string
}

/** レンダリング済みバッファを Worker で WAV / MP3 にする */
export async function exportBuffer(
  buffer: AudioBuffer,
  format: ExportFormat,
  baseName: string,
  onProgress: (value: number) => void,
): Promise<ExportResult> {
  const prepared = await ensureExportRate(buffer, format)
  const channels = collectChannels(prepared)
  const worker = new Worker(
    new URL('../workers/ExportWorker.ts', import.meta.url),
    { type: 'module' },
  )

  const request: ExportWorkerRequest = {
    format: format.startsWith('mp3') ? 'mp3' : (format as 'wav16' | 'wav24'),
    sampleRate: prepared.sampleRate,
    bitrate: format === 'mp3-320' ? 320 : format === 'mp3-256' ? 256 : 192,
    channels,
  }

  const result = await new Promise<ExportResult>((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<ExportWorkerResponse>) => {
      const message = event.data
      if (message.type === 'progress') {
        onProgress(0.55 + message.value * 0.45)
        return
      }
      if (message.type === 'error') {
        reject(new Error(message.message))
        return
      }
      const extension = message.mime === 'audio/mpeg' ? 'mp3' : 'wav'
      resolve({
        blob: new Blob([message.buffer], { type: message.mime }),
        fileName: `${sanitizeName(baseName)}-12d.${extension}`,
      })
    }
    worker.onerror = () => {
      reject(new Error('EXPORT_FAILED'))
    }
    worker.postMessage(
      request,
      channels.map((channel) => channel.buffer),
    )
  })

  worker.terminate()
  onProgress(1)
  return result
}

function collectChannels(buffer: AudioBuffer): Float32Array[] {
  const channels: Float32Array[] = []
  const count = Math.min(2, buffer.numberOfChannels)
  for (let i = 0; i < count; i += 1) {
    channels.push(buffer.getChannelData(i).slice())
  }
  if (channels.length === 1) {
    channels.push(channels[0].slice())
  }
  return channels
}

/** MP3 が扱えるサンプルレートへ揃える */
async function ensureExportRate(
  buffer: AudioBuffer,
  format: ExportFormat,
): Promise<AudioBuffer> {
  if (!format.startsWith('mp3')) {
    return buffer
  }
  const allowed = [32000, 44100, 48000]
  if (allowed.includes(buffer.sampleRate)) {
    return buffer
  }
  const targetRate = 44100
  const frames = Math.ceil(buffer.duration * targetRate)
  const offline = new OfflineAudioContext(
    Math.min(2, buffer.numberOfChannels),
    frames,
    targetRate,
  )
  const source = offline.createBufferSource()
  source.buffer = buffer
  source.connect(offline.destination)
  source.start(0)
  return offline.startRendering()
}

function sanitizeName(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_') || 'audio'
}

/** ブラウザにダウンロードさせる */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}
