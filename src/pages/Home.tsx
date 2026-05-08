import React, { useState } from 'react'
import type { Playlist, Page } from '../types'

interface Props {
  onNavigate: (page: Page, playlist?: Playlist) => void
}

function extractPlaylistId(input: string): string {
  const match = input.match(/\/playlist\/(\d+)/)
  return match ? match[1] : input.trim()
}

export default function Home({ onNavigate }: Props) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [playlist, setPlaylist] = useState<Playlist | null>(null)

  async function handlePreview() {
    const id = extractPlaylistId(input)
    if (!id) return
    setLoading(true)
    setError(null)
    setPlaylist(null)
    try {
      const result = await window.electron.fetchPlaylist(id)
      setPlaylist(result)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  function handleDownload() {
    if (!playlist) return
    onNavigate('download', playlist)
  }

  return (
    <div className="flex flex-col items-center justify-start flex-1 overflow-y-auto px-8 py-12 gap-6">
      <div className="w-full max-w-lg text-center">
        <p className="text-muted text-sm mb-1">Bienvenue sur</p>
        <h1 className="text-2xl font-semibold mb-1">Deezer to MP3</h1>
        <p className="text-muted text-sm">Télécharge une playlist Deezer en MP3</p>
      </div>

      <div className="w-full max-w-lg flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handlePreview()}
          placeholder="URL ou ID de playlist Deezer…"
          className="flex-1 bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent transition-colors"
        />
        <button
          onClick={handlePreview}
          disabled={!input.trim() || loading}
          className="px-4 py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? 'Chargement…' : 'Prévisualiser'}
        </button>
      </div>

      {error && (
        <div className="w-full max-w-lg bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {playlist && (
        <div className="w-full max-w-lg bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <div className="font-medium">{playlist.title}</div>
            <div className="text-sm text-muted">par {playlist.creator} · {playlist.tracks.length} morceaux</div>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-border">
            {playlist.tracks.map((track, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-2.5 hover:bg-white/3">
                <span className="text-xs text-muted w-6 text-right shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm truncate">{track.title}</div>
                  <div className="text-xs text-muted truncate">{track.artist}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 py-4 border-t border-border">
            <button
              onClick={handleDownload}
              className="w-full py-2.5 bg-accent hover:bg-accent-hover rounded-lg text-sm font-medium transition-colors"
            >
              Télécharger ({playlist.tracks.length} morceaux)
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
