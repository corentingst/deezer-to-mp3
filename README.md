# Deezer to MP3

Electron desktop app to download Deezer playlists as MP3 files, built with TypeScript and React.

## Prerequisites

- [Node.js](https://nodejs.org/) 20+
- A [YouTube Data API v3](https://console.cloud.google.com/) key (free, ~100 searches/day per key)

## Installation

```bash
git clone https://github.com/your-username/deezer-to-mp3.git
cd deezer-to-mp3
npm install
```

On first launch, the app will automatically download the `yt-dlp` binary (~20 MB) used for audio downloads. This happens once and is cached locally.

## Configuration

Copy the example env file and add your YouTube API key:

```bash
cp .env.example .env
```

Then edit `.env`:

```
YOUTUBE_API_KEYS=your_key_here
```

Multiple keys can be added comma-separated for quota rotation:

```
YOUTUBE_API_KEYS=key1,key2,key3
```

You can also add keys directly from the app's **Settings** tab without editing the file manually.

## Usage

```bash
npm run dev
```

1. Paste a Deezer playlist URL or ID in the **Home** tab and click **Prévisualiser**
2. Check the track list, then click **Télécharger**
3. Follow the per-track progress in the **Download** tab
4. Find your MP3s in `~/Downloads/convertisseur/<playlist>/`

Previously downloaded tracks are detected automatically and skipped (no re-download).

## Build a distributable

```bash
npm run dist
```

Produces a `.dmg` (macOS) or `.exe` installer (Windows) in `dist/`.

## Settings

| Setting | Description |
|---|---|
| YouTube API keys | Keys used to search for each track on YouTube — add them here or in `.env` |
| Download folder | Where MP3s are saved (default: `~/Downloads/convertisseur`) |
| BPM threshold | If detected BPM is below this value it is doubled (half-time heuristic) |
