import { contextBridge, ipcRenderer } from 'electron'
import type { Playlist, DownloadProgress, LibraryEntry, AppConfig, DownloadPayload } from './types'

contextBridge.exposeInMainWorld('electron', {
  fetchPlaylist: (id: string): Promise<Playlist> =>
    ipcRenderer.invoke('playlist:fetch', id),

  startDownload: (payload: DownloadPayload): void =>
    ipcRenderer.send('download:start', payload),

  onProgress: (cb: (data: DownloadProgress) => void): (() => void) => {
    const handler = (_: Electron.IpcRendererEvent, data: DownloadProgress) => cb(data)
    ipcRenderer.on('download:progress', handler)
    return () => ipcRenderer.removeListener('download:progress', handler)
  },

  onComplete: (cb: () => void): (() => void) => {
    const handler = () => cb()
    ipcRenderer.once('download:complete', handler)
    return () => ipcRenderer.removeListener('download:complete', handler)
  },

  scanLibrary: (): Promise<LibraryEntry[]> =>
    ipcRenderer.invoke('library:scan'),

  getConfig: (): Promise<AppConfig> =>
    ipcRenderer.invoke('config:get'),

  setConfig: (patch: Partial<AppConfig>): Promise<void> =>
    ipcRenderer.invoke('config:set', patch),

  selectFolder: (): Promise<string | null> =>
    ipcRenderer.invoke('dialog:selectFolder'),

  addApiKey: (key: string): Promise<void> =>
    ipcRenderer.invoke('apiKey:add', key),

  onFatalError: (cb: (message: string) => void): (() => void) => {
    const handler = (_: Electron.IpcRendererEvent, msg: string) => cb(msg)
    ipcRenderer.on('download:fatal-error', handler)
    return () => ipcRenderer.removeListener('download:fatal-error', handler)
  }
})
