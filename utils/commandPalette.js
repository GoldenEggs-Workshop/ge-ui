// Pure matching, scoring, and grouping helpers for CommandPalette.

export function filterCommandItems(items, query, { limit = 50 } = {}) {
  const list = Array.isArray(items) ? items.filter((it) => it && it.label) : []
  const raw = String(query || '').trim().toLowerCase()
  if (!raw) return list.slice(0, limit)

  const tokens = raw.split(/\s+/).filter(Boolean)
  const scored = []
  for (let idx = 0; idx < list.length; idx++) {
    const it = list[idx]
    const label = String(it.label || '').toLowerCase()
    const subtitle = String(it.subtitle || '').toLowerCase()
    const group = String(it.group || '').toLowerCase()
    const badge = String(it.badge || '').toLowerCase()
    const keywords = String(it.keywords || '').toLowerCase()
    const haystack = `${label} ${subtitle} ${group} ${badge} ${keywords}`

    let matched = true
    let score = 0
    for (const tok of tokens) {
      if (!haystack.includes(tok)) {
        matched = false
        break
      }
      if (label === tok) score += 120
      else if (label.startsWith(tok)) score += 80
      else if (label.includes(tok)) score += 50
      else if (subtitle.includes(tok) || keywords.includes(tok)) score += 25
      else score += 10
    }
    if (!matched) continue
    scored.push({ item: it, score, idx })
  }

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx)
  return scored.slice(0, limit).map((x) => x.item)
}

export function groupCommandItems(items) {
  const groups = []
  const byName = new Map()
  for (const it of Array.isArray(items) ? items : []) {
    const name = String(it?.group || '').trim()
    let entry = byName.get(name)
    if (!entry) {
      entry = { name, items: [] }
      byName.set(name, entry)
      groups.push(entry)
    }
    entry.items.push(it)
  }
  return groups
}
