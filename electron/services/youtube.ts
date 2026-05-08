interface YouTubeSearchResponse {
  items?: Array<{ id: { videoId: string } }>
  error?: { message: string; status: string }
}

export async function searchYouTube(
  title: string,
  artist: string,
  apiKeys: string[]
): Promise<string | null> {
  if (apiKeys.length === 0) throw new Error('No YouTube API keys configured')

  const query = encodeURIComponent(`${title} ${artist} official`)

  for (const key of apiKeys) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&key=${key}`
      const response = await fetch(url)
      const data = (await response.json()) as YouTubeSearchResponse

      if (data.error) {
        // quota exceeded or invalid key — try next key
        continue
      }
      if (data.items && data.items.length > 0) {
        return `https://www.youtube.com/watch?v=${data.items[0].id.videoId}`
      }
      return null
    } catch {
      continue
    }
  }

  throw new Error('All YouTube API keys failed or quota exceeded')
}
