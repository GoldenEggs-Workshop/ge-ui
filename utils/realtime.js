import { onBeforeUnmount, onMounted, ref } from 'vue'

const HEARTBEAT_MS = 25000
const BACKOFF = [1000, 2000, 5000, 10000, 30000]

export const connected = ref(false)

let conf = null
let ws = null
let seq = 0
let tries = 0
let beat = null
let retryTimer = null
let waiting = false
let everOpen = false
const subs = new Map()
const joins = new Map()
const JOIN_TIMEOUT_MS = 10000

function updateConnected() {
  connected.value = ws?.readyState === WebSocket.OPEN && subs.size > 0 && [...subs.keys()].every((topic) => joins.get(topic)?.joined)
}

function clearJoin(topic) {
  const state = joins.get(topic)
  if (state?.timer) clearTimeout(state.timer)
  joins.delete(topic)
  updateConnected()
}

function send(topic, event, payload = {}) {
  if (ws?.readyState !== WebSocket.OPEN) return null
  const refId = String(++seq)
  ws.send(JSON.stringify({ topic, event, payload, ref: refId }))
  return refId
}

function join(topic) {
  clearJoin(topic)
  const refId = send(`realtime:${topic}`, 'phx_join', { config: { broadcast: { self: false }, presence: { key: '' }, private: false } })
  if (!refId) return
  const timer = setTimeout(() => {
    clearJoin(topic)
    if (subs.has(topic)) join(topic)
  }, JOIN_TIMEOUT_MS)
  joins.set(topic, { ref: refId, timer, joined: false })
  updateConnected()
}

function emit(topic) {
  subs.get(topic)?.forEach((fn) => fn())
}

function connect() {
  if (!conf) return
  const base = conf.url.replace(/\/$/, '').replace(/^http/, 'ws')
  try {
    ws = new WebSocket(`${base}/realtime/v1/websocket?apikey=${encodeURIComponent(conf.key)}&vsn=1.0.0`)
  } catch {
    return retry()
  }
  ws.onopen = () => {
    tries = 0
    subs.forEach((_, topic) => join(topic))
    waiting = false
    beat = setInterval(() => {
      if (waiting) return ws?.close()
      waiting = true
      send('phoenix', 'heartbeat')
    }, HEARTBEAT_MS)
    if (everOpen) subs.forEach((_, topic) => emit(topic))
    everOpen = true
  }
  ws.onmessage = (e) => {
    let msg
    try {
      msg = JSON.parse(e.data)
    } catch {
      return
    }
    const topic = msg.topic?.replace(/^realtime:/, '')
    if (msg.topic === 'phoenix') waiting = false
    else if (msg.event === 'phx_reply' && joins.get(topic)?.ref === msg.ref) {
      if (msg.payload?.status === 'ok') {
        const state = joins.get(topic)
        clearTimeout(state.timer)
        state.timer = null
        state.joined = true
        updateConnected()
        emit(topic)
      } else {
        clearJoin(topic)
        setTimeout(() => subs.has(topic) && join(topic), 1000)
      }
    } else if (msg.event === 'broadcast' && joins.get(topic)?.joined) emit(topic)
    else if ((msg.event === 'phx_error' || msg.event === 'phx_close') && subs.has(topic)) {
      clearJoin(topic)
      setTimeout(() => subs.has(topic) && join(topic), 1000)
    }
  }
  ws.onclose = () => {
    connected.value = false
    for (const topic of joins.keys()) clearJoin(topic)
    clearInterval(beat)
    ws = null
    retry()
  }
  ws.onerror = () => ws?.close()
}

function retry() {
  if (!conf) return
  clearTimeout(retryTimer)
  retryTimer = setTimeout(connect, BACKOFF[Math.min(tries++, BACKOFF.length - 1)])
}

export function stopRealtime() {
  conf = null
  clearInterval(beat)
  clearTimeout(retryTimer)
  retryTimer = null
  if (ws) {
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null
    ws.close()
    ws = null
  }
  for (const topic of joins.keys()) clearJoin(topic)
  connected.value = false
}

export function startRealtime(config) {
  if (conf || !config?.url || !config?.key || typeof WebSocket === 'undefined') return
  conf = config
  connect()
}

export function subscribe(topic, fn) {
  const already = subs.has(topic)
  if (!subs.has(topic)) subs.set(topic, new Set())
  subs.get(topic).add(fn)
  if (!already) join(topic)
  return () => {
    const set = subs.get(topic)
    set?.delete(fn)
    if (set && !set.size) {
      subs.delete(topic)
      clearJoin(topic)
      send(`realtime:${topic}`, 'phx_leave')
    }
  }
}

export function useLive(topics, refresh, { fallbackMs = 30000 } = {}) {
  let timer = null
  let poll = null
  let offs = []
  const kick = () => {
    clearTimeout(timer)
    timer = setTimeout(refresh, 350)
  }
  const onVisible = () => document.visibilityState === 'visible' && kick()
  onMounted(() => {
    offs = topics.map((t) => subscribe(t, kick))
    document.addEventListener('visibilitychange', onVisible)
    poll = setInterval(() => {
      if (!connected.value && document.visibilityState === 'visible') refresh()
    }, fallbackMs)
  })
  onBeforeUnmount(() => {
    offs.forEach((off) => off())
    clearTimeout(timer)
    clearInterval(poll)
    document.removeEventListener('visibilitychange', onVisible)
  })
}
