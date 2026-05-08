import React, { useState } from 'react'
import type { Page, Playlist } from './types'
import Sidebar from './components/Sidebar'
import Home from './pages/Home'
import Download from './pages/Download'
import Library from './pages/Library'
import Settings from './pages/Settings'

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [activePlaylist, setActivePlaylist] = useState<Playlist | null>(null)

  function handleNavigate(target: Page, playlist?: Playlist) {
    if (target === 'download' && playlist) {
      setActivePlaylist(playlist)
    }
    setPage(target)
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar current={page} onChange={p => handleNavigate(p)} />
      <main className="flex flex-1 overflow-hidden">
        {page === 'home' && <Home onNavigate={handleNavigate} />}
        {page === 'download' && activePlaylist && <Download playlist={activePlaylist} />}
        {page === 'download' && !activePlaylist && (
          <div className="flex-1 flex items-center justify-center text-muted text-sm">
            Sélectionne une playlist depuis l'accueil pour démarrer.
          </div>
        )}
        {page === 'library' && <Library />}
        {page === 'settings' && <Settings />}
      </main>
    </div>
  )
}
