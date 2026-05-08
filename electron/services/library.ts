import * as fs from 'fs'
import * as path from 'path'
import type { LibraryEntry } from '../types'

export function formatFilename(title: string, artist: string): string {
  return `${title}_${artist}.mp3`.replace(/[\s/\\:*?"<>|]/g, '_')
}

export function getDownloadedSongs(downloadsDir: string): Record<string, string> {
  const result: Record<string, string> = {}
  if (!fs.existsSync(downloadsDir)) return result

  for (const folder of fs.readdirSync(downloadsDir)) {
    const folderPath = path.join(downloadsDir, folder)
    if (!fs.statSync(folderPath).isDirectory()) continue
    for (const file of fs.readdirSync(folderPath)) {
      if (file.endsWith('.mp3')) {
        result[file] = folder
      }
    }
  }
  return result
}

export function scanLibrary(downloadsDir: string): LibraryEntry[] {
  if (!fs.existsSync(downloadsDir)) return []

  const entries: LibraryEntry[] = []
  for (const folder of fs.readdirSync(downloadsDir)) {
    const folderPath = path.join(downloadsDir, folder)
    if (!fs.statSync(folderPath).isDirectory()) continue
    const tracks = fs.readdirSync(folderPath).filter(f => f.endsWith('.mp3'))
    entries.push({ folderName: folder, trackCount: tracks.length, tracks })
  }
  return entries.sort((a, b) => a.folderName.localeCompare(b.folderName))
}
