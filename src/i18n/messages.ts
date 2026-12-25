export type Locale = 'ja' | 'en' | 'ko' | 'zh-TW' | 'zh-CN'

export const LOCALES: { id: Locale; label: string }[] = [
  { id: 'ja', label: '日本語' },
  { id: 'en', label: 'English' },
  { id: 'ko', label: '한국어' },
  { id: 'zh-TW', label: '繁體中文' },
  { id: 'zh-CN', label: '简体中文' },
]

export type MessageKey = keyof typeof en

/** 対応ロケールかを判定する */
export function isLocale(value: string | null): value is Locale {
  return (
    value === 'ja' ||
    value === 'en' ||
    value === 'ko' ||
    value === 'zh-TW' ||
    value === 'zh-CN'
  )
}

const en = {
  'app.name': '12D Phonk Studio',
  'seo.homeTitle': '12D Phonk Studio | Browser-based audio processing',
  'seo.homeDescription':
    'Free browser-only audio tool. Your audio never leaves your device. Apply Bass Boost, stereo widening, and spatial processing locally, then export WAV or MP3.',
  'seo.docsTitle': 'Documentation | 12D Phonk Studio',
  'seo.docsDescription':
    'How to use 12D Phonk Studio: local import, effects, A/B compare, WAV/MP3 export, privacy, and browser notes.',
  'nav.home': 'Home',
  'nav.docs': 'Documentation',
  'nav.github': 'GitHub',
  'nav.language': 'Language',
  'nav.theme': 'Theme',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'hero.kicker': 'Your Sound. Your Space. Your 12D.',
  'hero.sub': 'Give your sound more depth and punch.',
  'hero.effects': 'Bass Boost, Stereo Widening, Spatial Audio Processing.',
  'hero.pitch': 'Shape your favorite tracks into the sound you want.',
  'hero.privacyTitle': 'Everything stays in your browser. No audio upload required.',
  'hero.privacyBody':
    '12D Phonk Studio is a privacy-first audio tool that processes sound locally in your browser. Your files are never sent to an external server.',
  'hero.point1': 'No audio upload to a server',
  'hero.point2': 'No account required',
  'hero.point3': 'No audio sent to external APIs',
  'hero.point4': 'Processing stays on your device',
  'hero.networkNote':
    'An internet connection is required to load the app from GitHub Pages. Import, processing, and export run locally.',
  'copy.title': 'Your Audio Never Leaves Your Device.',
  'copy.lead': 'No Upload. No Account. Just Audio.',
  'copy.note': 'A free audio tool that runs entirely in your browser.',
  'copy.badgeClient': '100% Client-side',
  'copy.badgeFree': 'Free',
  'copy.badgeOss': 'Open Source',
  'import.title': 'Audio Import',
  'import.drop': 'Drop an audio file here, or click to browse',
  'import.formats': 'MP3, WAV, FLAC, OGG, M4A (decode support depends on the browser)',
  'import.fileName': 'File name',
  'import.duration': 'Duration',
  'import.sampleRate': 'Sample rate',
  'import.channels': 'Channels',
  'import.fileSize': 'File size',
  'player.title': 'Player',
  'player.play': 'Play',
  'player.pause': 'Pause',
  'player.volume': 'Volume',
  'player.seek': 'Seek',
  'player.waveform': 'Waveform. Click to seek.',
  'ab.original': 'Original',
  'ab.processed': 'Processed',
  'ab.label': 'A/B Compare',
  'effects.title': 'Effects',
  'effects.on': 'On',
  'effects.off': 'Off',
  'preamp.title': 'Preamp',
  'preamp.gain': 'Gain',
  'eq.title': '10-Band Equalizer',
  'bass.title': 'Bass Boost',
  'bass.sub': 'Sub Bass',
  'bass.bass': 'Bass',
  'bass.lowMid': 'Low Mid',
  'bass.gain': 'Gain',
  'width.title': 'Stereo Width',
  'width.amount': 'Width',
  'width.mono': 'Mono source: stereo widening is limited.',
  'width.phase': 'Phase cancellation risk detected. Reduce Stereo Width or disable Haas.',
  'spatial.title': 'Spatial Depth',
  'spatial.amount': 'Depth',
  'haas.title': 'Haas Effect',
  'haas.delay': 'Delay',
  'haas.note': 'Off by default because it can cause phase issues.',
  'reverb.title': 'Reverb',
  'reverb.room': 'Room Size',
  'reverb.decay': 'Decay',
  'reverb.wet': 'Wet / Dry',
  'reverb.pre': 'Pre-delay',
  'comp.title': 'Compressor',
  'comp.threshold': 'Threshold',
  'comp.ratio': 'Ratio',
  'comp.attack': 'Attack',
  'comp.release': 'Release',
  'comp.makeup': 'Makeup Gain',
  'limiter.title': 'Limiter',
  'limiter.ceiling': 'Ceiling',
  'preset.title': 'Presets',
  'preset.8d': '8D Style',
  'preset.12d': '12D Bass Boost',
  'preset.ultraBass': 'Ultra Bass',
  'preset.wide': 'Wide Stereo',
  'preset.vocal': 'Vocal Enhancement',
  'preset.custom': 'Custom',
  'preset.save': 'Save custom preset',
  'preset.name': 'Preset name',
  'preset.delete': 'Delete',
  'export.title': 'Export',
  'export.wav16': 'WAV 16-bit',
  'export.wav24': 'WAV 24-bit',
  'export.mp3320': 'MP3 320kbps',
  'export.mp3256': 'MP3 256kbps',
  'export.mp3192': 'MP3 192kbps',
  'export.start': 'Export',
  'export.working': 'Exporting…',
  'export.progress': 'Progress',
  'docs.title': 'Documentation',
  'docs.usageTitle': 'How to use',
  'docs.usage':
    'Drop a local audio file, adjust effects while listening, compare original and processed sound, then export WAV or MP3. Space toggles play and pause, including when a seek or volume slider is focused. Left and Right seek by 5 seconds, except when a slider or input is focused.',
  'docs.formatTitle': 'Supported formats',
  'docs.format':
    'MP3 and WAV are widely supported. FLAC, OGG, and M4A depend on the browser decoder.',
  'docs.privacyTitle': 'Privacy',
  'docs.privacy':
    'Audio is decoded and processed in memory on your device. This app does not upload files, create accounts, or send audio to external APIs. A page-view counter image is loaded from count.getloli.com; audio itself is not sent there.',
  'docs.browserTitle': 'Browser notes',
  'docs.browser':
    'Use a recent Chrome, Edge, Firefox, or Safari. Playback starts after a user gesture. Very large files may fail because of browser memory limits.',
  'docs.mobileTitle': 'Mobile',
  'docs.mobile':
    'The layout works on phones. Confirm playback and export on iOS Safari and Android Chrome, because mobile browsers can limit AudioWorklet and downloads.',
  'docs.seoTitle': 'Public files',
  'docs.seo':
    'This site publishes robots.txt, sitemap.xml, llms.txt, Markdown pages, and a Google Search Console verification file. The documentation URL is /docs. Language can be shared with ?lang=.',
  'footer.counter': 'Page views',
  'error.unsupported': 'This file type is not supported.',
  'error.decode': 'The browser could not decode this audio file.',
  'error.tooLarge': 'This file is too large for in-browser processing.',
  'error.memory': 'The browser ran out of memory while loading this file.',
  'error.export': 'Export failed. Try a shorter file or another format.',
  'error.noAudio': 'Load an audio file first.',
  'status.ready': 'Ready',
  'status.loaded': 'Loaded',
} as const

