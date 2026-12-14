import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { readSharedPref, writeSharedPref } from './prefs.js'

function resolveOptions(arg) {
  if (typeof arg === 'string') {
    return { storageKey: arg || 'ge-ui-theme', cookieName: 'ge_theme', cookieDomain: '' }
  }
  return {
    storageKey: arg?.storageKey || 'ge-ui-theme',
    cookieName: arg?.cookieName ?? 'ge_theme',
    cookieDomain: arg?.cookieDomain || '',
  }
}

function readStored(storageKey, cookieName) {
  const val = readSharedPref(storageKey, cookieName)
  return val === 'dark' || val === 'light' ? val : ''
}

function systemPrefersDark() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function applyTheme(value) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = value === 'dark' ? 'dark' : 'light'
}

export function useTheme(options = 'ge-ui-theme') {
  const { storageKey, cookieName, cookieDomain } = resolveOptions(options)
  const initial = readStored(storageKey, cookieName) || (systemPrefersDark() ? 'dark' : 'light')
  const theme = ref(initial)
  const isDark = computed(() => theme.value === 'dark')

  applyTheme(theme.value)

  watch(theme, (val) => {
    applyTheme(val)
  })

  function setTheme(next, persist = true) {
    const normalized = next === 'dark' ? 'dark' : 'light'
    theme.value = normalized
    if (persist) {
      writeSharedPref(storageKey, normalized, { cookieName, cookieDomain })
    }
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark', true)
  }

  let mq = null
  function onSystemChange(e) {
    if (!readStored(storageKey, cookieName)) {
      theme.value = e.matches ? 'dark' : 'light'
    }
  }

  onMounted(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener?.('change', onSystemChange)
    }
  })

  onBeforeUnmount(() => {
    mq?.removeEventListener?.('change', onSystemChange)
  })

  return { theme, isDark, setTheme, toggleTheme }
}
