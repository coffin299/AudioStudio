import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages のプロジェクトページは /AudioStudio/ 配下で配信する
export default defineConfig(({ mode }) => ({
  // 開発時はルート、本番ビルドと preview はサブパス
  base: mode === 'production' ? '/AudioStudio/' : '/',
  plugins: [react()],
  worker: {
    // MP3 エンコード Worker を ES モジュールとして出力する
    format: 'es',
  },
}))
