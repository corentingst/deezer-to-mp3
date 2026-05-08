import type { Playlist, Track } from '../types'

interface DeezerTrack {
  title: string
  artist: { name: string }
}

interface DeezerTracksPage {
  data: DeezerTrack[]
  next?: string
}

interface DeezerPlaylistResponse {
  title: string
  creator: { name: string }
  tracks: DeezerTracksPage
}

function formatPlaylistTitle(title: string, creator: string): string {
  return `${title}_${creator}`.replace(/[\s/\\:*?"<>|]/g, '_')
}

async function fetchTracksPage(url: string): Promise<DeezerTracksPage> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Deezer error: ${response.status}`)
  return response.json() as Promise<DeezerTracksPage>
}

export async function fetchPlaylist(playlistId: string): Promise<Playlist> {
  const response = await fetch(`https://api.deezer.com/playlist/${playlistId}`)
  if (!response.ok) {
    throw new Error(`Playlist not found (HTTP ${response.status})`)
  }
  const data = (await response.json()) as DeezerPlaylistResponse

  const tracks: Track[] = data.tracks.data.map(t => ({
    title: t.title,
    artist: t.artist.name
  }))

  let nextUrl = data.tracks.next
  while (nextUrl) {
    const page = await fetchTracksPage(nextUrl)
    tracks.push(...page.data.map(t => ({ title: t.title, artist: t.artist.name })))
    nextUrl = page.next
  }

  return {
    id: playlistId,
    title: data.title,
    creator: data.creator.name,
    formattedTitle: formatPlaylistTitle(data.title, data.creator.name),
    tracks
  }
}
