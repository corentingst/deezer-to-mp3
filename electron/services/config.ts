import Store from 'electron-store'
import { app } from 'electron'
import * as fs from 'fs'
import * as path from 'path'
import type { AppConfig } from '../types'

// electron-store for non-sensitive prefs only
interface StoredPrefs {
  downloadsDir: string
  bpmThreshold: number
}

let _store: Store<StoredPrefs> | null = null

function getStore(): Store<StoredPrefs> {
  if (!_store) {
    _store = new Store<StoredPrefs>({
      defaults: {
        downloadsDir: path.join(app.getPath('downloads'), 'convertisseur'),
        bpmThreshold: 100
      }
    })
  }
  return _store
}

// .env helpers

function getEnvPath(): string {
  return path.join(app.getAppPath(), '.env')
}

function parseEnv(content: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    vars[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim()
  }
  return vars
}

function readEnv(): Record<string, string> {
  const envPath = getEnvPath()
  if (!fs.existsSync(envPath)) return {}
  return parseEnv(fs.readFileSync(envPath, 'utf-8'))
}

function writeKey(key: string, value: string): void {
  const envPath = getEnvPath()
  let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf-8') : ''
  const lines = content.split('\n')
  const lineIdx = lines.findIndex(l => l.trimStart().startsWith(`${key}=`))
  if (lineIdx !== -1) {
    lines[lineIdx] = `${key}=${value}`
  } else {
    lines.push(`${key}=${value}`)
  }
  fs.writeFileSync(envPath, lines.join('\n'))
}

function readApiKeys(): string[] {
  const vars = readEnv()
  return (vars['YOUTUBE_API_KEYS'] ?? '').split(',').map(k => k.trim()).filter(Boolean)
}

// Public API

export function getConfig(): AppConfig {
  const store = getStore()
  return {
    apiKeys: readApiKeys(),
    downloadsDir: store.get('downloadsDir'),
    bpmThreshold: store.get('bpmThreshold')
  }
}

export function setConfig(patch: Partial<Omit<AppConfig, 'apiKeys'>>): void {
  const store = getStore()
  if (patch.downloadsDir !== undefined) store.set('downloadsDir', patch.downloadsDir)
  if (patch.bpmThreshold !== undefined) store.set('bpmThreshold', patch.bpmThreshold)
}

export function addApiKey(newKey: string): void {
  const current = readApiKeys()
  if (current.includes(newKey)) return
  writeKey('YOUTUBE_API_KEYS', [...current, newKey].join(','))
}
