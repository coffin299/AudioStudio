# 12D Phonk Studio

ブラウザだけで動く、プライバシー重視のオーディオ加工ツールです。Bass Boost、Stereo Widening、Spatial Processing などを端末内で適用し、WAV / MP3 に書き出せます。

公開先: [https://coffin299.github.io/AudioStudio/](https://coffin299.github.io/AudioStudio/)

リポジトリ: [https://github.com/coffin299/AudioStudio](https://github.com/coffin299/AudioStudio)

## 主な機能

- 音声ファイルのローカル読み込み（アップロードなし）
- ドラッグ＆ドロップ対応（MP3 / WAV / FLAC / OGG / M4A）
- リアルタイム試聴と加工前 / 加工後の A/B 比較
- Space で再生 / 一時停止（シーク・音量スライダー上でも有効）、左右キーで 5 秒シーク（スライダー上の矢印はスライダー側を優先）
- Preamp、10バンド EQ、Bass Boost、Stereo Width、Spatial Depth、Haas、Reverb、Compressor、Limiter
- 標準プリセットと LocalStorage へのカスタム保存
- WAV 16-bit / 24-bit、MP3 320 / 256 / 192 kbps 書き出し
- 日本語 / 英語 / 韓国語 / 繁體中文 / 简体中文
- ライト / ダークテーマ（ベージュ地にオレンジのアクセント）
- ページ最下部中央の Moe Counter 閲覧数表示

## 使用技術

- React 19
- TypeScript
- Vite
- Web Audio API
- AudioWorklet
- OfflineAudioContext
- Web Workers
- `@breezystack/lamejs`（ブラウザ内 MP3 エンコード）
- Canvas API

バックエンド、データベース、認証、外部の音声変換 API は使いません。

## ローカル開発

```bash
npm install
npm run dev
```

開発サーバーは `http://localhost:5173/` で起動します。

本番相当の確認:

```bash
npm run build
npm run preview
```

本番ビルドと `preview` の `base` は `/AudioStudio/` です。確認時は `http://localhost:4173/AudioStudio/` を開きます。

## GitHub Pages へのデプロイ

1. リポジトリの Settings → Pages で Source を **GitHub Actions** にする
2. `main` へ push する
3. `.github/workflows/deploy.yml` がビルドして公開する

Source が **Deploy from a branch** のままだと、未ビルドの `index.html` が配信されます。その場合ブラウザは `/src/main.tsx` を読みに行き、画面が真っ白になります。

プロジェクトページのため、Vite の base は `/AudioStudio/` です。

## SEO と llms.txt

公開ファイルは `public/` に置き、ビルド後は `/AudioStudio/` 配下で配信します。

- `index.html`: title / description / canonical / hreflang / OGP / Twitter Card / JSON-LD
- `robots.txt` と `sitemap.xml`
- Google Search Console 確認用の `google61749e7faf73ed1b.html`
- `llms.txt`（llmstxt.org v2.1）、`llms-full.txt`、Markdown 版の `index.md` と `docs.md`
- ドキュメントの正規URLは `/AudioStudio/docs`（旧 `#docs` はここへ寄せます）
- 言語切替は `?lang=ja` などのクエリで共有できます

GitHub Pages のプロジェクトページでは、クローラが読む origin 直下の `https://coffin299.github.io/robots.txt` はこのリポジトリからは置けません。サイトマップは Search Console などから `https://coffin299.github.io/AudioStudio/sitemap.xml` を登録してください。

## プライバシーポリシー

- 読み込んだ音声ファイルを外部サーバーへ送信しません
- アカウント登録はありません
- 外部 API へ音声を送りません
- 加工は利用者の端末内メモリで行います
- カスタムプリセット、言語設定、テーマだけを LocalStorage に保存します
- アプリ本体の取得には GitHub Pages への接続が必要です。読み込み・加工・書き出しはローカルで実行します
- ページ最下部の閲覧数表示のため、`count.getloli.com` のカウンター画像を読み込みます。音声ファイルは送りません

## ブラウザ上の注意

- FLAC / M4A のデコード可否はブラウザに依存します
- 再生はユーザー操作のあとで開始します
- 大きなファイルはブラウザのメモリ制限で失敗することがあります
- iOS Safari と Android Chrome では、実機で再生と書き出しを確認してください

## ライセンス

本体は [Apache License 2.0](LICENSE) です。

MP3 書き出しには LGPL-3.0 の `@breezystack/lamejs`（LAME 由来）をバンドルしています。
