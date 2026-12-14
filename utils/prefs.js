function readCookie(name) {
  if (!name || typeof document === 'undefined' || typeof document.cookie !== 'string') return ''
  const target = `${encodeURIComponent(name)}=`
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim()
    if (trimmed.startsWith(target)) {
      try {
        return decodeURIComponent(trimmed.slice(target.length))
      } catch {
        return ''
      }
    }
  }
  return ''
}

function writeCookie(name, value, domain) {
  if (!name || typeof document === 'undefined') return
  const parts = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    'Path=/',
    'Max-Age=31536000',
    'SameSite=Lax',
  ]
  if (domain) parts.push(`Domain=${domain}`)
  if (typeof window !== 'undefined' && window.location?.protocol === 'https:') {
    parts.push('Secure')
  }
  try {
    document.cookie = parts.join('; ')
  } catch {
    // ignore cookie errors in restricted contexts
  }
}

export function readSharedPref(storageKey, cookieName = '') {
  const fromCookie = cookieName ? readCookie(cookieName) : ''
  if (fromCookie) return fromCookie
  if (!storageKey || typeof localStorage === 'undefined') return ''
  try {
    return localStorage.getItem(storageKey) || ''
  } catch {
    return ''
  }
}

export function writeSharedPref(storageKey, value, { cookieName = '', cookieDomain = '' } = {}) {
  const normalized = String(value)
  if (storageKey && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(storageKey, normalized)
    } catch {
      // ignore storage quota errors
    }
  }
  if (cookieName) {
    writeCookie(cookieName, normalized, cookieDomain)
  }
}
