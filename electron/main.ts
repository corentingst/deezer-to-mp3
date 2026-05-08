import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import * as fs from 'fs'
import * as path from 'path'
import { fetchPlaylist } from './services/deezer'
import { searchYouTube } from './services/youtube'
import { downloadTrack } from './services/downloader'
import { writeMetadata } from './services/metadata'
import { scanLibrary, getDownloadedSongs, formatFilename } from './services/library'
import { getConfig, setConfig, addApiKey } from './services/config'
import type { DownloadPayload } from './types'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 700,
    minWidth: 800,
    minHeight: 550,
    backgroundColor: '#0f0f0f',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
  registerIpcHandlers()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

function registerIpcHandlers(): void {
  ipcMain.handle('playlist:fetch', async (_event, playlistId: string) => {
    return fetchPlaylist(playlistId)
  })

  ipcMain.handle('library:scan', async () => {
    const config = getConfig()
    return scanLibrary(config.downloadsDir)
  })

  ipcMain.handle('config:get', async () => {
    try {
      return getConfig()
    } catch (err) {
      console.error('[config:get] error:', err)
      throw err
    }
  })

  ipcMain.handle('config:set', async (_event, patch) => {
    try {
      setConfig(patch)
    } catch (err) {
      console.error('[config:set] error:', err)
      throw err
    }
  })

  ipcMain.handle('apiKey:add', async (_event, key: string) => {
    addApiKey(key)
  })

  ipcMain.handle('dialog:selectFolder', async () => {
    if (!mainWindow) return null
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.on('download:start', async (_event, payload: DownloadPayload) => {
    console.log('[download:start] received', payload.playlistTitle, payload.tracks.length, 'tracks')
    try {
      const { playlistTitle, tracks } = payload
      const config = getConfig()
      console.log('[download:start] downloadsDir:', config.downloadsDir, '| apiKeys:', config.apiKeys.length)

      const playlistDir = path.join(config.downloadsDir, playlistTitle)
      fs.mkdirSync(playlistDir, { recursive: true })
      console.log('[download:start] output dir:', playlistDir)

      const alreadyDownloaded = getDownloadedSongs(config.downloadsDir)

      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i]
        const filename = formatFilename(track.title, track.artist)
        const outputPath = path.join(playlistDir, filename)

        mainWindow?.webContents.send('download:progress', {
          trackIndex: i,
          total: tracks.length,
          status: 'downloading',
          title: track.title,
          artist: track.artist
        })

        try {
          if (alreadyDownloaded[filename]) {
            const srcDir = path.join(config.downloadsDir, alreadyDownloaded[filename])
            const srcPath = path.join(srcDir, filename)
            if (srcPath !== outputPath) fs.copyFileSync(srcPath, outputPath)
            mainWindow?.webContents.send('download:progress', {
              trackIndex: i,
              total: tracks.length,
              status: 'skipped',
              title: track.title,
              artist: track.artist
            })
            continue
          }

          console.log(`[download] searching YouTube: ${track.title} — ${track.artist}`)
          const youtubeUrl = await searchYouTube(track.title, track.artist, config.apiKeys)
          if (!youtubeUrl) throw new Error('Aucun résultat YouTube trouvé')
          console.log(`[download] found: ${youtubeUrl}`)

          await downloadTrack(youtubeUrl, outputPath)
          writeMetadata(outputPath, track.title, track.artist)

          mainWindow?.webContents.send('download:progress', {
            trackIndex: i,
            total: tracks.length,
            status: 'done',
            title: track.title,
            artist: track.artist
          })
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err)
          console.error(`[download] track error (${track.title}):`, msg)
          mainWindow?.webContents.send('download:progress', {
            trackIndex: i,
            total: tracks.length,
            status: 'error',
            title: track.title,
            artist: track.artist,
            error: msg
          })
        }
      }

      mainWindow?.webContents.send('download:complete')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error('[download:start] fatal error:', msg)
      mainWindow?.webContents.send('download:fatal-error', msg)
    }
  })
}
