# 12D Phonk Studio Documentation

Canonical HTML page: https://coffin299.github.io/AudioStudio/docs

## How to use

1. Open https://coffin299.github.io/AudioStudio/
2. Drop a local audio file, or click to browse
3. Adjust effects while listening
4. Compare original and processed sound with A/B
5. Export WAV or MP3

Playback starts after a user gesture. Space toggles play and pause, including when a seek or volume slider is focused. Left and Right seek by 5 seconds, unless a slider or input is focused. Focused seek and volume sliders use 1 second and 0.05 steps.

## Supported formats

- Widely supported: MP3, WAV
- Browser-dependent: FLAC, OGG, M4A
- Export: WAV 16-bit, WAV 24-bit, MP3 320 kbps, MP3 256 kbps, MP3 192 kbps

## Privacy

Audio is decoded and processed in memory on the device. This app does not upload files, create accounts, or send audio to external APIs.

Stored locally:

- Custom presets
- Language
- Theme

An internet connection is required to load the app from GitHub Pages. After that, import, processing, and export run locally.

The footer loads a page-view counter image from count.getloli.com. Audio files are not sent to that service.

## Browser notes

Use a recent Chrome, Edge, Firefox, or Safari. Very large files may fail because of browser memory limits.

## Mobile

The layout works on phones. Confirm playback and export on iOS Safari and Android Chrome, because mobile browsers can limit AudioWorklet and downloads.

## Processing chain

Preamp → 10-band EQ → Bass Boost → Stereo Width (M/S) → Spatial Depth → Haas → Reverb → Compressor → Limiter

Haas is off by default because it can cause phase issues.

## Related files

- Google verification: https://coffin299.github.io/AudioStudio/google61749e7faf73ed1b.html
- llms.txt: https://coffin299.github.io/AudioStudio/llms.txt
- Home markdown: https://coffin299.github.io/AudioStudio/index.md
- Source: https://github.com/coffin299/AudioStudio
