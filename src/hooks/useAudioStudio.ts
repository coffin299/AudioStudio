import { useCallback, useEffect, useState } from 'react'
import { AudioEngine } from '../audio/AudioEngine'
import { cloneParams } from '../audio/defaults'
import { downloadBlob, exportBuffer } from '../audio/Exporter'
import { DEFAULT_PRESETS, createCustomPreset } from '../presets/defaultPresets'
import { loadCustomPresets, saveCustomPresets } from '../presets/storage'
import type {
  CompareMode,
  ExportFormat,
  LoadedAudio,
  PlaybackState,
  StudioParams,
  StudioPreset,
} from '../types/audio'
import { ACCEPTED_EXTENSIONS } from '../types/audio'
import { getExtension } from '../utils/format'

const INITIAL_PRESET =
  DEFAULT_PRESETS.find((preset) => preset.id === '12d-bass-boost') ??
  DEFAULT_PRESETS[0]

export function useAudioStudio() {
  const [engine] = useState(() => new AudioEngine())
  const [loaded, setLoaded] = useState<LoadedAudio | null>(null)
  const [params, setParams] = useState<StudioParams>(() =>
    cloneParams(INITIAL_PRESET.params),
  )
  const [playback, setPlayback] = useState<PlaybackState>({
    playing: false,
    currentTime: 0,
    duration: 0,
    volume: 0.9,
  })
  const [compareMode, setCompareMode] = useState<CompareMode>('processed')
  const [errorKey, setErrorKey] = useState<string | null>(null)
  const [exportProgress, setExportProgress] = useState<number | null>(null)
  const [activePresetId, setActivePresetId] = useState('12d-bass-boost')
  const [customPresets, setCustomPresets] = useState<StudioPreset[]>(() =>
    loadCustomPresets(),
  )

  useEffect(() => {
    engine.setTickHandler(setPlayback)
    engine.setParams(params)
    return () => {
      engine.setTickHandler(null)
    }
  }, [engine, params])

  const applyParams = useCallback(
    (next: StudioParams, presetId?: string) => {
      const cloned = cloneParams(next)
      setParams(cloned)
      engine.setParams(cloned)
      if (presetId) {
        setActivePresetId(presetId)
      } else {
        setActivePresetId('custom-live')
      }
    },
    [engine],
  )

  const loadFile = useCallback(
    async (file: File) => {
      setErrorKey(null)
      const extension = getExtension(file.name)
      const looksAudio =
        file.type.startsWith('audio/') ||
        ACCEPTED_EXTENSIONS.includes(
          extension as (typeof ACCEPTED_EXTENSIONS)[number],
        )
      if (!looksAudio) {
        setErrorKey('error.unsupported')
        return
      }
      try {
        const result = await engine.loadFile(file)
        setLoaded(result)
        engine.setParams(params)
        engine.setCompareMode(compareMode)
      } catch (error) {
        const message = error instanceof Error ? error.message : ''
        if (message === 'FILE_TOO_LARGE') {
          setErrorKey('error.tooLarge')
        } else if (message === 'DECODE_FAILED') {
          setErrorKey('error.decode')
        } else {
          setErrorKey('error.memory')
        }
      }
    },
    [compareMode, engine, params],
  )

  const togglePlay = useCallback(async () => {
    if (!loaded) {
      setErrorKey('error.noAudio')
      return
    }
    await engine.toggle()
  }, [engine, loaded])

  const seek = useCallback(
    async (time: number) => {
      await engine.seek(time)
    },
    [engine],
  )

  const setVolume = useCallback(
    (volume: number) => {
      engine.setVolume(volume)
    },
    [engine],
  )

  const changeCompare = useCallback(
    (mode: CompareMode) => {
      setCompareMode(mode)
      engine.setCompareMode(mode)
    },
    [engine],
  )

  const selectPreset = useCallback(
    (preset: StudioPreset) => {
      applyParams(preset.params, preset.id)
    },
    [applyParams],
  )

  const savePreset = useCallback(
    (name: string) => {
      const preset = createCustomPreset(name.trim() || 'Custom', params)
      const next = [...customPresets, preset]
      setCustomPresets(next)
      saveCustomPresets(next)
      setActivePresetId(preset.id)
    },
    [customPresets, params],
  )

  const deletePreset = useCallback(
    (id: string) => {
      const next = customPresets.filter((preset) => preset.id !== id)
      setCustomPresets(next)
      saveCustomPresets(next)
    },
    [customPresets],
  )

  const exportAudio = useCallback(
    async (format: ExportFormat) => {
      if (!loaded) {
        setErrorKey('error.noAudio')
        return
      }
      setErrorKey(null)
      setExportProgress(0.05)
      try {
        engine.setParams(params)
        const rendered = await engine.renderProcessed()
        setExportProgress(0.5)
        const result = await exportBuffer(
          rendered,
          format,
          loaded.metadata.fileName,
          setExportProgress,
        )
        downloadBlob(result.blob, result.fileName)
      } catch {
        setErrorKey('error.export')
      } finally {
        setExportProgress(null)
      }
    },
    [engine, loaded, params],
  )

  const presets = [...DEFAULT_PRESETS, ...customPresets]
  const phaseWarning =
    !!loaded &&
    loaded.metadata.channels >= 2 &&
    (loaded.correlation < -0.15 ||
      (params.stereoWidth.enabled &&
        params.stereoWidth.width > 1.45 &&
        loaded.correlation < 0.15) ||
      (params.haas.enabled && params.haas.delayMs > 0))

  return {
    loaded,
    params,
    playback,
    compareMode,
    errorKey,
    exportProgress,
    presets,
    activePresetId,
    phaseWarning,
    loadFile,
    togglePlay,
    seek,
    setVolume,
    changeCompare,
    applyParams,
    selectPreset,
    savePreset,
    deletePreset,
    exportAudio,
  }
}
