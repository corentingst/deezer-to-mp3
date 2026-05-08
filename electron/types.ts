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
