import type { Database } from '../types'
import { buildSeedDatabase } from '../data/seed'

const DB_KEY = 'habili_db_v1'
const SESSION_KEY = 'habili_session_v1'

// Camada de persistência isolada: hoje fala com localStorage, amanhã pode
// virar chamadas a uma API real sem que o resto do app precise mudar.
export function loadDatabase(): Database {
  const raw = localStorage.getItem(DB_KEY)
  if (!raw) {
    const seeded = buildSeedDatabase()
    localStorage.setItem(DB_KEY, JSON.stringify(seeded))
    return seeded
  }
  try {
    return JSON.parse(raw) as Database
  } catch {
    const seeded = buildSeedDatabase()
    localStorage.setItem(DB_KEY, JSON.stringify(seeded))
    return seeded
  }
}

export function saveDatabase(db: Database): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

export function loadSession(): string | null {
  return localStorage.getItem(SESSION_KEY)
}

export function saveSession(userId: string): void {
  localStorage.setItem(SESSION_KEY, userId)
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}
