const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/
const HTTP_PREFIX_RE = /^https?:\/\//i

/**
 * Sanitize a user- or data-provided URL before binding to `<a :href>` or navigating.
 * Allows only safe relative paths ('/', '#', './', '../', '?') and explicit http:/https:/mailto: URLs.
 * Rejects javascript:, data:, vbscript:, protocol-relative '//' or '/\\', and control characters.
 */
export function sanitizeHref(raw) {
  if (typeof raw !== 'string') return ''
  const value = raw.trim()
  if (!value || CONTROL_CHAR_RE.test(value)) return ''
  if (value.startsWith('#') || value.startsWith('./') || value.startsWith('../') || value.startsWith('?')) {
    return value
  }
  if (value.startsWith('/')) {
    if (value.startsWith('//') || value.startsWith('/\\')) return ''
    return value
  }
  try {
    const parsed = new URL(value)
    if (parsed.protocol === 'mailto:') return value
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && HTTP_PREFIX_RE.test(value)) {
      return value
    }
  } catch {
    return ''
  }
  return ''
}