const ja: Record<MessageKey, string> = {
  ...en,
  'seo.homeTitle': '12D Phonk Studio | ブラウザ完結のオーディオ加工',
  'seo.homeDescription':
    '12D Phonk Studioは、ブラウザだけで動く無料のオーディオ加工ツールです。音声ファイルは端末の外に出ません。Bass Boost、ステレオ拡張、空間処理をローカルで行い、WAV / MP3 に書き出せます。',
  'seo.docsTitle': 'ドキュメント | 12D Phonk Studio',
  'seo.docsDescription':
    '12D Phonk Studio の使い方。ローカル読み込み、エフェクト、A/B比較、WAV/MP3書き出し、プライバシー、ブラウザ上の注意。',
  'nav.home': 'ホーム',
  'nav.docs': 'ドキュメント',
  'nav.language': '言語',
  'nav.theme': 'テーマ',
  'theme.light': 'ライト',
  'theme.dark': 'ダーク',
  'hero.sub': '音に、もっと深みと迫力を。',
  'hero.effects': 'Bass Boost、Stereo Widening、Spatial Audio Processing。',
  'hero.pitch': 'お気に入りの楽曲を、あなた好みのサウンドへ。',
  'hero.privacyTitle': 'すべてブラウザ上で完結。音声ファイルのアップロードは不要です。',
  'hero.privacyBody':
    '12D Phonk Studioは、ブラウザ内で音声処理を行うプライバシー重視のオーディオ加工ツールです。読み込んだ音声ファイルが外部サーバーへ送信されることはありません。',
  'hero.point1': 'サーバーへの音声アップロードなし',
  'hero.point2': 'アカウント登録不要',
  'hero.point3': '外部APIへの音声送信なし',
  'hero.point4': '加工データは利用者の端末内で処理',
  'hero.networkNote':
    'GitHub Pagesから配信されるアプリ本体の取得にはインターネット接続が必要です。音声の読み込み・加工・書き出しはローカルで実行します。',
  'copy.title': '音声ファイルは端末の外に出ません。',
  'copy.lead': 'アップロードなし。アカウントなし。音だけ。',
  'copy.note': 'すべてブラウザ上で完結する、無料のオーディオ加工ツール。',
  'import.title': '音声の読み込み',
  'import.drop': '音声ファイルをドロップ、またはクリックして選択',
  'import.formats': 'MP3 / WAV / FLAC / OGG / M4A（デコード可否はブラウザ依存）',
  'import.fileName': 'ファイル名',
  'import.duration': '再生時間',
  'import.sampleRate': 'サンプリングレート',
  'import.channels': 'チャンネル数',
  'import.fileSize': 'ファイルサイズ',
  'player.title': 'プレイヤー',
  'player.play': '再生',
  'player.pause': '一時停止',
  'player.volume': '音量',
  'player.seek': 'シーク',
  'player.waveform': '波形。クリックでシークできます。',
  'ab.original': '加工前',
  'ab.processed': '加工後',
  'ab.label': 'A/B比較',
  'effects.title': 'エフェクト',
  'effects.on': 'オン',
  'effects.off': 'オフ',
  'eq.title': '10バンドEQ',
  'width.amount': '広がり',
  'width.mono': 'モノラル音源のため、ステレオ拡張を制限しています。',
  'width.phase': '位相キャンセルの可能性があります。Stereo Width を下げるか Haas をオフにしてください。',
  'spatial.amount': '奥行き',
  'haas.delay': '遅延',
  'haas.note': '位相問題を避けるため、初期状態ではオフです。',
  'reverb.room': 'ルームサイズ',
  'reverb.decay': '減衰',
  'reverb.wet': 'ウェット / ドライ',
  'reverb.pre': 'プリディレイ',
  'comp.threshold': 'スレッショルド',
  'comp.ratio': 'レシオ',
  'comp.attack': 'アタック',
  'comp.release': 'リリース',
  'comp.makeup': 'メイクアップ',
  'limiter.ceiling': 'シーリング',
  'preset.title': 'プリセット',
  'preset.vocal': 'ボーカル強調',
  'preset.custom': 'カスタム',
  'preset.save': 'カスタムを保存',
  'preset.name': 'プリセット名',
  'preset.delete': '削除',
  'export.title': '書き出し',
  'export.start': '書き出す',
  'export.working': '書き出し中…',
  'export.progress': '進捗',
  'docs.title': 'ドキュメント',
  'docs.usageTitle': '使い方',
  'docs.usage':
    '端末内の音声ファイルを読み込み、試聴しながらエフェクトを調整し、加工前と加工後を比較して WAV または MP3 で書き出します。Space で再生と一時停止できます。シークや音量スライダーにフォーカスがあるときも Space は再生操作になります。左右キーで 5 秒シークできます。スライダー上の矢印キーと入力欄では、そちらの操作が優先されます。',
  'docs.formatTitle': '対応形式',
  'docs.format':
    'MP3 と WAV は広く再生できます。FLAC / OGG / M4A はブラウザのデコード対応に依存します。',
  'docs.privacyTitle': 'プライバシー',
  'docs.privacy':
    '音声は端末のメモリ上でデコード・加工します。ファイルのアップロード、アカウント作成、外部APIへの音声送信は行いません。ページ最下部の閲覧数カウンター表示のため count.getloli.com へ画像リクエストは送りますが、音声データは送りません。',
  'docs.browserTitle': 'ブラウザについて',
  'docs.browser':
    '最新の Chrome / Edge / Firefox / Safari を推奨します。再生はユーザー操作のあとで始まります。大きなファイルはブラウザのメモリ制限で失敗することがあります。',
  'docs.mobileTitle': 'モバイル',
  'docs.mobile':
    'スマートフォンでも操作できるレイアウトです。iOS Safari と Android Chrome では、AudioWorklet やダウンロード制限があるため実機確認を推奨します。',
  'docs.seoTitle': '公開ファイル',
  'docs.seo':
    '検索エンジンとエージェント向けに robots.txt、sitemap.xml、llms.txt、Markdown ページ、Google Search Console の確認ファイルを公開しています。ドキュメントのURLは /docs です。言語は ?lang= で共有できます。',
  'footer.counter': '閲覧数',
  'error.unsupported': 'このファイル形式には対応していません。',
  'error.decode': 'ブラウザがこの音声ファイルをデコードできませんでした。',
  'error.tooLarge': 'ブラウザ内処理には大きすぎるファイルです。',
  'error.memory': '読み込み中にブラウザのメモリが不足しました。',
  'error.export': '書き出しに失敗しました。短いファイルか別形式を試してください。',
  'error.noAudio': '先に音声ファイルを読み込んでください。',
  'status.ready': '待機中',
  'status.loaded': '読み込み済み',
}

