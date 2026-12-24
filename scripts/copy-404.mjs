import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// GitHub Pages は未知パスで 404.html を返すため、SPA 用に index を複製する
const distDir = resolve(process.cwd(), 'dist')
const indexHtml = resolve(distDir, 'index.html')
const fallbackHtml = resolve(distDir, '404.html')

if (!existsSync(indexHtml)) {
  throw new Error('dist/index.html が見つかりません。先に vite build を実行してください。')
}

copyFileSync(indexHtml, fallbackHtml)
