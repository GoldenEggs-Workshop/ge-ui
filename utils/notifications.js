import { computed, ref } from 'vue'
import { toast } from './toast.js'

/**
 * Format an ISO timestamp into a compact Chinese relative time string.
 */
export function formatRelativeTime(iso, now = Date.now()) {
  if (!iso) return ''
  const ts = typeof iso === 'number' ? iso : new Date(iso).getTime()
  if (!Number.isFinite(ts)) return ''
  const s = Math.max(0, (now - ts) / 1000)
  if (s < 60) return '刚刚'
  if (s < 3600) return `${Math.floor(s / 60)} 分钟前`
  if (s < 86400) return `${Math.floor(s / 3600)} 小时前`
  const d = new Date(ts)
  return `${d.getMonth() + 1}月${d.getDate()}日`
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

/**
 * Shared notification center state + browser push + optimistic read composable.
 * Zero business-domain hardcoding: callers supply `sources`, `currentSource`, and API callbacks.
 */
export function useNotificationCenter(options = {}) {
  const {
    fetchList,
    markOne,
    markAll: markAllApi,
    sources = [],
    sourceLabels = {},
    currentSource = '',
    defaultTab = 'all',
    allLabel = '全部',
    storageKey = 'ge-ui-notified-v1',
    enableDesktopPush = true,
    suppressInTabToast = null,
    onNavigate = null,
    onError = null,
    onAuthError = null,
    isAuthError = (err) => err?.status === 401 || err?.name === 'AuthError',
  } = options

  const items = ref([])
  const unread = ref(0)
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
        action: onNavigate ? { label: '查看', run: () => select(item) } : null,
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
      unread.value = res?.unread ?? list.filter((n) => !n.read_at).length
      if (enableDesktopPush) {
        const fresh = list.filter((n) => !n.read_at && !seen.has(n.id))
        if (!firstLoad) fresh.slice(0, 3).forEach(notifyIncoming)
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
    const list = [{ key: 'all', label: allLabel, count: unread.value || 0 }]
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

  const filteredItems = computed(() =>
    tab.value === 'all' ? items.value : items.value.filter((n) => n.source === tab.value),
  )

  const displayItems = computed(() =>
    filteredItems.value.map((n) => ({
      key: n.id,
      title: n.title,
      body: n.body,
      timeLabel: formatRelativeTime(n.created_at),
      unread: !n.read_at,
      actionTag: n.level === 'action' ? '需处理' : '',
      sourceTag: tab.value === 'all' ? (labelMap.value[n.source] || '') : '',
      sourceTone: toneMap.value[n.source] || '',
      external: Boolean(currentSource && n.source && n.source !== currentSource),
      raw: n,
    })),
  )

  const hasUnread = computed(() => {
    const count = tab.value === 'all' ? unread.value : Number(unreadBySource.value?.[tab.value] || 0)
    return count > 0 || filteredItems.value.some((n) => !n.read_at)
  })

  const emptyText = computed(() => {
    if (tab.value === 'all') return '暂无通知'
    const src = sources.find((s) => s.key === tab.value)
    return src ? `暂无${src.fullLabel || src.label}通知` : '暂无通知'
  })

  async function markRead(item) {
    const n = item?.raw || item
    if (!n || n.read_at || !markOne) return
    busy.value = true
    n.read_at = new Date().toISOString()
    unread.value = Math.max(0, unread.value - 1)
    if (n.source && Object.hasOwn(unreadBySource.value, n.source)) {
      unreadBySource.value = {
        ...unreadBySource.value,
        [n.source]: Math.max(0, Number(unreadBySource.value[n.source] || 0) - 1),
      }
    }
    try {
      await markOne(n)
    } catch (err) {
      handleError(err, '标记已读失败，请稍后重试')
      await load()
    } finally {
      busy.value = false
    }
  }

  async function markAll() {
    if (busy.value || !markAllApi) return
    busy.value = true
    const src = tab.value === 'all' ? undefined : tab.value
    try {
      await markAllApi(src)
      await load()
    } catch (err) {
      handleError(err, '全部已读失败，请稍后重试')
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
