import { useEffect, useRef, useState } from 'react'
import { readCanvasPalette, THEME_EVENT } from '../theme'

interface WaveformProps {
  peaks: Float32Array | null
  progress: number
  onSeek: (ratio: number) => void
}

export function Waveform({ peaks, progress, onSeek }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [themeTick, setThemeTick] = useState(0)

  useEffect(() => {
    const onTheme = () => setThemeTick((value) => value + 1)
    window.addEventListener(THEME_EVENT, onTheme)
    return () => window.removeEventListener(THEME_EVENT, onTheme)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    const palette = readCanvasPalette()
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.floor(width * ratio)
    canvas.height = Math.floor(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, height)
    context.fillStyle = palette.background
    context.fillRect(0, 0, width, height)

    if (!peaks || peaks.length === 0) {
      return
    }

    const mid = height / 2
    const playedX = width * progress
    for (let x = 0; x < width; x += 1) {
      const index = Math.floor((x / width) * peaks.length)
      const peak = peaks[index] ?? 0
      const bar = Math.max(1, peak * (height * 0.86))
      context.fillStyle = x <= playedX ? palette.accent : palette.idle
      context.fillRect(x, mid - bar / 2, 1, bar)
    }
  }, [peaks, progress, themeTick])

  return (
    <canvas
      ref={canvasRef}
      className="waveform"
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const ratio = (event.clientX - rect.left) / rect.width
        onSeek(Math.min(1, Math.max(0, ratio)))
      }}
    />
  )
}