const ko: Record<MessageKey, string> = {
  ...en,
  'seo.homeTitle': '12D Phonk Studio | 브라우저에서 끝나는 오디오 가공',
  'seo.homeDescription':
    '브라우저만으로 동작하는 무료 오디오 도구입니다. 오디오 파일은 기기 밖으로 나가지 않습니다.',
  'seo.docsTitle': '문서 | 12D Phonk Studio',
  'seo.docsDescription':
    '12D Phonk Studio 사용법. 로컬 가져오기, 이펙트, A/B 비교, WAV/MP3 내보내기, 개인정보 안내.',
  'nav.home': '홈',
  'nav.docs': '문서',
  'nav.language': '언어',
  'nav.theme': '테마',
  'theme.light': '라이트',
  'theme.dark': '다크',
  'hero.sub': '사운드에 더 깊은 깊이와 박력을.',
  'hero.pitch': '좋아하는 곡을 원하는 사운드로.',
  'hero.privacyTitle': '모든 처리는 브라우저에서 끝납니다. 업로드가 필요 없습니다.',
  'hero.privacyBody':
    '12D Phonk Studio는 브라우저 안에서 오디오를 처리하는 개인정보 중심 도구입니다. 불러온 파일은 외부 서버로 전송되지 않습니다.',
  'hero.point1': '서버로 오디오를 업로드하지 않음',
  'hero.point2': '계정 등록 없음',
  'hero.point3': '외부 API로 오디오를 보내지 않음',
  'hero.point4': '처리는 사용자 기기에서 수행',
  'copy.title': '오디오는 기기 밖으로 나가지 않습니다.',
  'copy.lead': '업로드 없음. 계정 없음. 오디오만.',
  'copy.note': '브라우저에서 모두 처리되는 무료 오디오 도구입니다.',
  'import.title': '오디오 가져오기',
  'import.drop': '오디오 파일을 놓거나 클릭하여 선택',
  'player.play': '재생',
  'player.pause': '일시정지',
  'ab.original': '원본',
  'ab.processed': '처리 후',
  'effects.title': '이펙트',
  'preset.save': '커스텀 저장',
  'export.start': '내보내기',
  'docs.title': '문서',
  'error.noAudio': '먼저 오디오 파일을 불러오세요.',
}

