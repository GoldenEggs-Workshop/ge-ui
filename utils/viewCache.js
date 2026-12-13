// Lightweight user-scoped Stale-While-Revalidate (SWR) cache backed by memory + sessionStorage.
// Eliminates loading flashes on tab switches and refreshes while automatically clearing on logout or user switch.
// Never store secrets, bind codes, or ephemeral debug prompts here.

let storagePrefix = 'ge_vc:'
const DEFAULT_TTL_MS = 10 * 60_000
const MAX_SERIALIZED_BYTES = 512 * 1024

const mem = new Map()
let currentScope = ''

function storage() {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null
  } catch {
    return null
  }
}

function fullKey(key) {
  return `${storagePrefix}${currentScope}:${key}`
}

export function setCachePrefix(prefix) {
  const next = typeof prefix === 'string' && prefix.trim() ? prefix.trim() : 'ge_vc:'
  if (next === storagePrefix) return
  mem.clear()
  storagePrefix = next.endsWith(':') ? next : `${next}:`
}

export function setCacheScope(userId) {
  const next = typeof userId === 'string' ? userId.trim() : ''
  if (next === currentScope) return
  mem.clear()
  currentScope = next
  if (!next) clearViewCache()
}

export function getCached(key, maxAgeMs = DEFAULT_TTL_MS) {
  if (!currentScope || !key) return null
  const fk = fullKey(key)
  const now = Date.now()

  const hit = mem.get(fk)
  if (hit) {
    if (now - hit.ts <= maxAgeMs) return hit.data
    mem.delete(fk)
  }

  const store = storage()
  if (!store) return null
  try {
    const raw = store.getItem(fk)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.ts !== 'number' || now - parsed.ts > maxAgeMs) {
      store.removeItem(fk)
      return null
    }
    mem.set(fk, parsed)
    return parsed.data
  } catch {
    try { store.removeItem(fk) } catch {}
    return null
  }
}

export function setCached(key, data) {
  if (!currentScope || !key) return
  const fk = fullKey(key)
  const entry = { ts: Date.now(), data }
  mem.set(fk, entry)

  const store = storage()
  if (!store) return
  try {
    const serialized = JSON.stringify(entry)
    if (serialized.length <= MAX_SERIALIZED_BYTES) {
      store.setItem(fk, serialized)
    }
  } catch {
    // Ignore QuotaExceededError or private browsing restrictions; memory cache still works.
  }
}

export function removeCached(key) {
  if (!currentScope || !key) return
  const fk = fullKey(key)
  mem.delete(fk)
  const store = storage()
  if (!store) return
  try { store.removeItem(fk) } catch {}
}

export function clearViewCache() {
  mem.clear()
  const store = storage()
  if (!store) return
  try {
    const toRemove = []
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i)
      if (k && k.startsWith(storagePrefix)) toRemove.push(k)
    }
    for (const k of toRemove) store.removeItem(k)
  } catch {
    // Ignore storage errors.
  }
}
