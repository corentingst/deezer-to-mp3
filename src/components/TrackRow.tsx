import React from 'react'
import type { DownloadProgress } from '../types'

interface Props {
  index: number
  title: string
  artist: string
  status: DownloadProgress['status'] | 'queued'
  error?: string
}

function StatusIcon({ status }: { status: Props['status'] }) {
  if (status === 'downloading') {
    return (
      <svg className="animate-spin text-accent" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
    )
  }
  if (status === 'done') {
    return (
      <svg className="text-green-500" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    )
  }
  if (status === 'error') {
    return (
      <svg className="text-red-500" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    )
  }
  if (status === 'skipped') {
    return (
      <svg className="text-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="13 17 18 12 13 7"/>
        <polyline points="6 17 11 12 6 7"/>
      </svg>
    )
  }
  // queued
  return <div className="w-4 h-4 rounded-full border border-white/20" />
}

export default function TrackRow({ index, title, artist, status, error }: Props) {
  return (
    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${status === 'downloading' ? 'bg-white/5' : 'hover:bg-white/3'}`}>
      <span className="text-xs text-muted w-6 text-right shrink-0">{index + 1}</span>
      <StatusIcon status={status} />
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{title}</div>
        <div className="text-xs text-muted truncate">{artist}</div>
        {status === 'error' && error && (
          <div className="text-xs text-red-400 truncate mt-0.5">{error}</div>
        )}
      </div>
      {status === 'skipped' && (
        <span className="text-xs text-muted shrink-0">Déjà téléchargé</span>
      )}
    </div>
  )
}
