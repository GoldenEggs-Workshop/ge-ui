import { computed, ref } from 'vue'
import { toast } from './toast.js'
import { resolveLocale, zhCN } from './locale.js'

/**
 * Format an ISO timestamp into a compact relative time string.
 */
export function formatRelativeTime(iso, now = Date.now(), locale = zhCN) {
  if (!iso) return ''
  const ts = typeof iso === 'number' ? iso : new Date(iso).getTime()
  if (!Number.isFinite(ts)) return ''
  const loc = resolveLocale(locale).notifications
  const s = Math.max(0, (now - ts) / 1000)
  if (s < 60) return loc.justNow
  if (s < 3600) return loc.minutesAgo(Math.floor(s / 60))
  if (s < 86400) return loc.hoursAgo(Math.floor(s / 3600))
  const d = new Date(ts)
  return loc.monthDay(d.getMonth() + 1, d.getDate())
}

function loadSeenSet(storageKey) {
  if (!storageKey || typeof localStorage === 'undefined') return new Set()
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return new Set(Array.isArray(raw) ? raw : [])
  } catch {
    return new Set()
  }
}

function persistSeenSet(storageKey, set) {
  if (!storageKey || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(storageKey, JSON.stringify([...set].slice(-200)))
  } catch {}
}

function isPriorityNotification(n) {
  return n?.level === 'action' || n?.level === 'warning'
}

function isActivePriorityNotification(n) {
  return !n?.read_at && !n?.resolved_at && isPriorityNotification(n)
}

/**
 * Shared notification center state + browser push + optimistic read composable.
 * Zero business-domain hardcoding: callers supply `sources`, `currentSource`, and API callbacks.
 * Set `splitByLevel: true` to separate actionable/warning alerts from quiet informational updates.
 */
