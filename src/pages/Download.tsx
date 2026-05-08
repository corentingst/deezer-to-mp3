import React, { useEffect, useRef, useState } from 'react'
import type { DownloadProgress, Playlist } from '../types'
import TrackRow from '../components/TrackRow'
import ProgressBar from '../components/ProgressBar'

interface Props {
  playlist: Playlist
}

type TrackStatus = DownloadProgress['status'] | 'queued'

interface TrackState {
  status: TrackStatus
  error?: string
}

export default function Download({ playlist }: Props) {
  const [statuses, setStatuses] = useState<TrackState[]>(
    playlist.tracks.map(() => ({ status: 'queued' }))
  )
  const [done, setDone] = useState(false)
  const [fatalError, setFatalError] = useState<string | null>(null)
  const started = useRef(false)

  const completedCount = statuses.filter(
    s => s.status === 'done' || s.status === 'skipped' || s.status === 'error'
  ).length

  useEffect(() => {
    // Always re-register listeners (StrictMode double-invokes effects + cleanup)
    const unsubProgress = window.electron.onProgress((data: DownloadProgress) => {
      setStatuses(prev => {
        const next = [...prev]
        next[data.trackIndex] = { status: data.status, error: data.error }
        return next
      })
    })

    const unsubComplete = window.electron.onComplete(() => setDone(true))
    const unsubFatal = window.electron.onFatalError((msg) => setFatalError(msg))

    // Start the download only once (ref survives StrictMode cleanup)
    if (!started.current) {
      started.current = true
      window.electron.startDownload({
        playlistTitle: playlist.formattedTitle,
        tracks: playlist.tracks
      })
    }

    return () => {
      unsubProgress()
      unsubComplete()
      unsubFatal()
    }
  }, [playlist])

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-6 py-5 border-b border-border shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="font-medium">{playlist.title}</div>
            <div className="text-sm text-muted">par {playlist.creator}</div>
          </div>
          {done && (
            <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/30 px-3 py-1 rounded-full">
              Terminé
            </span>
          )}
          {fatalError && (
            <span className="text-xs bg-red-500/15 text-red-400 border border-red-500/30 px-3 py-1 rounded-full" title={fatalError}>
              Erreur fatale
            </span>
          )}
        </div>
        <ProgressBar
          value={completedCount}
          total={playlist.tracks.length}
          label={done ? 'Téléchargement terminé' : fatalError ? `Erreur : ${fatalError}` : 'Progression'}
        />
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {playlist.tracks.map((track, i) => (
          <TrackRow
            key={i}
            index={i}
            title={track.title}
            artist={track.artist}
            status={statuses[i]?.status ?? 'queued'}
            error={statuses[i]?.error}
          />
        ))}
      </div>
    </div>
  )
}
