# 12D Phonk Studio

Your Sound. Your Space. Your 12D.

Browser-only audio processing. Your audio never leaves your device.

- Public site: https://coffin299.github.io/AudioStudio/
- Documentation: https://coffin299.github.io/AudioStudio/docs
- Source: https://github.com/coffin299/AudioStudio

## What it does

12D Phonk Studio is a free privacy-first audio tool. Load a local file, shape it with effects, compare original and processed sound, then export WAV or MP3.

No backend, database, account system, or external audio conversion API is used.

## Features

- Local audio import with drag and drop
- Formats: MP3, WAV, FLAC, OGG, M4A (decode support depends on the browser)
- Real-time preview and A/B compare that keeps the playhead
- Keyboard: Space play/pause (also on seek/volume sliders), Left/Right ±5 seconds (slider arrows keep their own steps)
- Effects: Preamp, 10-band EQ, Bass Boost, Stereo Width, Spatial Depth, Haas, Reverb, Compressor, Limiter
- Built-in presets and custom presets saved in LocalStorage
- Export: WAV 16-bit / 24-bit, MP3 320 / 256 / 192 kbps
- Languages: ja, en, ko, zh-TW, zh-CN
- Light and dark themes

## Privacy

- Audio files are not sent to an external server
- No account is required
- Audio is not sent to external APIs
- Processing stays in device memory
- Only custom presets, language, and theme are stored in LocalStorage
- Loading the app from GitHub Pages needs a network connection; import, processing, and export run locally
- A page-view counter image is loaded from count.getloli.com; audio is not sent there

## Effect order

Preamp → 10-band EQ → Bass Boost → Stereo Width → Spatial Depth → Haas → Reverb → Compressor → Limiter

## License

The application is Apache-2.0. MP3 export bundles LGPL-3.0 `@breezystack/lamejs`.
