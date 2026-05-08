import React, { useEffect, useState } from 'react'
import type { LibraryEntry } from '../types'

function formatTrackName(filename: string): { title: string; artist: string } {
  const base = filename.replace(/\.mp3$/, '')
  const parts = base.split('_')
  if (parts.length < 2) return { title: base, artist: '' }
  // Last segment is artist, the rest is title (underscores may appear in both)
  const artist = parts[parts.length - 1].replace(/_/g, ' ')
  const title = parts.slice(0, -1).join(' ')
  return { title, artist }
}

export default function Library() {
  const [entries, setEntries] = useState<LibraryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<LibraryEntry | null>(null)

  useEffect(() => {
    window.electron.scanLibrary().then(data => {
      setEntries(data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center" style={{ color: '#888' }}>
        Chargement…
      </div>
    )
  }

  // — Detail view —
  if (selected) {
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="px-6 py-5 border-b border-border shrink-0 flex items-center gap-3">
          <button
            onClick={() => setSelected(null)}
            className="text-muted hover:text-white transition-colors"
            title="Retour"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div>
            <div className="font-medium">{selected.folderName.replace(/_/g, ' ')}</div>
            <div className="text-xs text-muted">{selected.trackCount} morceau{selected.trackCount > 1 ? 'x' : ''}</div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {selected.tracks.map((filename, i) => {
            const { title, artist } = formatTrackName(filename)
            return (
              <div key={i} className="flex items-center gap-3 px-6 py-2.5 hover:bg-white/3">
                <span className="text-xs text-muted w-6 text-right shrink-0">{i + 1}</span>
                <div className="w-7 h-7 rounded flex items-center justify-center shrink-0" style={{ background: 'rgba(124,58,237,0.15)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2">
                    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm truncate">{title}</div>
                  <div className="text-xs text-muted truncate">{artist}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // — Playlist list —
  if (entries.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-muted">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
        <span className="text-sm">Aucune playlist téléchargée</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-6 py-5 border-b border-border shrink-0">
        <h2 className="font-medium">Bibliothèque</h2>
        <p className="text-sm text-muted">{entries.length} playlist{entries.length > 1 ? 's' : ''}</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3 content-start">
        {entries.map(entry => (
          <button
            key={entry.folderName}
            onClick={() => setSelected(entry)}
            className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors text-left"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(124,58,237,0.2)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2">
                  <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{entry.folderName.replace(/_/g, ' ')}</div>
                <div className="text-xs text-muted mt-0.5">{entry.trackCount} morceau{entry.trackCount > 1 ? 'x' : ''}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
