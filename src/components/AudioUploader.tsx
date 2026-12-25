import { useRef, useState, type DragEvent } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { AudioMetadata } from '../types/audio'
import { ACCEPTED_MIME } from '../types/audio'
import { formatBytes, formatTime } from '../utils/format'

interface AudioUploaderProps {
  metadata: AudioMetadata | null
  onFile: (file: File) => void
}

export function AudioUploader({ metadata, onFile }: AudioUploaderProps) {
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  const takeFile = (fileList: FileList | null) => {
    const file = fileList?.[0]
    if (file) {
      onFile(file)
    }
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    takeFile(event.dataTransfer.files)
  }

  return (
    <section className="panel">
      <h2>{t('import.title')}</h2>
      <div
        className={dragging ? 'dropzone dragging' : 'dropzone'}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            inputRef.current?.click()
          }
        }}
        role="button"
        tabIndex={0}
      >
        <p>{t('import.drop')}</p>
        <p className="muted">{t('import.formats')}</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_MIME}
          hidden
          onChange={(event) => {
            takeFile(event.target.files)
            // 同じファイルの再選択でも change が発火するよう値を空にする
            event.target.value = ''
          }}
        />
      </div>
      {metadata && (
        <dl className="meta-grid">
          <div>
            <dt>{t('import.fileName')}</dt>
            <dd className="meta-filename" title={metadata.fileName}>
              {metadata.fileName}
            </dd>
          </div>
          <div>
            <dt>{t('import.duration')}</dt>
            <dd>{formatTime(metadata.duration)}</dd>
          </div>
          <div>
            <dt>{t('import.sampleRate')}</dt>
            <dd>{metadata.sampleRate} Hz</dd>
          </div>
          <div>
            <dt>{t('import.channels')}</dt>
            <dd>{metadata.channels}</dd>
          </div>
          <div>
            <dt>{t('import.fileSize')}</dt>
            <dd>{formatBytes(metadata.fileSize)}</dd>
          </div>
        </dl>
      )}
    </section>
  )
}