const zhTW: Record<MessageKey, string> = {
  ...en,
  'seo.homeTitle': '12D Phonk Studio | 瀏覽器完成的音訊處理',
  'seo.homeDescription':
    '只在瀏覽器運作的免費音訊工具。音訊檔不會離開你的裝置。',
  'seo.docsTitle': '文件 | 12D Phonk Studio',
  'seo.docsDescription':
    '12D Phonk Studio 使用說明：本機匯入、效果、A/B 比較、WAV/MP3 匯出與隱私。',
  'nav.home': '首頁',
  'nav.docs': '文件',
  'nav.language': '語言',
  'nav.theme': '主題',
  'theme.light': '淺色',
  'theme.dark': '深色',
  'hero.sub': '讓聲音更有深度與魄力。',
  'hero.pitch': '把喜愛的樂曲，調成你想要的聲音。',
  'hero.privacyTitle': '全部在瀏覽器完成，不必上傳音訊檔。',
  'hero.privacyBody':
    '12D Phonk Studio 是在瀏覽器內處理音訊的隱私優先工具。讀取的檔案不會送到外部伺服器。',
  'hero.point1': '不上傳到伺服器',
  'hero.point2': '無需註冊帳號',
  'hero.point3': '不向外部 API 傳送音訊',
  'hero.point4': '處理只在你的裝置上進行',
  'copy.title': '音訊不會離開你的裝置。',
  'copy.lead': '不上傳。免帳號。只處理聲音。',
  'copy.note': '全部在瀏覽器完成的免費音訊工具。',
  'import.title': '匯入音訊',
  'import.drop': '拖放音訊檔，或點擊選擇',
  'player.play': '播放',
  'player.pause': '暫停',
  'ab.original': '處理前',
  'ab.processed': '處理後',
  'effects.title': '效果',
  'preset.save': '儲存自訂',
  'export.start': '匯出',
  'docs.title': '文件',
  'error.noAudio': '請先載入音訊檔。',
}