export function useNotificationCenter(options = {}) {
  const {
    fetchList,
    markOne,
    markAll: markAllApi,
    sources = [],
    sourceLabels = {},
    currentSource = '',
    splitByLevel = false,
    defaultTab = splitByLevel ? 'action' : 'all',
    allLabel,
    locale = zhCN,
    storageKey = 'ge-ui-notified-v1',
    enableDesktopPush = true,
    suppressInTabToast = null,
    onNavigate = null,
    onError = null,
    onAuthError = null,
    isAuthError = (err) => err?.status === 401 || err?.name === 'AuthError',
  } = options

  const loc = resolveLocale(locale).notifications
  const effectiveAllLabel = allLabel || loc.allTab

  const items = ref([])
  const unread = ref(0)
  const actionUnread = ref(0)
  const infoUnread = ref(0)
  const unreadBySource = ref({})
  const tab = ref(defaultTab)
  const busy = ref(false)

  const browserSupported =
    enableDesktopPush && typeof window !== 'undefined' && 'Notification' in window
  const browserPermission = ref(
    browserSupported ? window.Notification.permission : 'unsupported',
  )

  const seen = loadSeenSet(storageKey)
  let firstLoad = true

  const labelMap = computed(() => {
    const map = { ...sourceLabels }
    for (const s of sources) {
      if (s?.key && !map[s.key]) map[s.key] = s.shortLabel || s.label
    }
    return map
  })

  const toneMap = computed(() => {
    const map = {}
    for (const s of sources) {
      if (s?.key && s.tone) map[s.key] = s.tone
    }
    return map
  })

  function handleError(err, fallbackMsg) {
    if (isAuthError(err)) {
      onAuthError?.(err)
      return
    }
    if (onError) onError(err, fallbackMsg)
    else if (fallbackMsg) toast(err?.message || fallbackMsg, 'error')
  }

  function notifyIncoming(item) {
    if (!enableDesktopPush || typeof document === 'undefined') return
    const srcLabel = labelMap.value[item.source]
    const prefix = item.source && item.source !== currentSource && srcLabel ? `[${srcLabel}] ` : ''
    if (document.visibilityState === 'visible') {
      if (suppressInTabToast?.(item)) return
      toast(`${prefix}${item.title}`, {
        type: 'info',
        duration: 6000,
        action: onNavigate ? { label: loc.viewAction, run: () => select(item) } : null,
      })
      return
    }
    if (!browserSupported || browserPermission.value !== 'granted') return
    try {
      const note = new window.Notification(`${prefix}${item.title}`, {
        body: item.body || '',
        tag: String(item.id),
      })
      note.onclick = () => {
        window.focus?.()
        select(item)
        note.close()
      }
    } catch {}
  }

  async function load() {
    if (!fetchList) return
    try {
      const res = await fetchList()
      const list = res?.items || res?.notifications || []
      items.value = list
      unreadBySource.value = res?.unreadBySource || {}
      const derivedActionUnread = list.filter(isActivePriorityNotification).length
      const derivedInfoUnread = list.filter((n) => !n.read_at && !isPriorityNotification(n)).length
      actionUnread.value = res?.actionUnread ?? derivedActionUnread
      infoUnread.value = res?.infoUnread ?? derivedInfoUnread
      unread.value = splitByLevel
        ? actionUnread.value
        : (res?.unread ?? list.filter((n) => !n.read_at).length)
      if (enableDesktopPush) {
        const fresh = list.filter((n) => !n.read_at && !seen.has(n.id))
        const pushable = splitByLevel ? fresh.filter(isPriorityNotification) : fresh
        if (!firstLoad) pushable.slice(0, 3).forEach(notifyIncoming)
        fresh.forEach((n) => seen.add(n.id))
        if (fresh.length) persistSeenSet(storageKey, seen)
      }
      firstLoad = false
    } catch (err) {
      handleError(err)
    }
  }

  async function enableBrowser() {
    if (!browserSupported) return
    try {
      browserPermission.value = await window.Notification.requestPermission()
    } catch {}
  }

  const tabs = computed(() => {
    if (splitByLevel) {
      return [
        { key: 'action', label: loc.actionTab || '待处理', count: actionUnread.value || 0 },
        { key: 'info', label: loc.infoTab || '动态知会', count: 0, quietCount: infoUnread.value || 0 },
      ]
    }
    const list = [{ key: 'all', label: effectiveAllLabel, count: unread.value || 0 }]
    for (const s of sources) {
      if (!s?.key) continue
      list.push({
        key: s.key,
        label: s.label,
        count: Number(unreadBySource.value?.[s.key] || 0),
      })
    }
    return list
  })

  const filteredItems = computed(() => {
    if (splitByLevel) {
      return tab.value === 'info'
        ? items.value.filter((n) => !isActivePriorityNotification(n))
        : items.value.filter(isActivePriorityNotification)
    }
    return tab.value === 'all' ? items.value : items.value.filter((n) => n.source === tab.value)
  })

  const displayItems = computed(() =>
    filteredItems.value.map((n) => {
      const isUnread = !n.read_at
      const isResolved = Boolean(n.resolved_at)
      let actionTag = ''
      let actionTone = 'action'
      if (isPriorityNotification(n)) {
        if (isUnread && !isResolved) {
          actionTag = n.level === 'warning' ? (loc.warningTag || loc.actionTag) : loc.actionTag
          actionTone = n.level === 'warning' ? 'warning' : 'action'
        } else if (isResolved) {
          actionTag = loc.resolvedTag || '已处理'
          actionTone = 'resolved'
        }
      }
      return {
        key: n.id,
        title: n.title,
        body: n.body,
        timeLabel: formatRelativeTime(n.created_at, Date.now(), locale),
        unread: isUnread,
        actionTag,
        actionTone,
        sourceTag: splitByLevel || tab.value === 'all' ? (labelMap.value[n.source] || '') : '',
        sourceTone: toneMap.value[n.source] || '',
        external: Boolean(currentSource && n.source && n.source !== currentSource),
        raw: n,
      }
    }),
  )

  const hasUnread = computed(() => {
    if (splitByLevel) {
      const count = tab.value === 'info' ? infoUnread.value : actionUnread.value
      return count > 0 || filteredItems.value.some((n) => !n.read_at)
    }
    const count = tab.value === 'all' ? unread.value : Number(unreadBySource.value?.[tab.value] || 0)
    return count > 0 || filteredItems.value.some((n) => !n.read_at)
  })

  const emptyText = computed(() => {
    if (splitByLevel) {
      return tab.value === 'info' ? (loc.emptyInfo || loc.empty) : (loc.emptyAction || loc.empty)
    }
    if (tab.value === 'all') return loc.empty
    const src = sources.find((s) => s.key === tab.value)
    return src ? loc.emptyBySource(src.fullLabel || src.label) : loc.empty
  })

  async function markRead(item) {
    const n = item?.raw || item
    if (!n || n.read_at || !markOne) return
    busy.value = true
    n.read_at = new Date().toISOString()
    const priority = isPriorityNotification(n)
    if (priority) actionUnread.value = Math.max(0, actionUnread.value - 1)
    else infoUnread.value = Math.max(0, infoUnread.value - 1)
    if (!splitByLevel || priority) {
      unread.value = Math.max(0, unread.value - 1)
    }
    if (n.source && Object.hasOwn(unreadBySource.value, n.source) && (!splitByLevel || priority)) {
      unreadBySource.value = {
        ...unreadBySource.value,
        [n.source]: Math.max(0, Number(unreadBySource.value[n.source] || 0) - 1),
      }
    }
    try {
      await markOne(n)
    } catch (err) {
      handleError(err, loc.markReadFailed)
      await load()
    } finally {
      busy.value = false
    }
  }

  async function markAll() {
    if (busy.value || !markAllApi) return
    busy.value = true
    const scope = splitByLevel ? tab.value : (tab.value === 'all' ? undefined : tab.value)
    try {
      await markAllApi(scope)
      await load()
    } catch (err) {
      handleError(err, loc.markAllFailed)
    } finally {
      busy.value = false
    }
  }

  function select(entry) {
    const n = entry?.raw || entry
    if (!n) return
    if (!n.read_at) markRead(n)
    onNavigate?.(n)
  }

  return {
    items,
    unread,
    actionUnread,
    infoUnread,
    unreadBySource,
    tab,
    tabs,
    busy,
    displayItems,
    hasUnread,
    emptyText,
    browserSupported,
    browserPermission,
    load,
    enableBrowser,
    markRead,
    markAll,
    select,
  }
}
