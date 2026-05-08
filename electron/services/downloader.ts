import type YTDlpWrapType from 'yt-dlp-wrap'
import ffmpegStatic from 'ffmpeg-static'
import { app } from 'electron'
import * as path from 'path'
import * as fs from 'fs'

// externalizeDepsPlugin compiles ESM default imports as require() without __importDefault,
// so the module object lands here instead of the class — we resolve .default explicitly.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const YTDlpWrapMod = require('yt-dlp-wrap')
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const YTDlpWrap: typeof YTDlpWrapType = (YTDlpWrapMod as any).default ?? YTDlpWrapMod

let _ytDlp: YTDlpWrapType | null = null

async function getYtDlp(): Promise<YTDlpWrapType> {
  if (_ytDlp) return _ytDlp
  const binName = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'
  const binPath = path.join(app.getPath('userData'), binName)
  if (!fs.existsSync(binPath)) {
    console.log('[downloader] yt-dlp binary not found, downloading from GitHub…')
    await YTDlpWrap.downloadFromGithub(binPath)
    console.log('[downloader] yt-dlp downloaded to', binPath)
  }
  _ytDlp = new YTDlpWrap(binPath)
  return _ytDlp
}

export async function downloadTrack(youtubeUrl: string, outputPath: string): Promise<void> {
  const ytDlp = await getYtDlp()
  const ffmpegDir = path.dirname(ffmpegStatic as string)

  // yt-dlp appends the extension itself — strip .mp3 and use %(ext)s
  const outputTemplate = outputPath.replace(/\.mp3$/, '.%(ext)s')

  console.log('[downloader] ytdlp outputTemplate:', outputTemplate)

  await ytDlp.execPromise([
    youtubeUrl,
    '--extract-audio',
    '--audio-format', 'mp3',
    '--audio-quality', '0',
    '--ffmpeg-location', ffmpegDir,
    '--output', outputTemplate,
    '--no-playlist',
    '--no-warnings',
  ])
}