const zhCN: Record<MessageKey, string> = {
  ...en,
  'seo.homeTitle': '12D Phonk Studio | 浏览器完成的音频处理',
  'seo.homeDescription':
    '只在浏览器运行的免费音频工具。音频文件不会离开你的设备。',
  'seo.docsTitle': '文档 | 12D Phonk Studio',
  'seo.docsDescription':
    '12D Phonk Studio 使用说明：本地导入、效果、A/B 比较、WAV/MP3 导出与隐私。',
  'nav.home': '首页',
  'nav.docs': '文档',
  'nav.language': '语言',
  'nav.theme': '主题',
  'theme.light': '浅色',
  'theme.dark': '深色',
  'hero.sub': '让声音更有深度与冲击力。',
  'hero.pitch': '把喜欢的乐曲，调成你想要的声音。',
  'hero.privacyTitle': '全部在浏览器完成，无需上传音频文件。',
  'hero.privacyBody':
    '12D Phonk Studio 是在浏览器内处理音频的隐私优先工具。读取的文件不会发送到外部服务器。',
  'hero.point1': '不向服务器上传音频',
  'hero.point2': '无需注册账号',
  'hero.point3': '不向外部 API 发送音频',
  'hero.point4': '处理只在你的设备上进行',
  'copy.title': '音频不会离开你的设备。',
  'copy.lead': '不上传。免账号。只处理声音。',
  'copy.note': '全部在浏览器完成的免费音频工具。',
  'import.title': '导入音频',
  'import.drop': '拖放音频文件，或点击选择',
  'player.play': '播放',
  'player.pause': '暂停',
  'ab.original': '处理前',
  'ab.processed': '处理后',
  'effects.title': '效果',
  'preset.save': '保存自定义',
  'export.start': '导出',
  'docs.title': '文档',
  'error.noAudio': '请先加载音频文件。',
}

export const MESSAGES: Record<Locale, Record<MessageKey, string>> = {
  ja,
  en,
  ko,
  'zh-TW': zhTW,
  'zh-CN': zhCN,
}

/** ブラウザ言語を対応ロケールへ落とす。未対応は英語 */
export function detectLocale(languages: readonly string[]): Locale {
  for (const raw of languages) {
    const lang = raw.toLowerCase()
    if (lang.startsWith('ja')) {
      return 'ja'
    }
    if (lang.startsWith('ko')) {
      return 'ko'
    }
    if (
      lang.startsWith('zh-hant') ||
      lang === 'zh-tw' ||
      lang === 'zh-hk' ||
      lang === 'zh-mo'
    ) {
      return 'zh-TW'
    }
    if (lang.startsWith('zh')) {
      return 'zh-CN'
    }
    if (lang.startsWith('en')) {
      return 'en'
    }
  }
  return 'en'
}
