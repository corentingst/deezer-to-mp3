import React, { useEffect, useState } from 'react'
import type { AppConfig } from '../types'

const DEFAULT_CONFIG: AppConfig = {
  apiKeys: [],
  downloadsDir: '',
  bpmThreshold: 100
}

export default function Settings() {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [newKey, setNewKey] = useState('')
  const [adding, setAdding] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    window.electron
      .getConfig()
      .then(cfg => setConfig(cfg ?? DEFAULT_CONFIG))
      .catch(err => {
        console.error('getConfig failed:', err)
        setLoadError(String(err?.message ?? err))
        setConfig(DEFAULT_CONFIG)
      })
  }, [])

  async function save(patch: Partial<Omit<AppConfig, 'apiKeys'>>) {
    if (!config) return
    setConfig({ ...config, ...patch })
    await window.electron.setConfig(patch)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function addKey() {
    const key = newKey.trim()
    if (!key || !config) return
    setAdding(true)
    await window.electron.addApiKey(key)
    setConfig({ ...config, apiKeys: [...(config.apiKeys ?? []), key] })
    setNewKey('')
    setAdding(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function browseFolder() {
    const folder = await window.electron.selectFolder()
    if (folder) save({ downloadsDir: folder })
  }

  if (!config) {
    return (
      <div className="flex-1 flex items-center justify-center" style={{ color: '#888' }}>
        Chargement…
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-6 py-5 border-b border-border shrink-0 flex items-center justify-between">
        <h2 className="font-medium">Paramètres</h2>
        {saved && <span className="text-xs text-green-400">Sauvegardé</span>}
      </div>

      {loadError && (
        <div className="mx-6 mt-4 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-xs text-red-400">
          Erreur de chargement : {loadError}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-8">

        {/* API Keys */}
        <section>
          <h3 className="text-sm font-medium mb-1">Clés YouTube Data API v3</h3>
          <p className="text-xs text-muted mb-3">
            Stockées dans le fichier <span className="font-mono text-white/60">.env</span> du projet.
            Chaque clé permet ~100 recherches par jour.
          </p>

          {/* Existing keys — read only */}
          <div className="space-y-2 mb-3">
            {(config.apiKeys ?? []).length === 0 && (
              <div className="text-xs text-muted italic">Aucune clé dans le .env</div>
            )}
            {(config.apiKeys ?? []).map((key, i) => (
              <div key={i} className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-2">
                <span className="flex-1 text-xs font-mono text-muted truncate">
                  {key.slice(0, 12)}…{key.slice(-4)}
                </span>
              </div>
            ))}
          </div>

          {/* Add a new key */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newKey}
              onChange={e => setNewKey(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addKey()}
              placeholder="AIza…"
              className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm font-mono placeholder-muted outline-none focus:border-accent transition-colors"
            />
            <button
              onClick={addKey}
              disabled={!newKey.trim() || adding}
              className="px-4 py-2 bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm transition-colors"
            >
              {adding ? '…' : 'Ajouter'}
            </button>
          </div>
        </section>

        {/* Download folder */}
        <section>
          <h3 className="text-sm font-medium mb-1">Dossier de téléchargement</h3>
          <div className="flex gap-2 items-center">
            <div className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-muted truncate">
              {config.downloadsDir || '(non défini)'}
            </div>
            <button
              onClick={browseFolder}
              className="px-4 py-2 bg-surface border border-border hover:border-accent rounded-lg text-sm transition-colors shrink-0"
            >
              Parcourir
            </button>
          </div>
        </section>

        {/* BPM threshold */}
        <section>
          <h3 className="text-sm font-medium mb-1">Seuil BPM</h3>
          <p className="text-xs text-muted mb-3">
            Si le BPM détecté est inférieur à ce seuil, il est doublé (pour les tempos en half-time).
          </p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={60}
              max={200}
              value={config.bpmThreshold}
              onChange={e => setConfig(c => c ? { ...c, bpmThreshold: Number(e.target.value) } : c)}
              onBlur={() => save({ bpmThreshold: config.bpmThreshold })}
              className="w-24 bg-surface border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-accent transition-colors"
            />
            <span className="text-sm text-muted">BPM</span>
          </div>
        </section>
      </div>
    </div>
  )
}
