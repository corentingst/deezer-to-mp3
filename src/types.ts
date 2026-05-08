export interface Track {
  title: string
  artist: string
}

export interface Playlist {
  id: string
  title: string
  creator: string
  formattedTitle: string
  tracks: Track[]
}

export interface DownloadProgress {
  trackIndex: number
  total: number
  status: 'downloading' | 'done' | 'error' | 'skipped'
  title: string
  artist: string
  error?: string
}

export interface LibraryEntry {
  folderName: string
  trackCount: number
  tracks: string[]
}

export interface AppConfig {
  apiKeys: string[]
  downloadsDir: string
  bpmThreshold: number
}

export interface DownloadPayload {
  playlistTitle: string
  tracks: Track[]
}

export type Page = 'home' | 'download' | 'library' | 'settings'

// Global electron bridge — matches contextBridge in preload.ts
declare global {
  interface Window {
    electron: {
      fetchPlaylist(id: string): Promise<Playlist>
      startDownload(payload: DownloadPayload): void
      onProgress(cb: (data: DownloadProgress) => void): () => void
      onComplete(cb: () => void): () => void
      scanLibrary(): Promise<LibraryEntry[]>
      getConfig(): Promise<AppConfig>
      setConfig(patch: Partial<AppConfig>): Promise<void>
      selectFolder(): Promise<string | null>
      addApiKey(key: string): Promise<void>
      onFatalError(cb: (message: string) => void): () => void
    }
  }
}
