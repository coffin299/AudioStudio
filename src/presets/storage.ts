import { cloneParams } from '../audio/defaults'
import type { StudioPreset } from '../types/audio'

const STORAGE_KEY = '12d-phonk-studio-custom-presets'

/** LocalStorage からカスタムプリセットを読む */
export function loadCustomPresets(): StudioPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw) as StudioPreset[]
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed
      .filter((item) => item && item.custom && item.params)
      .map((item) => ({
        ...item,
        params: cloneParams(item.params),
      }))
  } catch {
    return []
  }
}

/** カスタムプリセットを LocalStorage へ保存する */
export function saveCustomPresets(presets: StudioPreset[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
}
